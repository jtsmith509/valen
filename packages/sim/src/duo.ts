/// <reference types="node" />
/**
 * Two-panel experiments (decision 0024, plan step 3.2: docs/plans/2026-12-multi-panel-arcade.md).
 *
 * Bots play through `FieldAi`, which gives each player one focus: only one panel is thought about at a time and
 * moving focus costs time. Every seed is played twice with sides swapped, on a mix of the four board styles.
 *
 *   sanity  Does the attention model behave? Neglecting a panel, slower focus switches, unlimited attention.
 *   reflex  Does reaction speed still decide games with two panels, and does planning ahead matter more?
 *           The same pairings on one panel and on two.
 *   speed   Speed curve and panel size: how often pieces stand still, and the reflex edge, per curve and size.
 *   easy    The web's two-panel Rules menu (duo-easy, duo-straight, duo-slow, duo@0.2.0): time stopped, the value of
 *           watching both panels, and the reflex edge.
 *
 * Run: pnpm sim:duo <part> [seedsPerCell]   (one worker per cell)
 */
import { availableParallelism } from "node:os";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { type AiProfile, type AttentionProfile, aiProfile, DEFAULT_ATTENTION, FieldAi } from "@valen/ai";
import {
  type ArcadeRules,
  type BoardComplexity,
  type Command,
  createMatch,
  DUO_RULES_V0_1,
  deriveSeed,
  dominanceCellsFor,
  generateMatchBoard,
  getRuleset,
  MICRO_RAMP_FORTIFY_RULES_V0_1,
  plateau,
  stepMatch,
} from "@valen/engine";
import { clusterBootstrap, missedDecisions } from "./index.js";

const STYLES: BoardComplexity[] = ["beginner", "advanced", "expert", "hubs"];
const DURATION_TICKS = 3000; // one minute, the web default

interface Player {
  readonly id: string;
  readonly profile: AiProfile;
  readonly attention: AttentionProfile;
}
interface Condition {
  readonly id: string;
  readonly rules: ArcadeRules;
  readonly size: number;
}
interface Cell {
  readonly part: string;
  readonly cond: Condition;
  readonly a: Player;
  readonly b: Player;
  readonly seeds: readonly number[];
}
interface Result {
  readonly key: string;
  readonly games: number;
  readonly score: number;
  readonly ci: readonly [number, number];
  readonly margin: number;
  /** Share of piece-time spent stopped, for A and B. */
  readonly stoppedA: number;
  readonly stoppedB: number;
  /** Share of piece-time stopped in each plateau, both players together. */
  readonly stoppedByPlateau: readonly number[];
  /** Junction stops for want of a turn, per player per minute. */
  readonly missedA: number;
  readonly missedB: number;
  readonly switchesA: number;
}

/** The one-panel default (decision 0021): ten timed plateaus with fortify, the same speeds as `duo@0.1.0`. */
const ONE_PANEL: ArcadeRules = MICRO_RAMP_FORTIFY_RULES_V0_1;
/** Duo rules for a panel size and a speed curve scaled from micro-ramp@0.3.0's (ticks per square times `slower`). */
function duo(size: number, slower: number): ArcadeRules {
  const ticks = (DUO_RULES_V0_1.plateauTraversalTicks as readonly number[]).map((t) => Math.round(t * slower));
  return {
    ...DUO_RULES_V0_1,
    id: `sim-duo${size}x${slower}`,
    version: "sim",
    traversalTicks: ticks[0] as number,
    plateauTraversalTicks: ticks,
    dominanceCells: dominanceCellsFor(2 * size * size),
  };
}
const key = (c: Pick<Cell, "part" | "cond" | "a" | "b">) => `${c.part}|${c.cond.id}|${c.a.id}|${c.b.id}`;

function play(cell: Cell, seed: number, style: BoardComplexity, aIsBlue: boolean) {
  const { rules, size } = cell.cond;
  const board = generateMatchBoard(rules, seed, { complexity: style, width: size, height: size });
  const s = createMatch(rules, board, { durationTicks: DURATION_TICKS });
  const [pa, pb] = aIsBlue ? [cell.a, cell.b] : [cell.b, cell.a];
  const seedA = deriveSeed(seed, 11);
  const seedB = deriveSeed(seed, 23);
  const ai0 = new FieldAi(0, pa.profile, aIsBlue ? seedA : seedB, pa.attention);
  const ai1 = new FieldAi(1, pb.profile, aIsBlue ? seedB : seedA, pb.attention);
  const missed = [0, 0];
  const stoppedP = new Array<number>(10).fill(0);
  const ticksP = new Array<number>(10).fill(0);
  while (!s.result) {
    const p = plateau(s);
    for (const pc of s.pieces) {
      ticksP[p] = (ticksP[p] as number) + 1;
      if (pc.heading === null) stoppedP[p] = (stoppedP[p] as number) + 1;
    }
    stepMatch(s, [ai0.think(s), ai1.think(s)] as [Command[], Command[]]);
    for (const id of missedDecisions(s.board, s.events)) missed[id & 1] = (missed[id & 1] as number) + 1;
  }
  const aSide = aIsBlue ? 0 : 1;
  const aiA = aIsBlue ? ai0 : ai1;
  const aiB = aIsBlue ? ai1 : ai0;
  const pieceTicks = s.tick * (s.pieces.length / 2);
  const sum = (xs: number[]) => xs.reduce((t, x) => t + x, 0);
  const r = s.result;
  return {
    score: r.winner === null ? 0.5 : r.winner === aSide ? 1 : 0,
    margin: (s.counts[aSide] as number) - (s.counts[1 - aSide] as number),
    stoppedA: sum(aiA.stoppedTicks) / pieceTicks,
    stoppedB: sum(aiB.stoppedTicks) / pieceTicks,
    stoppedP,
    ticksP,
    missedA: ((missed[aSide] as number) * 3000) / s.tick,
    missedB: ((missed[1 - aSide] as number) * 3000) / s.tick,
    switchesA: aiA.switches,
  };
}

function runCell(cell: Cell): Result {
  const clusters: [number, number][] = [];
  let games = 0;
  let margin = 0;
  let stoppedA = 0;
  let stoppedB = 0;
  let missedA = 0;
  let missedB = 0;
  let switchesA = 0;
  const stoppedP = new Array<number>(10).fill(0);
  const ticksP = new Array<number>(10).fill(0);
  cell.seeds.forEach((seed, i) => {
    const style = STYLES[i % STYLES.length] as BoardComplexity;
    let pts = 0;
    for (const blue of [true, false]) {
      const g = play(cell, seed, style, blue);
      pts += g.score;
      games++;
      margin += g.margin;
      stoppedA += g.stoppedA;
      stoppedB += g.stoppedB;
      missedA += g.missedA;
      missedB += g.missedB;
      switchesA += g.switchesA;
      g.stoppedP.forEach((x, k) => {
        stoppedP[k] = (stoppedP[k] as number) + x;
        ticksP[k] = (ticksP[k] as number) + (g.ticksP[k] as number);
      });
    }
    clusters.push([pts, 2]);
  });
  return {
    key: key(cell),
    games,
    score: clusters.reduce((t, c) => t + c[0], 0) / games,
    ci: clusterBootstrap(clusters),
    margin: margin / games,
    stoppedA: stoppedA / games,
    stoppedB: stoppedB / games,
    stoppedByPlateau: stoppedP.map((x, k) => (ticksP[k] ? x / (ticksP[k] as number) : Number.NaN)),
    missedA: missedA / games,
    missedB: missedB / games,
    switchesA: switchesA / games,
  };
}

// --- Players -----------------------------------------------------------------------------------------------------

const focus = (switchTicks: number, extra: Partial<AttentionProfile> = {}): AttentionProfile => ({
  mode: "focus",
  switchTicks,
  ...extra,
});
const club = aiProfile("club");
const P = {
  club: { id: "club", profile: club, attention: DEFAULT_ATTENTION },
  clubNeglect: { id: "club, watches one panel", profile: club, attention: focus(10, { panels: [0] }) },
  clubSwitch5: { id: "club, 100 ms switch", profile: club, attention: focus(5) },
  clubSwitch20: { id: "club, 400 ms switch", profile: club, attention: focus(20) },
  clubParallel: { id: "club, unlimited attention", profile: club, attention: { mode: "parallel", switchTicks: 0 } },
  fast: {
    id: "club, 80 ms reactions",
    profile: { ...club, id: "fast", reactionTicks: 4 },
    attention: DEFAULT_ATTENTION,
  },
  slow: {
    id: "club, 160 ms reactions",
    profile: { ...club, id: "slow", reactionTicks: 8 },
    attention: DEFAULT_ATTENTION,
  },
  noPlan: {
    id: "club, never plans ahead",
    profile: { ...club, id: "noplan", buffersTurns: false },
    attention: DEFAULT_ATTENTION,
  },
} satisfies Record<string, Player>;

const DUO8: Condition = { id: "two 8x8 panels", rules: duo(8, 1), size: 8 };
const DUO8_SLOW: Condition = { id: "two 8x8 panels, 2x slower", rules: duo(8, 2), size: 8 };
const ONE8: Condition = { id: "one 8x8 panel", rules: ONE_PANEL, size: 8 };
const queue2 = (c: Condition): Condition => ({
  id: `${c.id}, two-turn queue`,
  rules: { ...c.rules, id: `${c.rules.id}-q2`, turnQueue: 2 },
  size: c.size,
});

function cells(part: string, seeds: number[]): Cell[] {
  const c = (cond: Condition, a: Player, b: Player): Cell => ({ part, cond, a, b, seeds });
  if (part === "sanity")
    return [DUO8, DUO8_SLOW].flatMap((cond) => [
      c(cond, P.club, P.clubNeglect),
      c(cond, P.clubSwitch5, P.clubSwitch20),
      c(cond, P.clubParallel, P.club),
      c(cond, P.club, P.club),
    ]);
  if (part === "reflex")
    return [ONE8, DUO8, DUO8_SLOW, queue2(DUO8_SLOW)].flatMap((cond) => [
      c(cond, P.fast, P.slow),
      c(cond, P.club, P.noPlan),
    ]);
  if (part === "speed")
    return [8, 6].flatMap((size) =>
      [1, 1.5, 2].flatMap((slower) => {
        const plain = { id: `two ${size}x${size} panels, ${slower}x slower`, rules: duo(size, slower), size };
        const conds = size === 8 && slower !== 1.5 ? [plain, queue2(plain)] : [plain];
        return conds.flatMap((cond) => [c(cond, P.club, P.club), c(cond, P.fast, P.slow)]);
      }),
    );
  if (part === "easy")
    // The web's two-panel Rules menu (2026-12-10, after Josh found half speed "impossible").
    return ["duo-easy@0.1.0", "duo-straight@0.1.0", "duo-slow@0.1.0", "duo@0.2.0"].flatMap((id) => {
      const cond: Condition = { id, rules: getRuleset(id) as ArcadeRules, size: 8 };
      return [c(cond, P.club, P.club), c(cond, P.club, P.clubNeglect), c(cond, P.fast, P.slow)];
    });
  throw new Error(`unknown part ${part}; use sanity, reflex, speed or easy`);
}

// --- Driver ------------------------------------------------------------------------------------------------------

const pct = (x: number) => `${(100 * x).toFixed(0)}%`;

if (!isMainThread && parentPort) {
  parentPort.postMessage(runCell(workerData as Cell));
} else {
  const part = process.argv[2] ?? "sanity";
  const n = Number(process.argv[3] ?? 40);
  const seeds = Array.from({ length: n }, (_, i) => 31000 + i * 7919);
  const jobs = cells(part, seeds);
  const limit = Math.max(1, availableParallelism() - 1);
  const queue = [...jobs];
  const results = new Map<string, Result>();
  const failed: string[] = [];
  const t0 = Date.now();
  await new Promise<void>((done) => {
    let running = 0;
    const next = () => {
      if (queue.length === 0 && running === 0) return done();
      while (running < limit && queue.length > 0) {
        const job = queue.shift() as Cell;
        running++;
        const w = new Worker(new URL(import.meta.url), { workerData: job, execArgv: process.execArgv });
        w.once("message", (r: Result) => results.set(r.key, r));
        w.once("error", (e) => console.error(key(job), e));
        w.once("exit", () => {
          if (!results.has(key(job))) failed.push(key(job));
          running--;
          next();
        });
      }
    };
    next();
  });
  if (failed.length > 0) {
    // An incomplete experiment must not pass for a finished one.
    console.error(`${failed.length} cell(s) failed and are missing from the report:\n${failed.join("\n")}`);
    process.exitCode = 1;
  }
  console.log(
    `part ${part}: ${n} seeds x 2 sides per row, board styles mixed, 1-minute games (${((Date.now() - t0) / 1000).toFixed(0)} s)\n`,
  );
  console.log(
    "| Setup | A | B | A's score [95% CI] | Mean square margin | Time stopped A / B | Junction stops per min A / B | Focus switches A |",
  );
  console.log("|---|---|---|---|---|---|---|---|");
  for (const j of jobs) {
    const r = results.get(key(j));
    if (!r) continue;
    console.log(
      `| ${j.cond.id} | ${j.a.id} | ${j.b.id} | ${pct(r.score)} [${pct(r.ci[0])}–${pct(r.ci[1])}] | ${r.margin >= 0 ? "+" : ""}${r.margin.toFixed(1)} | ${pct(r.stoppedA)} / ${pct(r.stoppedB)} | ${r.missedA.toFixed(1)} / ${r.missedB.toFixed(1)} | ${r.switchesA.toFixed(0)} |`,
    );
  }
  if (part === "speed") {
    console.log("\nTime stopped by plateau (both players, club vs club):\n");
    console.log(`| Setup | ${Array.from({ length: 10 }, (_, k) => `P${k + 1}`).join(" | ")} |`);
    console.log(`|---|${"---|".repeat(10)}`);
    for (const j of jobs) {
      if (j.a !== P.club) continue;
      const r = results.get(key(j));
      if (r) console.log(`| ${j.cond.id} | ${r.stoppedByPlateau.map(pct).join(" | ")} |`);
    }
  }
}
