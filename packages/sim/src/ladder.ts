/// <reference types="node" />
/**
 * Opponent ladder (play-test 1, 2026-12-09): how big is each step between the menu levels, under the web client's
 * defaults (micro-ramp@0.2.0, 1-minute matches, a random board of each style)? Each candidate plays fixed probe
 * opponents (Beginner and Novice stand in for a new player) and its neighbour on the ladder, sides swapped on every
 * seed. Reports win share and the mean final square margin, which shows how lopsided the games are.
 *
 * Run: pnpm sim:ladder [seedsPerStyle]   (worker per candidate)
 */
import { availableParallelism } from "node:os";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { AI_PROFILES, type AiProfile, ArcadeAi, aiProfile } from "@valen/ai";
import {
  type BoardComplexity,
  type Command,
  createMatch,
  deriveSeed,
  generateBoard,
  getRuleset,
  stepMatch,
} from "@valen/engine";

const RULES = "micro-ramp@0.2.0";
const DURATION_TICKS = 3000; // 60 s, the web default
const STYLES: BoardComplexity[] = ["beginner", "advanced", "expert", "hubs"];

const base = aiProfile("novice");
/** In-between candidates: Novice with one Intermediate trait at a time, then blends. */
export const CANDIDATES: AiProfile[] = [
  { ...base, id: "nov+buffer", label: "Novice + always plans ahead", buffersTurns: true },
  ...[0.25, 0.5, 0.75].map((c) => ({
    ...base,
    id: `nov+plan${c * 100}`,
    label: `Novice, plans ${c * 100}% of junctions ahead`,
    buffersTurns: true,
    bufferChance: c,
  })),
  ...[0.25, 0.5, 0.75].map((c) => ({
    ...base,
    id: `step+plan${c * 100}`,
    label: `220 ms, 13% blunders, plans ${c * 100}% ahead`,
    reactionTicks: 11,
    blunderRate: 0.13,
    enemyWeight: 1.25,
    buffersTurns: true,
    bufferChance: c,
  })),
  ...[0.5, 0.75].map((c) => ({
    ...aiProfile("intermediate"),
    id: `int+plan${c * 100}`,
    label: `Intermediate, plans ${c * 100}% ahead`,
    bufferChance: c,
  })),
];

interface Job {
  a: AiProfile;
  b: AiProfile;
  seeds: number[];
}
interface Line {
  a: string;
  b: string;
  games: number;
  score: number;
  margin: number;
  dominanceWins: number;
}

function play(a: AiProfile, b: AiProfile, seed: number, style: BoardComplexity, aIsBlue: boolean) {
  const rules = getRuleset(RULES);
  if (!rules) throw new Error(`no ruleset ${RULES}`);
  const s = createMatch(rules, generateBoard(seed, { complexity: style }), { durationTicks: DURATION_TICKS });
  const seedA = deriveSeed(seed, 11);
  const seedB = deriveSeed(seed, 23);
  const ai0 = new ArcadeAi(0, aIsBlue ? a : b, aIsBlue ? seedA : seedB);
  const ai1 = new ArcadeAi(1, aIsBlue ? b : a, aIsBlue ? seedB : seedA);
  while (!s.result) stepMatch(s, [ai0.think(s), ai1.think(s)] as [Command[], Command[]]);
  const aSide = aIsBlue ? 0 : 1;
  const r = s.result;
  return {
    score: r.winner === null ? 0.5 : r.winner === aSide ? 1 : 0,
    margin: (s.counts[aSide] as number) - (s.counts[1 - aSide] as number),
    wonByDominance: r.reason === "dominance" && r.winner === aSide,
  };
}

function runJob(job: Job): Line {
  let score = 0;
  let margin = 0;
  let dom = 0;
  let games = 0;
  for (const seed of job.seeds)
    for (const style of STYLES)
      for (const blue of [true, false]) {
        const g = play(job.a, job.b, seed, style, blue);
        score += g.score;
        margin += g.margin;
        dom += g.wonByDominance ? 1 : 0;
        games++;
      }
  return { a: job.a.id, b: job.b.id, games, score: score / games, margin: margin / games, dominanceWins: dom / games };
}

if (!isMainThread && parentPort) {
  parentPort.postMessage(runJob(workerData as Job));
} else {
  const n = Number(process.argv[2] ?? 20);
  const seeds = Array.from({ length: n }, (_, i) => 9000 + i * 7919);
  const menu = AI_PROFILES;
  const byId = (id: string) => [...menu, ...CANDIDATES].find((p) => p.id === id) as AiProfile;
  const probes = ["beginner", "novice"];
  const pairs: [string, string][] = [];
  for (const c of [...menu.map((p) => p.id), ...CANDIDATES.map((p) => p.id)])
    for (const p of probes) if (c !== p) pairs.push([c, p]);
  for (let i = 1; i < menu.length; i++) pairs.push([menu[i]?.id as string, menu[i - 1]?.id as string]);
  for (const c of CANDIDATES) pairs.push(["intermediate", c.id]);
  const limit = Math.max(1, availableParallelism() - 1);
  const queue = [...pairs];
  const results: Line[] = [];
  const t0 = Date.now();
  await new Promise<void>((done) => {
    let running = 0;
    const next = () => {
      if (queue.length === 0 && running === 0) return done();
      while (running < limit && queue.length > 0) {
        const [a, b] = queue.shift() as [string, string];
        running++;
        const w = new Worker(new URL(import.meta.url), {
          workerData: { a: byId(a), b: byId(b), seeds } satisfies Job,
          execArgv: process.execArgv,
        });
        w.once("message", (line: Line) => results.push(line));
        w.once("error", (e) => {
          console.error(a, b, e);
        });
        w.once("exit", () => {
          running--;
          next();
        });
      }
    };
    next();
  });
  const label = (id: string) => byId(id)?.label ?? id;
  console.log(
    `rules ${RULES}, 60 s, ${n} seeds x ${STYLES.length} board styles x 2 sides per pairing (${((Date.now() - t0) / 1000).toFixed(0)} s)`,
  );
  console.log("| Row | vs | Row's win share | Mean square margin | Row won by dominance (58 of 64) |");
  console.log("|---|---|---|---|---|");
  for (const [a, b] of pairs) {
    const l = results.find((r) => r.a === a && r.b === b);
    if (!l) continue;
    console.log(
      `| ${label(a)} | ${label(b)} | ${(100 * l.score).toFixed(0)}% | ${l.margin >= 0 ? "+" : ""}${l.margin.toFixed(1)} | ${(100 * l.dominanceWins).toFixed(0)}% |`,
    );
  }
}
