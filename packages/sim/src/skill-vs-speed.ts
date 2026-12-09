/**
 * Experiment: does one-panel Arcade reward decision quality ("strategy") or reaction speed?
 *
 * Piece movement speed is fixed by the rules, so the only way to be "faster" is to react sooner when a
 * piece stops at a junction. We cross reaction delay with decision quality and play a full round robin.
 * The grid competitors only decide once stopped, so reaction delay is the only speed difference.
 * Two "anticipation" competitors start deciding the next junction while sliding, under the same
 * 240 ms decision latency (the AI latency model applies to moving and stopped pieces alike).
 *
 * Run: pnpm sim:skill [seedsPerPairing] [complexity] [traversalTicks]
 * traversalTicks other than 6 runs an experimental variant (e.g. 12 = 240 ms per square).
 */
/// <reference types="node" />
import type { AiProfile } from "@valen/ai";
import { type ArcadeRules, type BoardComplexity, MICRO_RULES_V0_1 } from "@valen/engine";
import { type Competitor, fmtElo, fmtScore, pct, summarize } from "./index.js";
import { roundRobin } from "./round-robin.js";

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
        enemyWeight: 1.4,
      };
      list.push({ id: profile.id, profile });
    }
  }
  // Anticipation: human-speed players that start deciding the next junction while sliding.
  list.push({
    id: "greedy-human-anticipates",
    profile: {
      id: "greedy-human-anticipates",
      label: "greedy, human (240 ms), decides while sliding",
      reactionTicks: 12,
      horizon: 1,
      blunderRate: 0,
      buffersTurns: true,
      enemyWeight: 1.4,
    },
  });
  list.push({
    id: "planner-human-anticipates",
    profile: {
      id: "planner-human-anticipates",
      label: "planner, human (240 ms), decides while sliding",
      reactionTicks: 12,
      horizon: 3,
      blunderRate: 0,
      buffersTurns: true,
      enemyWeight: 1.4,
    },
  });
  return list;
}

function rulesFor(traversalTicks: number): ArcadeRules {
  if (traversalTicks === MICRO_RULES_V0_1.traversalTicks) return MICRO_RULES_V0_1;
  return { ...MICRO_RULES_V0_1, id: "micro-experimental", version: `traversal-${traversalTicks}`, traversalTicks };
}

async function main() {
  const perSide = Number(process.argv[2] ?? 100);
  const complexity = (process.argv[3] ?? "advanced") as BoardComplexity;
  const traversalTicks = Number(process.argv[4] ?? MICRO_RULES_V0_1.traversalTicks);
  const rules = rulesFor(traversalTicks);
  const all = competitors();
  const seeds = Array.from({ length: perSide }, (_, i) => 1000 + i);
  const rr = await roundRobin(all, seeds, complexity, rules, (d, t) => {
    if (d % 10 === 0) process.stderr.write(`  ${d}/${t} pairings\n`);
  });

  const out: string[] = [];
  const everything = rr.all();
  out.push(`# Skill vs speed: ${complexity} boards, ${traversalTicks * rules.tickMs} ms per square`);
  out.push("");
  out.push(
    `${everything.length.toLocaleString()} games: ${perSide} board seeds per pairing, each seed played with sides swapped. ` +
      `Runtime ${rr.seconds.toFixed(0)} s. Ruleset ${rules.id}@${rules.version}. ` +
      "Intervals are 95% bootstrap intervals that resample whole board seeds (a seed's two games are one unit).",
  );
  out.push("");

  out.push("## Overall score against the whole field");
  out.push("");
  out.push("| Competitor | Score [95% CI, joint seed bootstrap] | Score-equivalent Elo vs field |");
  out.push("| --- | ---: | ---: |");
  const standings = rr.standings().sort((x, y) => y.summary.scoreRate - x.summary.scoreRate);
  for (const st of standings) {
    const s = { ...st.summary, ci95: st.fieldCi95 };
    out.push(`| ${st.competitor.profile.label} | ${fmtScore(s)} | ${fmtElo(s)} |`);
  }
  out.push("");

  out.push("## Score vs the field by decision quality (rows) and reaction delay (columns)");
  out.push("");
  out.push(`| | ${SPEEDS.map((s) => s.label).join(" | ")} |`);
  out.push(`| --- | ${SPEEDS.map(() => "---:").join(" | ")} |`);
  for (const b of BRAINS) {
    const cells = SPEEDS.map((sp) => {
      const st = standings.find((x) => x.competitor.id === `${b.id}-${sp.id}`);
      return st ? pct(st.summary.scoreRate) : "";
    });
    out.push(`| ${b.label} | ${cells.join(" | ")} |`);
  }
  out.push("");

  const idx = (id: string) => all.findIndex((c) => c.id === id);
  out.push("## Key head-to-heads (score of the first competitor)");
  out.push("");
  out.push("| First | Second | Score [95% CI] | Score-equivalent Elo | W-D-L | Seeds | Mean square margin |");
  out.push("| --- | --- | ---: | ---: | ---: | ---: | ---: |");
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
    ["planner-human-anticipates", "planner-fast"],
    ["planner-human-anticipates", "greedy-instant"],
    ["greedy-human-anticipates", "greedy-instant"],
    ["planner-human-anticipates", "greedy-human-anticipates"],
    ["planner-human", "greedy-fast"],
    ["planner-fast", "greedy-instant"],
    ["planner-instant", "planner-fast"],
    ["planner-fast", "planner-human"],
  ] as const) {
    const s = summarize(rr.games(idx(x), idx(y)));
    out.push(
      `| ${all[idx(x)]?.profile.label} | ${all[idx(y)]?.profile.label} | ${fmtScore(s)} | ${fmtElo(s)} | ${s.wins}-${s.draws}-${s.losses} | ${s.seeds} | ${s.meanSquareMargin.toFixed(1)} |`,
    );
  }
  out.push("");

  const sAll = summarize(everything);
  out.push("## Other measurements");
  out.push("");
  out.push(
    `- Cyan (southern start) score across all games: ${pct(sAll.cyanScore)} (50% = no side advantage in this sample).`,
  );
  out.push(`- Draws: ${pct(sAll.draws / sAll.games)} of games. Stopped by the harness budget: ${sAll.censored}.`);
  out.push(`- Decided by 58/64 dominance: ${pct(sAll.dominanceWins / sAll.games)} of games.`);
  out.push("");
  console.log(out.join("\n").trimEnd());
}

await main();
