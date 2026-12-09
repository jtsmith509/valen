/// <reference types="node" />
/**
 * Attack and defence styles (decision 0013): defender, raider and balanced AI styles, all at the intermediate skill
 * level, against each other and against weaker players, in a full round robin. The question: does pure defence beat
 * weaker players and lose to a balanced one, and do hub boards change that?
 *
 * Run: pnpm sim:styles [seedsPerPairing] [complexity] [--rules=id@ver,id@ver]
 *   --chase adds raiders that also shadow the opposing piece (chase 0.3, 0.6).
 *   --tune adds raider-based players with a small defence term (0.15, 0.3, 0.6).
 *   default rules: micro@0.1.0,micro-slow@0.1.0,micro-enclose@0.1.0
 */
import { aiProfile, STYLE_PROFILES, styleProfile } from "@valen/ai";
import { type BoardComplexity, getRuleset } from "@valen/engine";
import { type Competitor, fmtScore, fmtWdl, summarize } from "./index.js";
import { type RoundRobin, roundRobin } from "./round-robin.js";

const COMPETITORS: Competitor[] = [
  ...STYLE_PROFILES.map((p) => ({ id: p.id, profile: p })),
  { id: "intermediate", profile: aiProfile("intermediate") },
  { id: "novice", profile: aiProfile("novice") },
  { id: "beginner", profile: aiProfile("beginner") },
  {
    id: "greedy",
    profile: {
      id: "greedy",
      label: "Greedy, 240 ms",
      reactionTicks: 12,
      horizon: 1,
      blunderRate: 0,
      buffersTurns: true,
      enemyWeight: 1.4,
    },
  },
];
const LABEL_EXTRA: Record<string, string> = {};
const LABEL: Record<string, string> = {
  defender: "Defender",
  raider: "Raider",
  balanced: "Balanced",
  interceptor: "Interceptor",
  intermediate: "Intermediate (menu AI)",
  novice: "Novice",
  beginner: "Beginner",
  greedy: "Greedy, 240 ms",
};

/** --tune: attack-first players with a little defence, to see whether any defence helps a strong attacker. */
const TUNE: Competitor[] = [0.15, 0.3, 0.6].map((w) => ({
  id: `raider-guard-${w}`,
  profile: { ...styleProfile("raider"), id: `raider-guard-${w}`, label: `Raider + guard ${w}`, defendWeight: w },
}));
/** --chase: raiders that also shadow the opposing piece. */
const CHASE: Competitor[] = [0.3, 0.6].map((w) => ({
  id: `raider-chase-${w}`,
  profile: { ...styleProfile("raider"), id: `raider-chase-${w}`, label: `Raider + chase ${w}`, chaseWeight: w },
}));
for (const t of [...TUNE, ...CHASE]) LABEL_EXTRA[t.id] = t.profile.label;

async function main() {
  if (process.argv.includes("--tune")) COMPETITORS.push(...TUNE);
  if (process.argv.includes("--chase")) COMPETITORS.push(...CHASE);
  const positional = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  const perSeed = Number(positional[0] ?? 40);
  const complexity = (positional[1] ?? "advanced") as BoardComplexity;
  const seeds = Array.from({ length: perSeed }, (_, i) => 7000 + i);
  const keys = (
    process.argv.find((a) => a.startsWith("--rules="))?.slice("--rules=".length) ??
    "micro@0.1.0,micro-slow@0.1.0,micro-enclose@0.1.0"
  ).split(",");
  const out: string[] = [];
  out.push(`# Attack and defence styles: ${complexity} boards`);
  out.push("");
  out.push(
    `${perSeed} board seeds per pairing, sides swapped. Score of the row competitor against the column ` +
      "competitor (win 1, draw ½), 95% bootstrap interval over seeds, then wins-draws-losses. " +
      "Defender, raider and balanced share the intermediate skill level (160 ms decision latency, 3-segment planning, 3% blunders).",
  );
  for (const key of keys) {
    const rules = getRuleset(key);
    if (!rules) throw new Error(`unknown ruleset ${key}`);
    const rr: RoundRobin = await roundRobin(COMPETITORS, seeds, complexity, rules);
    const idx = (id: string) => COMPETITORS.findIndex((c) => c.id === id);
    out.push("");
    out.push(`## ${rules.name} (\`${key}\`), ${rr.all().length.toLocaleString()} games, ${rr.seconds.toFixed(0)} s`);
    out.push("");
    const cols = COMPETITORS.map((c) => c.id);
    out.push(`| | ${cols.map((c) => LABEL[c] ?? LABEL_EXTRA[c]).join(" | ")} |`);
    out.push(`| --- | ${cols.map(() => "---:").join(" | ")} |`);
    const rows = [
      "defender",
      "raider",
      "balanced",
      ...COMPETITORS.filter((c) => c.id.startsWith("raider-guard")).map((c) => c.id),
    ];
    for (const row of rows) {
      const cells = cols.map((col) => {
        if (col === row) return "–";
        const s = summarize(rr.games(idx(row), idx(col)));
        return `${fmtScore(s)}, ${fmtWdl(s)}, margin ${s.meanSquareMargin.toFixed(1)}`;
      });
      out.push(`| **${LABEL[row] ?? LABEL_EXTRA[row]}** | ${cells.join(" | ")} |`);
    }
  }
  console.log(out.join("\n"));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
