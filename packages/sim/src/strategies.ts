/// <reference types="node" />
/**
 * Advanced strategies (decision 0021): four strategies Josh proposed (scaffolding, counter-trap, cognitive flooding,
 * fortress lock), each built as AI terms on top of a control player with the same skill, against the menu opponents
 * and the strongest known style, under the default rules (speed ramp, random legal boards).
 *
 * Every strategy is compared with the control on the same seeds against the same opponent (a paired effect), so the
 * number that matters is "what the strategy adds", not the raw score.
 *
 * Run: pnpm sim:strategies [seeds] [--part=main|boards|flood|fortress|compression|rules|plateaus|all] [--only=key,…]
 * (--only keeps just the named rulesets in the rules and plateaus parts)
 *   main:     4 conditions: 1 and 2 minute games, with and without the human-limits model (advanced boards).
 *   boards:   1 minute games on each board style (beginner, advanced, expert, hubs), human limits off and on.
 *   compression: controlled compression (play safe when ahead, chaos when behind) and its two halves.
 *   rules:    every strategy under fortify, time-held scoring, neutral enclosure and slower raids, each with the ramp.
 *   plateaus: every strategy under the ten timed plateaus, without and with fortify (the current default).
 *   flood:    attention sensitivity: how strongly must a human slow down per extra trouble spot for flooding to pay?
 *   fortress: stamina asymmetry and long games.
 */
import { type AiProfile, aiProfile, HUMAN_LIMITS, type HumanLimits, STRATEGY_PROFILES, styleProfile } from "@valen/ai";
import { type ArcadeRules, type BoardComplexity, deriveSeed, getRuleset } from "@valen/engine";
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

const RULES_KEY = "micro-ramp@0.2.0";
const OPPONENT_IDS = ["beginner", "novice", "intermediate", "advanced", "expert"] as const;

const strategy = (id: string): AiProfile => STRATEGY_PROFILES.find((p) => p.id === id) as AiProfile;
const withHuman = (p: AiProfile, h: HumanLimits | undefined): AiProfile => (h ? { ...p, human: h } : p);

function opponents(h: HumanLimits | undefined): Competitor[] {
  return [
    ...OPPONENT_IDS.map((id) => ({ id, profile: withHuman(aiProfile(id), h) })),
    {
      id: "raider-chase",
      profile: withHuman(
        { ...styleProfile("raider"), id: "raider-chase", label: "Raider + marking", chaseWeight: 0.6 },
        h,
      ),
    },
  ];
}

const LABEL: Record<string, string> = {
  beginner: "Beginner",
  novice: "Novice",
  intermediate: "Intermediate",
  advanced: "Advanced",
  expert: "Expert",
  "raider-chase": "Raider + marking",
  control: "Control",
};

interface Condition {
  name: string;
  durationTicks: number | null;
  human: HumanLimits | undefined;
  /** Human limits for the strategy players only, when they differ from the opponents'. */
  strategyHuman?: HumanLimits | undefined;
  strategies: string[];
  complexity?: BoardComplexity;
  /** Also report how often leads at half time were held and deficits turned around. */
  situations?: boolean;
  /** Rules to play instead of the default ramp (sim-only combinations, see `rampWith`). */
  rules?: ArcadeRules;
}

/**
 * The default ramp's speed on top of another experimental ruleset. Simulation only: these combinations are not
 * registered, so they cannot be played or replayed in the app.
 */
function rampWith(key: string): ArcadeRules {
  const base = getRuleset(key);
  const ramp = getRuleset(RULES_KEY);
  if (!base || !ramp) throw new Error(`unknown ruleset ${key}`);
  return {
    ...base,
    id: `${base.id}+ramp`,
    name: `${base.name} with the speed ramp`,
    traversalTicks: ramp.traversalTicks,
    plateauTraversalTicks: ramp.plateauTraversalTicks as readonly number[],
  };
}

const fmtTicks = (t: number | null) => (t === null ? "untimed" : `${t / 3000} min`);

async function runCondition(c: Condition, seeds: number[], out: string[]) {
  const rules = c.rules ?? getRuleset(RULES_KEY);
  if (!rules) throw new Error(`unknown ruleset ${RULES_KEY}`);
  const opps = opponents(c.human);
  const sh = "strategyHuman" in c ? c.strategyHuman : c.human;
  const players: Competitor[] = c.strategies.map((id) => ({ id, profile: withHuman(strategy(id), sh) }));
  const control: Competitor = { id: "control", profile: withHuman(strategy("control"), c.human) };
  const pairs: [Competitor, Competitor][] = [];
  for (const p of players) for (const o of opps) pairs.push([p, o]);
  for (const p of players) if (p.id !== "control") pairs.push([p, control]);
  const started = Date.now();
  const complexity = c.complexity ?? "advanced";
  const results = await playPairings(pairs, seeds, complexity, rules, c.durationTicks);
  const games = (pid: string, oid: string): GameRecord[] =>
    results[pairs.findIndex(([a, b]) => a.id === pid && b.id === oid)] ?? [];
  const all = results.flat();

  out.push("");
  out.push(`## ${c.name}`);
  out.push("");
  out.push(
    `\`${rules.id}@${rules.version}\`, ${complexity} boards, ${fmtTicks(c.durationTicks)} games, ${seeds.length} random boards per pairing, ` +
      `sides swapped: ${all.length.toLocaleString()} games in ${((Date.now() - started) / 1000).toFixed(0)} s. ` +
      `Human-limits model: ${c.human ? "on" : "off"}${sh !== c.human ? " (strategy players: different limits, see below)" : ""}.`,
  );
  // Speeds come from the ruleset: the first plateau at standard speed (120 ms per square) and at its top speed.
  const plateaus = all.map((g) => g.plateau ?? 0);
  const steps = rules.plateauTraversalTicks ?? [rules.traversalTicks];
  const roman = (i: number) => ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"][i] ?? String(i + 1);
  const reached = (ticks: number) => {
    const at = steps.findIndex((t) => t <= ticks);
    return at < 0 ? null : { at, share: plateaus.filter((p) => p >= at).length / plateaus.length };
  };
  const std = reached(6);
  const top = reached(Math.min(...steps));
  const ms = (at: number) => (steps[at] ?? 0) * rules.tickMs;
  const speeds =
    std && top && std.at === top.at
      ? `Games that reached full speed (plateau ${roman(std.at)}, ${ms(std.at)} ms per square) before ending: ${pct(std.share)}`
      : [
          std &&
            `Games that reached standard speed (plateau ${roman(std.at)}, ${ms(std.at)} ms per square): ${pct(std.share)}`,
          top && `top speed (plateau ${roman(top.at)}, ${ms(top.at)} ms per square): ${pct(top.share)}`,
        ]
          .filter(Boolean)
          .join("; ");
  out.push(
    `${speeds}. ` + `Ended by dominance: ${pct(all.filter((g) => g.reason === "dominance").length / all.length)}.`,
  );
  if (c.human) {
    const loads = all.flatMap((g) => [g.loadA, g.loadB]).filter((x) => x !== undefined);
    const dec = loads.reduce((t, l) => t + l.decisions, 0);
    const mis = loads.reduce((t, l) => t + l.misclicks, 0);
    const extra = loads.reduce((t, l) => t + l.meanExtraTicks * l.decisions, 0);
    out.push(
      `Across all players: ${(dec / loads.length).toFixed(0)} decisions per player per game, ` +
        `mean extra latency ${((20 * extra) / dec).toFixed(0)} ms, misclicks ${pct(mis / dec)} of decisions.`,
    );
  }
  out.push("");
  out.push("Score of each strategy (row) against each opponent (column): score [95% interval], wins-draws-losses.");
  out.push("");
  const cols = opps.map((o) => o.id);
  out.push(`| | ${cols.map((o) => LABEL[o]).join(" | ")} | Control |`);
  out.push(`| --- | ${cols.map(() => "---:").join(" | ")} | ---: |`);
  for (const p of players) {
    const cells = cols.map((o) => {
      const s = summarize(games(p.id, o));
      return `${fmtScore(s)}, ${fmtWdl(s)}`;
    });
    const vc =
      p.id === "control"
        ? "–"
        : (() => {
            const s = summarize(games(p.id, "control"));
            return `${fmtScore(s)}, ${fmtWdl(s)}`;
          })();
    out.push(`| **${p.profile.label}** | ${cells.join(" | ")} | ${vc} |`);
  }
  if (c.strategies.includes("control")) {
    out.push("");
    out.push(
      "What each strategy adds over the control, on the same boards against the same opponent: paired change in " +
        "score, percentage points [95% interval over boards].",
    );
    out.push("");
    out.push(`| | ${cols.map((o) => LABEL[o]).join(" | ")} | All six |`);
    out.push(`| --- | ${cols.map(() => "---:").join(" | ")} | ---: |`);
    for (const p of players) {
      if (p.id === "control") continue;
      const cells = cols.map((o) => fmtEffect(pairedEffect(games("control", o), games(p.id, o))));
      // Pool the six opponents: each board's mean over all its games, paired by board.
      const pool = (pid: string) => cols.flatMap((o) => games(pid, o));
      cells.push(fmtEffect(pairedEffect(pool("control"), pool(p.id))));
      out.push(`| **${p.profile.label}** | ${cells.join(" | ")} |`);
    }
  }
  if (c.situations) {
    out.push("");
    out.push(
      "Leads and deficits at half time, all six opponents pooled (games that reached half time): score when it led " +
        "by 4+ squares, when within 3, and when it trailed by 4+, with the share of games in each; and the spread " +
        "(standard deviation) of the final square margin.",
    );
    out.push("");
    out.push("| | Led at half: score | Close at half: score | Trailed at half: score | Final margin spread |");
    out.push("| --- | ---: | ---: | ---: | ---: |");
    for (const p of players) {
      const gs = cols.flatMap((o) => games(p.id, o)).filter((g) => g.reachedHalf && !g.censored);
      const cell = (f: (g: GameRecord) => boolean) => {
        const sub = gs.filter(f);
        if (sub.length === 0) return "–";
        return `${pct(sub.reduce((t, g) => t + g.scoreA, 0) / sub.length)} (${pct(sub.length / gs.length)} of games)`;
      };
      const margins = gs.map((g) => g.squaresA - g.squaresB);
      const mean = margins.reduce((t, x) => t + x, 0) / margins.length;
      const sd = Math.sqrt(margins.reduce((t, x) => t + (x - mean) ** 2, 0) / margins.length);
      out.push(
        `| **${p.profile.label}** | ${cell((g) => g.halfA - g.halfB >= 4)} | ${cell((g) => Math.abs(g.halfA - g.halfB) < 4)} | ` +
          `${cell((g) => g.halfB - g.halfA >= 4)} | ${sd.toFixed(1)} squares |`,
      );
    }
  }
  if (c.human) {
    out.push("");
    out.push(
      "Load under the human-limits model, averaged over the six opponents: extra latency per decision (ms) and " +
        "misclicks per game, for the strategy player and for its opponents.",
    );
    out.push("");
    out.push("| | Own extra latency | Own misclicks | Opponents' extra latency | Opponents' misclicks |");
    out.push("| --- | ---: | ---: | ---: | ---: |");
    for (const p of players) {
      const gs = cols.flatMap((o) => games(p.id, o));
      const avg = (f: (g: GameRecord) => number) => gs.reduce((t, g) => t + f(g), 0) / gs.length;
      out.push(
        `| **${p.profile.label}** | ${(20 * avg((g) => g.loadA?.meanExtraTicks ?? 0)).toFixed(0)} | ` +
          `${avg((g) => g.loadA?.misclicks ?? 0).toFixed(1)} | ${(20 * avg((g) => g.loadB?.meanExtraTicks ?? 0)).toFixed(0)} | ` +
          `${avg((g) => g.loadB?.misclicks ?? 0).toFixed(1)} |`,
      );
    }
  }
  console.error(`done: ${c.name}`);
}

async function main() {
  const positional = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  const n = Number(positional[0] ?? 100);
  const part = process.argv.find((a) => a.startsWith("--part="))?.slice("--part=".length) ?? "main";
  const only = process.argv
    .find((a) => a.startsWith("--only="))
    ?.slice("--only=".length)
    .split(",");
  const keep = (keys: string[]) => (only ? keys.filter((k) => only.includes(k)) : keys);
  // Random legal boards, as the game deals them: fixed here so the run is reproducible.
  const seeds = Array.from({ length: n }, (_, i) => deriveSeed(0x57a7, i));
  const ALL = ["control", "scaffold", "countertrap", "flood", "fortress", "fortress-mark"];
  const out: string[] = [];
  out.push(`# Advanced strategies: ${part}`);
  out.push("");
  out.push(
    "Strategies and control share the intermediate skill level of the style players (160 ms decision latency, " +
      "3-segment planning, 3% blunders). Opponents are the menu levels plus the raider with marking (the strongest " +
      `style found so far). Command: \`pnpm sim:strategies ${n} --part=${part}\`.`,
  );
  if (part === "main" || part === "all") {
    for (const human of [undefined, HUMAN_LIMITS])
      for (const durationTicks of [3000, 6000])
        await runCondition(
          {
            name: `${fmtTicks(durationTicks)} games, human limits ${human ? "on" : "off"}`,
            durationTicks,
            human,
            strategies: ALL,
          },
          seeds,
          out,
        );
  }
  if (part === "boards" || part === "all") {
    for (const complexity of ["beginner", "advanced", "expert", "hubs"] as BoardComplexity[])
      for (const human of [undefined, HUMAN_LIMITS])
        await runCondition(
          {
            name: `${complexity} boards, 1 min games, human limits ${human ? "on" : "off"}`,
            durationTicks: 3000,
            human,
            strategies: ALL,
            complexity,
          },
          seeds,
          out,
        );
  }
  if (part === "compression" || part === "all") {
    for (const human of [undefined, HUMAN_LIMITS])
      for (const durationTicks of [3000, 6000])
        await runCondition(
          {
            name: `Controlled compression: ${fmtTicks(durationTicks)} games, human limits ${human ? "on" : "off"}`,
            durationTicks,
            human,
            strategies: ["control", "compression", "compress-ahead", "chaos-behind"],
            situations: true,
          },
          seeds,
          out,
        );
  }
  if (part === "rules" || part === "all") {
    const strategies = [...ALL, "compression"];
    for (const key of keep(["micro-fortify@0.1.0", "micro-held@0.1.0", "micro-enclose@0.1.0", "micro-slowraid@0.1.0"]))
      for (const human of [undefined, HUMAN_LIMITS])
        await runCondition(
          {
            name: `${key} with the speed ramp: 2 min games, human limits ${human ? "on" : "off"}`,
            durationTicks: 6000,
            human,
            strategies,
            rules: rampWith(key),
            situations: true,
          },
          seeds,
          out,
        );
  }
  if (part === "plateaus" || part === "all") {
    // Decision 0022/0021: the ten timed plateaus, without and with fortify (the web default since decision 0021).
    const strategies = [...ALL, "compression"];
    for (const key of keep(["micro-ramp@0.3.0", "micro-ramp-fortify@0.1.0"]))
      for (const [durationTicks, human] of [
        [3000, undefined],
        [3000, HUMAN_LIMITS],
        [6000, undefined],
      ] as const)
        await runCondition(
          {
            name: `${key}: ${fmtTicks(durationTicks)} games, human limits ${human ? "on" : "off"}`,
            durationTicks,
            human,
            strategies,
            rules: getRuleset(key),
            situations: true,
          },
          seeds,
          out,
        );
  }
  if (part === "flood" || part === "all") {
    for (const attentionTicks of [0, 2, 5, 10])
      await runCondition(
        {
          name: `Flooding sensitivity: attention ${attentionTicks} ticks (${attentionTicks * 20} ms) per extra trouble spot, 2 min`,
          durationTicks: 6000,
          human: { ...HUMAN_LIMITS, attentionTicks },
          strategies: ["control", "flood"],
        },
        seeds,
        out,
      );
  }
  if (part === "fortress" || part === "all") {
    const tired: HumanLimits = { ...HUMAN_LIMITS, fatigueTicksPer100: 2 };
    const tireless: HumanLimits = { ...HUMAN_LIMITS, fatigueTicksPer100: 0 };
    for (const durationTicks of [6000, 15000])
      await runCondition(
        {
          name: `Stamina: opponents tire 4× faster than the default model (40 ms per 100 decisions), strategy players never tire, ${fmtTicks(durationTicks)}`,
          durationTicks,
          human: tired,
          strategyHuman: tireless,
          strategies: ["control", "fortress", "fortress-mark"],
        },
        seeds,
        out,
      );
  }
  console.log(out.join("\n"));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
