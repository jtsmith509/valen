/**
 * Regenerates packages/engine/test/fixtures/{rulesets,replays}.json. Run only when a NEW ruleset version or
 * replay format is added: these fixtures pin published behaviour, so a fixture that stops verifying means a
 * published version changed (decision 0009). Never regenerate to make a failing fixture pass.
 *
 * Run: pnpm exec tsx packages/engine/scripts/make-fixtures.ts
 */
import { writeFileSync } from "node:fs";
import {
  type Command,
  createMatch,
  createRng,
  Dir,
  generateBoard,
  MatchRecorder,
  RULESETS,
  stepMatch,
} from "../src/index.js";

const dir = new URL("../test/fixtures/", import.meta.url);
writeFileSync(new URL("rulesets.json", dir), `${JSON.stringify(RULESETS, null, 2)}\n`);

const dirs = [Dir.N, Dir.E, Dir.S, Dir.W];
const replays = Object.entries(RULESETS).map(([key, rules], i) => {
  const board = generateBoard(1000 + i, { complexity: i % 2 ? "expert" : "advanced" });
  const s = createMatch(rules, board);
  const rec = new MatchRecorder(rules, board);
  const rng = createRng(77 + i);
  while (!s.result && s.tick < 3000) {
    const inputs: [Command[], Command[]] = [[], []];
    for (const p of [0, 1] as const) {
      const r = rng.next();
      if (r < 0.04) inputs[p].push({ type: "move", dir: dirs[rng.int(4)] as (typeof dirs)[number] });
      else if (r < 0.045) inputs[p].push({ type: "stop" });
    }
    rec.record(s.tick, inputs);
    stepMatch(s, inputs);
  }
  return { key, replay: rec.finish(s) };
});
writeFileSync(new URL("replays.json", dir), `${JSON.stringify(replays)}\n`);
console.log(`wrote ${replays.length} replays`);
