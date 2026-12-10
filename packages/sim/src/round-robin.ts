/// <reference types="node" />
import { availableParallelism } from "node:os";
import { isMainThread, parentPort, Worker } from "node:worker_threads";
import { type ArcadeRules, type BoardComplexity, createRng } from "@valen/engine";
import {
  BOOTSTRAP_REPLICATES,
  type Competitor,
  type GameRecord,
  type PlayOptions,
  playPairing,
  type Summary,
  summarize,
} from "./index.js";

interface Job {
  id: number;
  key: string;
  a: Competitor;
  b: Competitor;
  seeds: number[];
  complexity: BoardComplexity;
  rules: ArcadeRules;
  durationTicks?: number | null;
}

type WorkerReply = { id: number; key: string; games: GameRecord[] } | { id: number; key: string; error: string };

if (!isMainThread && parentPort) {
  parentPort.on("message", (job: Job | null) => {
    if (job === null) process.exit(0);
    try {
      const opts: PlayOptions = { complexity: job.complexity, rules: job.rules };
      const games = playPairing(
        job.a,
        job.b,
        job.seeds,
        job.durationTicks === undefined ? opts : { ...opts, durationTicks: job.durationTicks },
      );
      parentPort?.postMessage({ id: job.id, key: job.key, games } satisfies WorkerReply);
    } catch (e) {
      parentPort?.postMessage({
        id: job.id,
        key: job.key,
        error: String((e as Error)?.stack ?? e),
      } satisfies WorkerReply);
    }
  });
}

export interface Standing {
  readonly competitor: Competitor;
  readonly summary: Summary;
  /** 95% interval resampling the same seeds across the whole matchup matrix. */
  readonly fieldCi95: readonly [number, number];
}

export interface RoundRobin {
  readonly competitors: readonly Competitor[];
  readonly seeds: readonly number[];
  readonly rules: ArcadeRules;
  /** Games between i and j from i's point of view. */
  games(i: number, j: number): GameRecord[];
  all(): GameRecord[];
  standings(): Standing[];
  seconds: number;
}

/**
 * Full round robin across worker threads. Competitors and rules are plain data, so they cross threads.
 * A worker error, a failed job or a worker exiting early rejects with the job that failed.
 */
export async function roundRobin(
  competitors: readonly Competitor[],
  seeds: number[],
  complexity: BoardComplexity,
  rules: ArcadeRules,
  progress?: (done: number, total: number) => void,
): Promise<RoundRobin> {
  const jobs: Job[] = [];
  for (let a = 0; a < competitors.length; a++)
    for (let b = a + 1; b < competitors.length; b++)
      jobs.push({
        id: jobs.length,
        key: `${a}:${b}`,
        a: competitors[a] as Competitor,
        b: competitors[b] as Competitor,
        seeds,
        complexity,
        rules,
      });
  const started = Date.now();
  const results = await runJobs(jobs, progress);
  const games = (i: number, j: number): GameRecord[] => {
    if (i < j) return results.get(`${i}:${j}`) ?? [];
    return (results.get(`${j}:${i}`) ?? []).map(flipRecord);
  };
  const standings = (): Standing[] => fieldStandings(competitors, seeds, games);
  return {
    competitors,
    seeds,
    rules,
    games,
    all: () => [...results.values()].flat(),
    standings,
    seconds: (Date.now() - started) / 1000,
  };
}

/**
 * Selected pairings (each [a, b], played on every seed with sides swapped) across worker threads. Returns the games
 * of each pairing from a's point of view, in the order given.
 */
export async function playPairings(
  pairs: readonly (readonly [Competitor, Competitor])[],
  seeds: number[],
  complexity: BoardComplexity,
  rules: ArcadeRules,
  durationTicks?: number | null,
): Promise<GameRecord[][]> {
  const jobs: Job[] = pairs.map(([a, b], i) => ({
    id: i,
    key: String(i),
    a,
    b,
    seeds,
    complexity,
    rules,
    ...(durationTicks === undefined ? {} : { durationTicks }),
  }));
  const results = await runJobs(jobs);
  return jobs.map((j) => results.get(j.key) ?? []);
}

/** The same games from the other competitor's point of view. */
export function flipRecord(g: GameRecord): GameRecord {
  return {
    ...g,
    scoreA: 1 - g.scoreA,
    squaresA: g.squaresB,
    squaresB: g.squaresA,
    junctionStopsA: g.junctionStopsB,
    junctionStopsB: g.junctionStopsA,
    secondTurnsA: g.secondTurnsB,
    secondTurnsB: g.secondTurnsA,
    cutLossA: g.cutLossB,
    cutLossB: g.cutLossA,
    enclosedA: g.enclosedB,
    enclosedB: g.enclosedA,
    halfA: g.halfB,
    halfB: g.halfA,
    ...(g.flow
      ? {
          flow: {
            captures: [g.flow.captures[1], g.flow.captures[0]],
            breaches: [g.flow.breaches[1], g.flow.breaches[0]],
            ownPasses: [g.flow.ownPasses[1], g.flow.ownPasses[0]],
          },
        }
      : {}),
    firstCut: g.firstCut === "a" ? "b" : g.firstCut === "b" ? "a" : g.firstCut,
    cyan: g.cyan === "a" ? "b" : "a",
    ...(g.loadB ? { loadA: g.loadB } : { loadA: undefined }),
    ...(g.loadA ? { loadB: g.loadA } : { loadB: undefined }),
  };
}

async function runJobs(
  jobs: Job[],
  progress?: (done: number, total: number) => void,
): Promise<Map<string, GameRecord[]>> {
  const results = new Map<string, GameRecord[]>();
  if (jobs.length > 0) {
    const workers: Worker[] = [];
    try {
      await new Promise<void>((resolve, reject) => {
        let next = 0;
        let done = 0;
        const threads = Math.max(1, Math.min(availableParallelism(), jobs.length));
        for (let t = 0; t < threads; t++) {
          const w = new Worker(new URL(import.meta.url), { execArgv: ["--import", "tsx"] });
          workers.push(w);
          let current: Job | null = null;
          const feed = () => {
            current = next < jobs.length ? (jobs[next++] as Job) : null;
            w.postMessage(current);
          };
          w.on("error", (e) => reject(new Error(`worker failed on job ${current?.key ?? "-"}: ${e.message}`)));
          w.on("exit", (code) => {
            if (current !== null) reject(new Error(`worker exited (code ${code}) during job ${current.key}`));
          });
          w.on("message", (m: WorkerReply) => {
            if ("error" in m) return reject(new Error(`job ${m.key} failed: ${m.error}`));
            results.set(m.key, m.games);
            done++;
            progress?.(done, jobs.length);
            if (done === jobs.length) resolve();
            feed();
          });
          feed();
        }
      });
    } finally {
      await Promise.all(workers.map((w) => w.terminate()));
    }
  }
  return results;
}

/**
 * Joint seed bootstrap of every competitor's score against the field: each replicate draws board seeds once and
 * applies the same draw to every competitor and pairing, so the shared-seed correlation across the matrix is
 * kept. Returns replicates[r][i] = competitor i's field score in replicate r. Censored games are excluded.
 */
export function jointFieldReplicates(
  competitors: readonly Competitor[],
  seeds: readonly number[],
  games: (i: number, j: number) => GameRecord[],
  replicates = BOOTSTRAP_REPLICATES,
): number[][] {
  const seedIndex = new Map(seeds.map((s, i) => [s, i]));
  const sums = competitors.map((_, i) => {
    const sum = new Array<number>(seeds.length).fill(0);
    const cnt = new Array<number>(seeds.length).fill(0);
    for (let j = 0; j < competitors.length; j++) {
      if (i === j) continue;
      for (const g of games(i, j)) {
        if (g.censored) continue;
        const k = seedIndex.get(g.seed) as number;
        sum[k] = (sum[k] as number) + g.scoreA;
        cnt[k] = (cnt[k] as number) + 1;
      }
    }
    return { sum, cnt };
  });
  const rng = createRng(0xf1e1d);
  const out: number[][] = [];
  for (let r = 0; r < replicates; r++) {
    const draw = Array.from({ length: seeds.length }, () => rng.int(seeds.length));
    out.push(
      sums.map(({ sum, cnt }) => {
        let s = 0;
        let c = 0;
        for (const k of draw) {
          s += sum[k] as number;
          c += cnt[k] as number;
        }
        return c ? s / c : 0.5;
      }),
    );
  }
  return out;
}

/** Score against the whole field with the joint seed bootstrap above. */
export function fieldStandings(
  competitors: readonly Competitor[],
  seeds: readonly number[],
  games: (i: number, j: number) => GameRecord[],
  replicates = BOOTSTRAP_REPLICATES,
): Standing[] {
  const reps = jointFieldReplicates(competitors, seeds, games, replicates);
  return competitors.map((competitor, i) => {
    const all = competitors.flatMap((_, j) => (i === j ? [] : games(i, j)));
    const stats = reps.map((r) => r[i] as number).sort((x, y) => x - y);
    const summary = summarize(all);
    return {
      competitor,
      summary,
      // A competitor that won (or lost) every seed has no spread to resample: keep the exact one-sided bound.
      fieldCi95: summary.sweep
        ? summary.ci95
        : [stats[Math.floor(0.025 * replicates)] as number, stats[Math.ceil(0.975 * replicates) - 1] as number],
    };
  });
}
