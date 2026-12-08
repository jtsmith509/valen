/// <reference types="node" />
import { availableParallelism } from "node:os";
import { isMainThread, parentPort, Worker } from "node:worker_threads";
import type { ArcadeRules, BoardComplexity } from "@valen/engine";
import { type Competitor, type GameRecord, playPairing } from "./index.js";

interface Job {
  key: string;
  a: Competitor;
  b: Competitor;
  seeds: number[];
  complexity: BoardComplexity;
  rules: ArcadeRules;
}

if (!isMainThread && parentPort) {
  parentPort.on("message", (job: Job | null) => {
    if (job === null) process.exit(0);
    parentPort?.postMessage({ key: job.key, games: playPairing(job.a, job.b, job.seeds, job.complexity, job.rules) });
  });
}

export interface RoundRobin {
  readonly competitors: readonly Competitor[];
  /** Games between i and j from i's point of view. */
  games(i: number, j: number): GameRecord[];
  all(): GameRecord[];
  seconds: number;
}

/** Full round robin across worker threads. Competitors and rules are plain data, so they cross threads. */
export async function roundRobin(
  competitors: readonly Competitor[],
  seeds: number[],
  complexity: BoardComplexity,
  rules: ArcadeRules,
): Promise<RoundRobin> {
  const jobs: Job[] = [];
  for (let a = 0; a < competitors.length; a++)
    for (let b = a + 1; b < competitors.length; b++)
      jobs.push({
        key: `${a}:${b}`,
        a: competitors[a] as Competitor,
        b: competitors[b] as Competitor,
        seeds,
        complexity,
        rules,
      });
  const results = new Map<string, GameRecord[]>();
  const started = Date.now();
  await new Promise<void>((resolve, reject) => {
    let next = 0;
    let done = 0;
    for (let t = 0; t < Math.max(1, availableParallelism()); t++) {
      const w = new Worker(new URL(import.meta.url), { execArgv: ["--import", "tsx"] });
      const feed = () => w.postMessage(next < jobs.length ? jobs[next++] : null);
      w.on("error", reject);
      w.on("message", (m: { key: string; games: GameRecord[] }) => {
        results.set(m.key, m.games);
        if (++done === jobs.length) resolve();
        feed();
      });
      feed();
    }
  });
  const games = (i: number, j: number): GameRecord[] => {
    if (i < j) return results.get(`${i}:${j}`) ?? [];
    return (results.get(`${j}:${i}`) ?? []).map((g) => ({
      ...g,
      scoreA: 1 - g.scoreA,
      squaresA: g.squaresB,
      squaresB: g.squaresA,
      cyan: g.cyan === "a" ? "b" : "a",
    }));
  };
  return { competitors, games, all: () => [...results.values()].flat(), seconds: (Date.now() - started) / 1000 };
}
