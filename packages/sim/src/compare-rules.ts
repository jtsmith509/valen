/// <reference types="node" />
/**
 * Ruleset comparison: the same competitor grid in a full round robin under several rulesets, reporting how much
 * reflexes, planning and route sense are worth under each (docs/experiments/).
 *
 * Every competitor plans its next turn while sliding, but its decision only lands after its reaction delay,
 * like a human reading the board and pressing a key. One reference competitor never plans ahead.
 *
 * Run: pnpm sim:compare [seedsPerPairing] [complexity] [--rules=id@ver,id@ver] [--slow]
 *   default rules: micro@0.1.0,micro-straight@0.1.0; --slow adds a sim-only 240 ms-per-square variant;
 *   --strong adds a sim-only variant with all anti-snowball rules at much stronger settings.
 */
import type { AiProfile } from "@valen/ai";
import { type ArcadeRules, type BoardComplexity, getRuleset, MICRO_RULES_V0_1, RULESETS } from "@valen/engine";
import { type Competitor, fmtElo, fmtScore, type GameRecord, pct, summarize } from "./index.js";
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

function competitors(): Competitor[] {
  const list: Competitor[] = [];
  for (const b of BRAINS)
    for (const sp of SPEEDS) {
      const profile: AiProfile = {
        id: `${b.id}-${sp.id}`,
        label: `${b.label}, ${sp.label}`,
        reactionTicks: sp.ticks,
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
      reactionTicks: 12,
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
  const comps = competitors();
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
      "after the competitor's decision latency, moving or stopped.",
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
      return fmtScore(s);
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
  metric("Cyan (southern start) score", (rr) =>
    pct(all(rr).reduce((t, g) => t + (g.cyan === "a" ? g.scoreA : 1 - g.scoreA), 0) / all(rr).length),
  );
  metric("Draws", (rr) => pct(all(rr).filter((g) => g.scoreA === 0.5).length / all(rr).length));
  metric("Ended by 58/64 dominance", (rr) =>
    pct(all(rr).filter((g) => g.reason === "dominance").length / all(rr).length),
  );
  metric("Mean game length (s)", (rr) => (all(rr).reduce((t, g) => t + g.ticks, 0) / all(rr).length / 50).toFixed(1));
  metric("Mean winning margin (squares)", (rr) =>
    (all(rr).reduce((t, g) => t + Math.abs(g.squaresA - g.squaresB), 0) / all(rr).length).toFixed(1),
  );
  metric("Upsets: 240 ms planner beats 100 ms planner", (rr) =>
    pct(1 - h2h(rr, "planner-100", "planner-240").scoreRate),
  );
  out.push("");
  console.log(out.join("\n"));
}

await main();
