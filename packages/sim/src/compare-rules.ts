/// <reference types="node" />
/**
 * Ruleset comparison: the same competitor grid in a full round robin under several rulesets, reporting how much
 * reflexes, planning and route sense are worth under each (docs/experiments/).
 *
 * Every competitor plans its next turn while sliding, but its decision only lands after its reaction delay,
 * like a human reading the board and pressing a key. One reference competitor never plans ahead.
 *
 * Run: pnpm sim:compare [seedsPerPairing] [complexity] [--rules=id@ver,id@ver] [--jitter=ms] [--slow]
 *   --jitter=ms gives every competitor an extra 0..ms of latency per decision (uniform, seeded), so reaction
 *   times vary from decision to decision as a person's do; --centered lowers each base latency by half the range so
 *   the mean latency is unchanged (except 0 ms competitors, whose base cannot drop below 0);
 *   default rules: micro@0.1.0,micro-straight@0.1.0; --slow adds a sim-only 240 ms-per-square variant;
 *   --strong adds a sim-only variant with all anti-snowball rules at much stronger settings.
 */
import type { AiProfile } from "@valen/ai";
import { type ArcadeRules, type BoardComplexity, getRuleset, MICRO_RULES_V0_1, RULESETS } from "@valen/engine";
import {
  type Competitor,
  fmtEffect,
  fmtElo,
  fmtScore,
  fmtWdl,
  type GameRecord,
  pairedEffect,
  pct,
  summarize,
} from "./index.js";
import { type RoundRobin, roundRobin } from "./round-robin.js";

const SPEEDS = [
  { id: "0", ticks: 0, label: "0 ms" },
  { id: "100", ticks: 5, label: "100 ms" },
  { id: "240", ticks: 12, label: "240 ms" },
  { id: "500", ticks: 25, label: "500 ms" },
] as const;
const BRAINS = [
  { id: "random", label: "Random routes", horizon: 1, blunderRate: 1 },
  { id: "greedy", label: "Greedy", horizon: 1, blunderRate: 0 },
  { id: "planner", label: "Planner", horizon: 3, blunderRate: 0 },
] as const;

function competitors(jitterTicks: number, centered = false): Competitor[] {
  // Centered jitter keeps each competitor's mean latency: the base drops by half the jitter range. The base is not
  // lowered below 0, so a 0 ms competitor's latency is 0..jitter (its mean rises by half the range).
  const base = (ticks: number) => (centered ? Math.max(0, ticks - Math.floor(jitterTicks / 2)) : ticks);
  const list: Competitor[] = [];
  for (const b of BRAINS)
    for (const sp of SPEEDS) {
      const profile: AiProfile = {
        id: `${b.id}-${sp.id}`,
        label: `${b.label}, ${sp.label}`,
        reactionTicks: base(sp.ticks),
        reactionJitterTicks: jitterTicks,
        horizon: b.horizon,
        blunderRate: b.blunderRate,
        buffersTurns: true,
        enemyWeight: 1.4,
      };
      list.push({ id: profile.id, profile });
    }
  list.push({
    id: "planner-240-noplan",
    profile: {
      id: "planner-240-noplan",
      label: "Planner, 240 ms, never plans ahead",
      reactionTicks: base(12),
      reactionJitterTicks: jitterTicks,
      horizon: 3,
      blunderRate: 0,
      buffersTurns: false,
      enemyWeight: 1.4,
    },
  });
  return list;
}

async function main() {
  const positional = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  const perSeed = Number(positional[0] ?? 100);
  const complexity = (positional[1] ?? "advanced") as BoardComplexity;
  const seeds = Array.from({ length: perSeed }, (_, i) => 5000 + i);
  const jitterMs = Number(process.argv.find((a) => a.startsWith("--jitter="))?.slice("--jitter=".length) ?? 0);
  const centered = process.argv.includes("--centered");
  const comps = competitors(Math.round(jitterMs / 20), centered);
  const rulesArg = process.argv.find((a) => a.startsWith("--rules="))?.slice("--rules=".length);
  const keys = (rulesArg ?? "micro@0.1.0,micro-straight@0.1.0").split(",");
  const rulesets: ArcadeRules[] = keys.map((k) => {
    const r = getRuleset(k);
    if (!r) throw new Error(`unknown ruleset ${k}; known: ${Object.keys(RULESETS).join(", ")}`);
    return r;
  });
  if (process.argv.includes("--strong")) {
    // Sim-only: much stronger anti-snowball settings, to see whether any setting moves the reflex gap.
    rulesets.push({
      ...MICRO_RULES_V0_1,
      id: "micro-antisnowball-strong",
      version: "sim-only",
      name: "All anti-snowball rules, strong settings (sim only)",
      maturity: "experimental",
      fortify: { afterTicks: 50 },
      shieldTicks: 150,
      enemyExtraTicks: 6,
    });
  }
  if (process.argv.includes("--slow")) {
    // Sim-only variant: stop at junctions, but pieces take 240 ms per square, so decisions come half as often.
    rulesets.push({
      ...MICRO_RULES_V0_1,
      id: "micro-slow",
      version: "sim-only",
      name: "Valen Micro, 240 ms per square (sim only)",
      maturity: "experimental",
      traversalTicks: 12,
    });
  }
  const runs: RoundRobin[] = [];
  for (const r of rulesets) runs.push(await roundRobin(comps, seeds, complexity, r));

  const idx = (id: string) => comps.findIndex((c) => c.id === id);
  const fieldCi = (rr: RoundRobin, id: string) => {
    const st = rr.standings().find((x) => x.competitor.id === id);
    return st ? fmtScore({ ...st.summary, ci95: st.fieldCi95 }) : "";
  };
  const h2h = (rr: RoundRobin, a: string, b: string) => summarize(rr.games(idx(a), idx(b)));
  const out: string[] = [];
  const total = runs.reduce((t, r) => t + r.all().length, 0);
  out.push(`# Ruleset comparison: ${complexity} boards`);
  out.push("");
  out.push(
    `${total.toLocaleString()} games (${perSeed} board seeds per pairing per ruleset, sides swapped). ` +
      "Intervals: 95% bootstrap resampling whole seeds. " +
      `Rulesets: ${rulesets.map((r) => `${r.id}@${r.version}`).join(" vs ")}. ` +
      `Runtime ${runs.reduce((t, r) => t + r.seconds, 0).toFixed(0)} s.`,
  );
  out.push("");
  out.push(
    "All competitors start deciding the next junction as soon as it is the next one ahead; each decision lands " +
      "after the competitor's decision latency, moving or stopped. Under a two-turn queue the second turn is " +
      "decided after the first has been sent (one decision at a time). " +
      (jitterMs > 0
        ? centered
          ? `Each decision's latency varies uniformly within ±${jitterMs / 2} ms of the competitor's nominal latency, so ` +
            "the mean is unchanged. The base is not lowered below 0, so the 0 ms competitors' latency is 0–" +
            `${jitterMs} ms (mean ${jitterMs / 2} ms) instead. `
          : `Each decision's latency varies: an extra 0–${jitterMs} ms, uniformly at random. `
        : "Latencies are fixed. ") +
      "Scores are score shares (win 1, draw ½); win/draw/loss counts are given beside them.",
  );
  out.push("");

  for (const [ri, rr] of runs.entries()) {
    out.push(`## Score vs the field: ${rulesets[ri]?.name}`);
    out.push("");
    out.push(`| | ${SPEEDS.map((s) => s.label).join(" | ")} |`);
    out.push(`| --- | ${SPEEDS.map(() => "---:").join(" | ")} |`);
    for (const b of BRAINS) {
      out.push(`| ${b.label} | ${SPEEDS.map((sp) => fieldCi(rr, `${b.id}-${sp.id}`)).join(" | ")} |`);
    }
    out.push(`| Planner, 240 ms, never plans ahead | | | ${fieldCi(rr, "planner-240-noplan")} | |`);
    out.push("");
  }

  out.push("## Head-to-heads (score of the first competitor)");
  out.push("");
  out.push(`| First | Second | ${rulesets.map((r) => r.id).join(" | ")} |`);
  out.push(`| --- | --- | ${rulesets.map(() => "---:").join(" | ")} |`);
  const pairs: [string, string][] = [
    ["planner-240", "greedy-100"],
    ["planner-240", "greedy-0"],
    ["planner-500", "greedy-240"],
    ["planner-500", "random-0"],
    ["planner-240", "greedy-240"],
    ["planner-100", "greedy-100"],
    ["planner-0", "planner-100"],
    ["planner-100", "planner-240"],
    ["planner-240", "planner-500"],
    ["greedy-100", "greedy-240"],
    ["planner-240", "planner-240-noplan"],
  ];
  for (const [a, b] of pairs) {
    const cells = runs.map((rr) => {
      const s = h2h(rr, a, b);
      return `${fmtScore(s)}, ${fmtWdl(s)}`;
    });
    out.push(`| ${comps[idx(a)]?.profile.label} | ${comps[idx(b)]?.profile.label} | ${cells.join(" | ")} |`);
  }
  out.push("");

  out.push("## Speed vs judgement summary");
  out.push("");
  out.push(`| Measure | ${rulesets.map((r) => r.id).join(" | ")} |`);
  out.push(`| --- | ${rulesets.map(() => "---:").join(" | ")} |`);
  const metric = (name: string, f: (rr: RoundRobin) => string) => out.push(`| ${name} | ${runs.map(f).join(" | ")} |`);
  const eloGap = (rr: RoundRobin, a: string, b: string) => fmtElo(h2h(rr, a, b));
  metric("Score-equivalent Elo of 100 ms faster reflexes (planner 0 vs 100 ms)", (rr) =>
    eloGap(rr, "planner-0", "planner-100"),
  );
  metric("Score-equivalent Elo of 140 ms faster reflexes (planner 100 vs 240 ms)", (rr) =>
    eloGap(rr, "planner-100", "planner-240"),
  );
  metric("Score-equivalent Elo of better judgement (planner vs greedy, both 240 ms)", (rr) =>
    eloGap(rr, "planner-240", "greedy-240"),
  );
  metric("Score-equivalent Elo of route sense (greedy vs random, both 240 ms)", (rr) =>
    eloGap(rr, "greedy-240", "random-240"),
  );
  const all = (rr: RoundRobin): GameRecord[] => rr.all();
  // Rates use finished games only (games stopped by the harness budget are counted separately).
  const done = (rr: RoundRobin): GameRecord[] => rr.all().filter((g) => !g.censored);
  const share = (k: number, n: number) => (n ? `${pct(k / n)} (${k} of ${n})` : "n/a");
  metric("Blue (southern start) score", (rr) =>
    pct(done(rr).reduce((t, g) => t + (g.cyan === "a" ? g.scoreA : 1 - g.scoreA), 0) / done(rr).length),
  );
  metric("Draws", (rr) => pct(done(rr).filter((g) => g.scoreA === 0.5).length / done(rr).length));
  metric("Unfinished at the harness budget", (rr) => String(all(rr).filter((g) => g.censored).length));
  metric("Ended by 58/64 dominance", (rr) =>
    pct(done(rr).filter((g) => g.reason === "dominance").length / done(rr).length),
  );
  metric("Ended before half time", (rr) => pct(done(rr).filter((g) => !g.reachedHalf).length / done(rr).length));
  metric("Mean game length (s)", (rr) => (done(rr).reduce((t, g) => t + g.ticks, 0) / done(rr).length / 50).toFixed(1));
  metric("Mean winning margin (squares)", (rr) =>
    (done(rr).reduce((t, g) => t + Math.abs(g.squaresA - g.squaresB), 0) / done(rr).length).toFixed(1),
  );
  metric("Win rate of the 100 ms planner against the 240 ms planner", (rr) => {
    const s = h2h(rr, "planner-100", "planner-240");
    return pct(s.wins / s.decided);
  });
  metric("Win rate of the 240 ms planner against the 100 ms planner (upsets)", (rr) => {
    const s = h2h(rr, "planner-100", "planner-240");
    return pct(s.losses / s.decided);
  });
  const perGame = (rr: RoundRobin, a: string, b: string, f: (g: GameRecord) => number) => {
    const gs = rr.games(idx(a), idx(b));
    return (gs.reduce((t, g) => t + f(g), 0) / gs.length).toFixed(1);
  };
  metric(
    "Missed decisions per game (junction stops), 100 ms planner vs 240 ms planner",
    (rr) =>
      `${perGame(rr, "planner-100", "planner-240", (g) => g.junctionStopsA)} vs ${perGame(rr, "planner-100", "planner-240", (g) => g.junctionStopsB)}`,
  );
  metric(
    "Second-slot turns queued per game, 100 ms planner vs 240 ms planner",
    (rr) =>
      `${perGame(rr, "planner-100", "planner-240", (g) => g.secondTurnsA)} vs ${perGame(rr, "planner-100", "planner-240", (g) => g.secondTurnsB)}`,
  );
  metric("Squares lost to cuts per game (both players)", (rr) =>
    (all(rr).reduce((t, g) => t + g.cutLossA + g.cutLossB, 0) / all(rr).length).toFixed(1),
  );
  metric("Squares gained by enclosure per game (both players)", (rr) =>
    (all(rr).reduce((t, g) => t + g.enclosedA + g.enclosedB, 0) / all(rr).length).toFixed(1),
  );
  metric("Comebacks: decided games that reached half time with a leader, won by the side behind then", (rr) => {
    const led = done(rr).filter((g) => g.reachedHalf && g.scoreA !== 0.5 && g.halfA !== g.halfB);
    return share(led.filter((g) => g.halfA > g.halfB !== (g.scoreA === 1)).length, led.length);
  });
  metric("Decided games with a cut, lost by the side cut first", (rr) => {
    // Games whose first cut hit both sides on the same tick have no side cut first and are left out.
    const cut = done(rr).filter((g) => (g.firstCut === "a" || g.firstCut === "b") && g.scoreA !== 0.5);
    return share(cut.filter((g) => (g.firstCut === "a") === (g.scoreA === 0)).length, cut.length);
  });
  out.push("");

  if (runs.length > 1) {
    out.push(`## Paired changes against ${rulesets[0]?.id} (same seeds, score share of the first competitor)`);
    out.push("");
    out.push(
      "Mean per-seed change in the first competitor's score, in percentage points, with a 95% bootstrap interval " +
        "over seeds. An interval that excludes 0 is a change these seeds support.",
    );
    out.push("");
    out.push(
      `| First | Second | ${rulesets
        .slice(1)
        .map((r) => r.id)
        .join(" | ")} |`,
    );
    out.push(
      `| --- | --- | ${rulesets
        .slice(1)
        .map(() => "---:")
        .join(" | ")} |`,
    );
    const base = runs[0] as RoundRobin;
    for (const [a, b] of [
      ["planner-100", "planner-240"],
      ["planner-0", "planner-100"],
      ["planner-240", "greedy-240"],
      ["planner-100", "greedy-100"],
      ["greedy-240", "random-240"],
    ] as const) {
      const cells = runs
        .slice(1)
        .map((rr) => fmtEffect(pairedEffect(base.games(idx(a), idx(b)), rr.games(idx(a), idx(b)))));
      out.push(`| ${comps[idx(a)]?.profile.label} | ${comps[idx(b)]?.profile.label} | ${cells.join(" | ")} |`);
    }
    out.push("");
  }
  console.log(out.join("\n").trimEnd());
}

await main();
