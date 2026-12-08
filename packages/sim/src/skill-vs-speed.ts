/**
 * Experiment: does one-panel Arcade reward decision quality ("strategy") or reaction speed?
 *
 * Piece movement speed is fixed by the rules, so the only way to be "faster" is to react sooner when a
 * piece stops at a junction. We cross reaction delay with decision quality and play a full round robin.
 * No competitor pre-buffers turns, so reaction delay is the only speed difference; a separate
 * "anticipation" competitor measures the value of planning turns ahead while sliding.
 *
 * Run: pnpm sim:skill [seedsPerPairing] [complexity] [traversalTicks]
 * traversalTicks other than 6 runs an experimental variant (e.g. 12 = 240 ms per square).
 */
/// <reference types="node" />
import { availableParallelism } from "node:os";
import { isMainThread, parentPort, Worker } from "node:worker_threads";
import type { AiProfile } from "@valen/ai";
import { type ArcadeRules, type BoardComplexity, MICRO_RULES_V0_1 } from "@valen/engine";
import { type Competitor, eloFromScore, type GameRecord, playPairing, summarize } from "./index.js";

const SPEEDS = [
  { id: "instant", ticks: 0, label: "instant (0 ms)" },
  { id: "fast", ticks: 5, label: "fast (100 ms)" },
  { id: "human", ticks: 12, label: "human (240 ms)" },
  { id: "slow", ticks: 25, label: "slow (500 ms)" },
] as const;

const BRAINS = [
  { id: "random", label: "random routes", horizon: 1, blunderRate: 1 },
  { id: "greedy", label: "greedy (next segment only)", horizon: 1, blunderRate: 0 },
  { id: "planner", label: "planner (3 segments ahead)", horizon: 3, blunderRate: 0 },
] as const;

function competitors(): Competitor[] {
  const list: Competitor[] = [];
  for (const b of BRAINS) {
    for (const sp of SPEEDS) {
      const profile: AiProfile = {
        id: `${b.id}-${sp.id}`,
        label: `${b.label}, ${sp.label}`,
        reactionTicks: sp.ticks,
        horizon: b.horizon,
        blunderRate: b.blunderRate,
        buffersTurns: false,
        anticipationTicks: 0,
        enemyWeight: 1.4,
      };
      list.push({ id: profile.id, profile });
    }
  }
  // Anticipation: human-speed players that queue their next turn while sliding, so they rarely stop.
  list.push({
    id: "greedy-human-anticipates",
    profile: {
      id: "greedy-human-anticipates",
      label: "greedy, human (240 ms), queues turns ahead",
      reactionTicks: 12,
      horizon: 1,
      blunderRate: 0,
      buffersTurns: true,
      anticipationTicks: 0, // M1 experiment: queued turns land instantly
      enemyWeight: 1.4,
    },
  });
  list.push({
    id: "planner-human-anticipates",
    profile: {
      id: "planner-human-anticipates",
      label: "planner, human (240 ms), queues turns ahead",
      reactionTicks: 12,
      horizon: 3,
      blunderRate: 0,
      buffersTurns: true,
      anticipationTicks: 0, // M1 experiment: queued turns land instantly
      enemyWeight: 1.4,
    },
  });
  return list;
}

interface Job {
  a: number;
  b: number;
  seeds: number[];
  complexity: BoardComplexity;
  traversalTicks: number;
}

function rulesFor(traversalTicks: number): ArcadeRules {
  if (traversalTicks === MICRO_RULES_V0_1.traversalTicks) return MICRO_RULES_V0_1;
  return { ...MICRO_RULES_V0_1, id: "micro-experimental", version: `traversal-${traversalTicks}`, traversalTicks };
}

if (!isMainThread) {
  const all = competitors();
  parentPort?.on("message", (job: Job | null) => {
    if (job === null) return process.exit(0);
    const games = playPairing(
      all[job.a] as Competitor,
      all[job.b] as Competitor,
      job.seeds,
      job.complexity,
      rulesFor(job.traversalTicks),
    );
    parentPort?.postMessage({ a: job.a, b: job.b, games });
  });
} else {
  await main();
}

async function main() {
  const perSide = Number(process.argv[2] ?? 100);
  const complexity = (process.argv[3] ?? "advanced") as BoardComplexity;
  const traversalTicks = Number(process.argv[4] ?? MICRO_RULES_V0_1.traversalTicks);
  const rules = rulesFor(traversalTicks);
  const all = competitors();
  const seeds = Array.from({ length: perSide }, (_, i) => 1000 + i);
  const jobs: Job[] = [];
  for (let a = 0; a < all.length; a++)
    for (let b = a + 1; b < all.length; b++) jobs.push({ a, b, seeds, complexity, traversalTicks });

  const results = new Map<string, GameRecord[]>();
  const started = Date.now();
  const threads = Math.max(1, availableParallelism());
  await new Promise<void>((resolve) => {
    let next = 0;
    let done = 0;
    for (let t = 0; t < threads; t++) {
      const w = new Worker(new URL(import.meta.url), { execArgv: ["--import", "tsx"] });
      const feed = () => w.postMessage(next < jobs.length ? jobs[next++] : null);
      w.on("message", (m: { a: number; b: number; games: GameRecord[] }) => {
        results.set(`${m.a}:${m.b}`, m.games);
        done++;
        if (done % 10 === 0) process.stderr.write(`  ${done}/${jobs.length} pairings\n`);
        if (done === jobs.length) resolve();
        feed();
      });
      feed();
    }
  });

  const get = (a: number, b: number): GameRecord[] => {
    if (a < b) return results.get(`${a}:${b}`) ?? [];
    return (results.get(`${b}:${a}`) ?? []).map((g) => ({
      ...g,
      scoreA: 1 - g.scoreA,
      squaresA: g.squaresB,
      squaresB: g.squaresA,
      cyan: g.cyan === "a" ? "b" : "a",
    }));
  };

  const pct = (x: number) => `${(100 * x).toFixed(1)}%`;
  const out: string[] = [];
  const totalGames = [...results.values()].reduce((t, g) => t + g.length, 0);
  out.push(`# Skill vs speed: ${complexity} boards, ${traversalTicks * rules.tickMs} ms per square`);
  out.push("");
  out.push(
    `${totalGames.toLocaleString()} games, ${perSide} seeds per pairing, every seed played with sides swapped. ` +
      `Runtime ${((Date.now() - started) / 1000).toFixed(0)} s on ${threads} threads. Ruleset ${rules.id}@${rules.version}.`,
  );
  out.push("");

  // Overall standings.
  out.push("## Overall score against the whole field");
  out.push("");
  out.push("| Competitor | Score | ± 95% | Elo vs field |");
  out.push("| --- | ---: | ---: | ---: |");
  const standings = all.map((c, i) => {
    const games = all.flatMap((_, j) => (i === j ? [] : get(i, j)));
    return { c, s: summarize(games) };
  });
  standings.sort((x, y) => y.s.scoreRate - x.s.scoreRate);
  for (const { c, s } of standings) {
    out.push(`| ${c.profile.label} | ${pct(s.scoreRate)} | ${pct(s.ci95)} | ${eloFromScore(s.scoreRate).toFixed(0)} |`);
  }
  out.push("");

  // Speed x brain grid: average score vs the field.
  out.push("## Score vs the field by decision quality (rows) and reaction delay (columns)");
  out.push("");
  out.push(`| | ${SPEEDS.map((s) => s.label).join(" | ")} |`);
  out.push(`| --- | ${SPEEDS.map(() => "---:").join(" | ")} |`);
  for (const b of BRAINS) {
    const cells = SPEEDS.map((sp) => {
      const st = standings.find((x) => x.c.id === `${b.id}-${sp.id}`);
      return st ? pct(st.s.scoreRate) : "";
    });
    out.push(`| ${b.label} | ${cells.join(" | ")} |`);
  }
  out.push("");

  // Key head-to-heads.
  const idx = (id: string) => all.findIndex((c) => c.id === id);
  const h2h = (x: string, y: string) => {
    const s = summarize(get(idx(x), idx(y)));
    return `| ${all[idx(x)]?.profile.label} | ${all[idx(y)]?.profile.label} | ${pct(s.scoreRate)} ± ${pct(s.ci95)} | ${s.wins}-${s.draws}-${s.losses} | ${s.meanSquareMargin.toFixed(1)} |`;
  };
  out.push("## Key head-to-heads (score of the first competitor)");
  out.push("");
  out.push("| First | Second | Score | W-D-L | Mean square margin |");
  out.push("| --- | --- | ---: | ---: | ---: |");
  for (const [x, y] of [
    ["planner-slow", "greedy-instant"],
    ["planner-slow", "random-instant"],
    ["greedy-slow", "random-instant"],
    ["planner-human", "greedy-instant"],
    ["planner-human", "greedy-human"],
    ["greedy-human", "random-human"],
    ["planner-instant", "planner-slow"],
    ["planner-instant", "planner-human"],
    ["greedy-instant", "greedy-slow"],
    ["random-instant", "random-slow"],
    ["planner-human-anticipates", "planner-human"],
    ["planner-human-anticipates", "planner-instant"],
    ["planner-human-anticipates", "greedy-instant"],
    ["greedy-human-anticipates", "greedy-instant"],
    ["planner-human-anticipates", "greedy-human-anticipates"],
    ["planner-human", "greedy-fast"],
    ["planner-fast", "greedy-instant"],
    ["planner-instant", "planner-fast"],
    ["planner-fast", "planner-human"],
    ["planner-human-anticipates", "greedy-fast"],
  ] as const) {
    out.push(h2h(x, y));
  }
  out.push("");

  // Side advantage and dominance.
  const everything = [...results.values()].flat();
  const cyanScore = everything.reduce((t, g) => t + (g.cyan === "a" ? g.scoreA : 1 - g.scoreA), 0) / everything.length;
  const mirrorish = everything.filter((g) => g.scoreA === 0.5).length;
  out.push("## Other measurements");
  out.push("");
  out.push(`- Cyan (southern start) score across all games: ${pct(cyanScore)} (50% = no side advantage).`);
  out.push(`- Draws: ${pct(mirrorish / everything.length)} of games.`);
  out.push(
    `- Decided by 58/64 dominance: ${pct(everything.filter((g) => g.reason === "dominance").length / everything.length)} of games.`,
  );
  out.push("");
  console.log(out.join("\n"));
}
