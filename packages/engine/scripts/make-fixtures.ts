/**
 * Updates packages/engine/test/fixtures/{rulesets,replays}.json. Run when a NEW ruleset version is added: these
 * fixtures pin published behaviour, so a fixture that stops verifying means a published version changed
 * (decision 0009). Existing pinned replays are kept byte for byte; only rulesets without one get a new replay.
 * Never regenerate to make a failing fixture pass.
 *
 * Run: pnpm exec tsx packages/engine/scripts/make-fixtures.ts
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import {
  type Command,
  createMatch,
  createRng,
  Dir,
  generateMatchBoard,
  MatchRecorder,
  type Replay,
  RULESETS,
  stepMatch,
} from "../src/index.js";

const dir = new URL("../test/fixtures/", import.meta.url);
writeFileSync(new URL("rulesets.json", dir), `${JSON.stringify(RULESETS, null, 2)}\n`);

const dirs = [Dir.N, Dir.E, Dir.S, Dir.W];
const replaysFile = new URL("replays.json", dir);
const pinned: { key: string; replay: Replay }[] = existsSync(replaysFile)
  ? JSON.parse(readFileSync(replaysFile, "utf8"))
  : [];
const kept = new Map(pinned.map((p) => [p.key, p]));
const replays = Object.entries(RULESETS).map(([key, rules], i) => {
  const existing = kept.get(key);
  if (existing) return existing;
  const board = generateMatchBoard(rules, 1000 + i, { complexity: i % 2 ? "expert" : "advanced" });
  const panels = rules.panels ?? 1;
  const s = createMatch(rules, board);
  const rec = new MatchRecorder(rules, board);
  const rng = createRng(77 + i);
  while (!s.result && s.tick < 3000) {
    const inputs: [Command[], Command[]] = [[], []];
    for (const p of [0, 1] as const) {
      const r = rng.next();
      // Single-panel commands carry no slot, so the replays pinned before fields existed are reproduced exactly.
      const slot = panels > 1 ? { piece: rng.int(panels) } : {};
      if (r < 0.04) inputs[p].push({ type: "move", dir: dirs[rng.int(4)] as (typeof dirs)[number], ...slot });
      else if (r < 0.045) inputs[p].push({ type: "stop", ...slot });
    }
    rec.record(s.tick, inputs);
    stepMatch(s, inputs);
  }
  return { key, replay: rec.finish(s) };
});
writeFileSync(replaysFile, `${JSON.stringify(replays)}\n`);
console.log(`wrote ${replays.length} replays`);
