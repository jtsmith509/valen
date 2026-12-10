/// <reference types="node" />
/**
 * Time-weighted control (decision 0024): does a control strength per square, built by passes (and by time held or
 * time nearby) and fading over time, make deep lockdown and quick passes into real choices?
 *
 * Compared under five rulesets, all on the default speed curve (micro-ramp@0.3.0, ten timed plateaus):
 *   plain     micro-ramp@0.3.0 (the last piece to pass a square owns it)
 *   fortify   micro-fortify on the same speed curve (sim only: squares held 2 s take two passes)
 *   pass      micro-control-pass@0.1.0
 *   hold      micro-control-hold@0.1.0
 *   presence  micro-control-presence@0.1.0
 *
 * Players (all at the style players' intermediate skill) against the menu levels and the raider with marking; each
 * strategy is compared with the control player on the same boards (a paired effect). Also lockdown against the
 * raider head to head, and the ladder gaps (Intermediate vs Advanced vs Expert) as a check on skill expression.
 *
 * Run: pnpm sim:control [seeds] [--minutes=2] [--human]
 */
import { type AiProfile, aiProfile, HUMAN_LIMITS, STRATEGY_PROFILES, styleProfile } from "@valen/ai";
import { type ArcadeRules, deriveSeed, getRuleset } from "@valen/engine";
import {
  type Competitor,
  fmtEffect,
  fmtScore,
  fmtWdl,
  type GameRecord,
  pairedEffect,
  pct,
  summarize,
} from "./index.js";
import { playPairings } from "./round-robin.js";

const RAMP = "micro-ramp@0.3.0";

/** Another experimental ruleset on the default speed curve (simulation only: not registered). */
function onRamp(key: string): ArcadeRules {
  const base = getRuleset(key);
  const ramp = getRuleset(RAMP);
  if (!base || !ramp) throw new Error(`unknown ruleset ${key}`);
  return {
    ...base,
    id: `${base.id}+ramp3`,
    name: `${base.name} with ten timed plateaus`,
    traversalTicks: ramp.traversalTicks,
    plateauTraversalTicks: ramp.plateauTraversalTicks as readonly number[],
    timedPlateaus: ramp.timedPlateaus as NonNullable<ArcadeRules["timedPlateaus"]>,
  };
}

const RULES: { name: string; rules: ArcadeRules }[] = [
  { name: "Plain (default)", rules: getRuleset(RAMP) as ArcadeRules },
  { name: "Fortify", rules: onRamp("micro-fortify@0.1.0") },
  { name: "Control: passes", rules: getRuleset("micro-control-pass@0.1.0") as ArcadeRules },
  { name: "Control: passes + time held", rules: getRuleset("micro-control-hold@0.1.0") as ArcadeRules },
  { name: "Control: passes + time nearby", rules: getRuleset("micro-control-presence@0.1.0") as ArcadeRules },
];

const OPPONENTS = ["beginner", "novice", "intermediate", "advanced", "expert", "raider-chase"] as const;
const PLAYERS = [
  "control",
  "lockdown",
  "lockdown-threat",
  "raider",
  "fortress-mark",
  "scaffold",
  "countertrap",
  "flood",
  "compression",
] as const;

const LABEL: Record<string, string> = {
  beginner: "Beginner",
  novice: "Novice",
  intermediate: "Intermediate",
  advanced: "Advanced",
  expert: "Expert",
  "raider-chase": "Raider + marking",
  raider: "Raider (quick passes)",
};

function profileOf(id: string): AiProfile {
  if (id === "raider-chase")
    return { ...styleProfile("raider"), id: "raider-chase", label: "Raider + marking", chaseWeight: 0.6 };
  if (id === "raider") return { ...styleProfile("raider"), label: LABEL.raider as string };
  const strat = STRATEGY_PROFILES.find((p) => p.id === id);
  return strat ?? aiProfile(id);
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((t, x) => t + x, 0) / xs.length : 0);

async function main() {
  const positional = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  const n = Number(positional[0] ?? 100);
  const minutes = Number(process.argv.find((a) => a.startsWith("--minutes="))?.slice(10) ?? 2);
  const human = process.argv.includes("--human");
  const durationTicks = minutes * 3000;
  const seeds = Array.from({ length: n }, (_, i) => deriveSeed(0xc0de, i));
  const comp = (id: string): Competitor => {
    const p = profileOf(id);
    return { id, profile: human ? { ...p, human: HUMAN_LIMITS } : p };
  };
  const pairs: [Competitor, Competitor][] = [];
  for (const p of PLAYERS) for (const o of OPPONENTS) pairs.push([comp(p), comp(o)]);
  for (const p of PLAYERS) if (p !== "control") pairs.push([comp(p), comp("control")]);
  pairs.push([comp("lockdown"), comp("raider")]);
  pairs.push([comp("lockdown-threat"), comp("raider")]);
  pairs.push([comp("advanced"), comp("intermediate")]);
  pairs.push([comp("expert"), comp("advanced")]);
  pairs.push([comp("intermediate"), comp("novice")]);

  const out: string[] = [];
  out.push(`# Time-weighted control: ${minutes} min games${human ? ", human limits on" : ""}`);
  out.push("");
  out.push(
    `Advanced boards, ${n} random boards per pairing, sides swapped. Command: \`pnpm sim:control ${n} --minutes=${minutes}${human ? " --human" : ""}\`.`,
  );
  const summary: string[][] = [];
  for (const { name, rules } of RULES) {
    const started = Date.now();
    const results = await playPairings(pairs, seeds, "advanced", rules, durationTicks);
    const games = (a: string, b: string): GameRecord[] =>
      results[pairs.findIndex(([x, y]) => x.id === a && y.id === b)] ?? [];
    const all = results.flat();
    console.error(`done: ${name} (${((Date.now() - started) / 1000).toFixed(0)} s)`);
    out.push("");
    out.push(`## ${name}: \`${rules.id}@${rules.version}\``);
    out.push("");
    const perMin = (f: (g: GameRecord) => number) => mean(all.map((g) => (f(g) * 3000) / Math.max(1, g.ticks)));
    const captures = perMin((g) => (g.flow?.captures[0] ?? 0) + (g.flow?.captures[1] ?? 0));
    const breaches = perMin((g) => (g.flow?.breaches[0] ?? 0) + (g.flow?.breaches[1] ?? 0));
    const dominance = all.filter((g) => g.reason === "dominance").length / all.length;
    out.push(
      `${all.length.toLocaleString()} games in ${((Date.now() - started) / 1000).toFixed(0)} s. Ended by dominance: ${pct(dominance)}. ` +
        `Squares changing hands per minute (both players): ${captures.toFixed(1)}; passes that only weakened a square: ${breaches.toFixed(1)}.`,
    );
    out.push("");
    out.push("Score of each player (row) against each opponent (column): score [95% interval], wins-draws-losses.");
    out.push("");
    out.push(`| | ${OPPONENTS.map((o) => LABEL[o]).join(" | ")} | Control |`);
    out.push(`| --- | ${OPPONENTS.map(() => "---:").join(" | ")} | ---: |`);
    for (const p of PLAYERS) {
      const cells = OPPONENTS.map((o) => {
        const s = summarize(games(p, o));
        return `${fmtScore(s)}, ${fmtWdl(s)}`;
      });
      const vc = p === "control" ? "–" : fmtScore(summarize(games(p, "control")));
      out.push(`| **${profileOf(p).label}** | ${cells.join(" | ")} | ${vc} |`);
    }
    out.push("");
    out.push(
      "What each player adds over the control player, same boards and opponent: change in score, percentage points " +
        "[95% interval over boards]; own passes per minute (passes over its own squares).",
    );
    out.push("");
    out.push(`| | ${OPPONENTS.map((o) => LABEL[o]).join(" | ")} | All six | Own passes / min |`);
    out.push(`| --- | ${OPPONENTS.map(() => "---:").join(" | ")} | ---: | ---: |`);
    const effects: Record<string, string> = {};
    for (const p of PLAYERS) {
      const own = mean(
        OPPONENTS.flatMap((o) => games(p, o)).map((g) => ((g.flow?.ownPasses[0] ?? 0) * 3000) / Math.max(1, g.ticks)),
      ).toFixed(1);
      if (p === "control") {
        out.push(`| **${profileOf(p).label}** | ${OPPONENTS.map(() => "–").join(" | ")} | – | ${own} |`);
        continue;
      }
      const cells = OPPONENTS.map((o) => fmtEffect(pairedEffect(games("control", o), games(p, o))));
      const pool = (id: string) => OPPONENTS.flatMap((o) => games(id, o));
      const allSix = fmtEffect(pairedEffect(pool("control"), pool(p)));
      effects[p] = allSix;
      out.push(`| **${profileOf(p).label}** | ${cells.join(" | ")} | ${allSix} | ${own} |`);
    }
    out.push("");
    const h2h = (a: string, b: string) => {
      const s = summarize(games(a, b));
      return `${fmtScore(s)} (${fmtWdl(s)})`;
    };
    out.push(
      `Head to head: Lockdown vs Raider ${h2h("lockdown", "raider")}; Lockdown (threatened) vs Raider ${h2h("lockdown-threat", "raider")}. ` +
        `Ladder: Intermediate vs Novice ${h2h("intermediate", "novice")}; Advanced vs Intermediate ${h2h("advanced", "intermediate")}; ` +
        `Expert vs Advanced ${h2h("expert", "advanced")}.`,
    );
    summary.push([
      name,
      pct(dominance),
      captures.toFixed(1),
      breaches.toFixed(1),
      effects.lockdown ?? "",
      effects["lockdown-threat"] ?? "",
      effects.raider ?? "",
      effects["fortress-mark"] ?? "",
      h2h("lockdown", "raider"),
      h2h("advanced", "intermediate"),
    ]);
  }
  out.splice(
    4,
    0,
    "",
    "## Summary",
    "",
    "Effects are percentage points over the control player against all six opponents pooled.",
    "",
    "| Rules | Dominance ends | Captures / min | Weakening passes / min | Lockdown | Lockdown (threatened) | Raider (quick passes) | Fortress (marking) | Lockdown vs Raider | Advanced vs Intermediate |",
    "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
    ...summary.map((r) => `| ${r.join(" | ")} |`),
  );
  console.log(out.join("\n"));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
