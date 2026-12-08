import {
  type Command,
  createMatch,
  generateBoard,
  MatchRecorder,
  MICRO_RULES_V0_1,
  runReplay,
  stateHash,
  stepMatch,
  verifyReplay,
} from "@valen/engine";
import { describe, expect, it } from "vitest";
import { ArcadeAi, aiProfile } from "../src/index.js";

describe("deterministic replay (spec 33)", () => {
  it("re-simulating recorded inputs reproduces the final state exactly", () => {
    for (const seed of [1, 2, 3]) {
      const board = generateBoard(seed);
      const s = createMatch(MICRO_RULES_V0_1, board);
      const rec = new MatchRecorder(MICRO_RULES_V0_1, board);
      const a = new ArcadeAi(0, aiProfile("advanced"), seed);
      const b = new ArcadeAi(1, aiProfile("novice"), seed + 7);
      while (!s.result) {
        const inputs: [Command[], Command[]] = [a.think(s), b.think(s)];
        rec.record(s.tick, inputs);
        stepMatch(s, inputs);
      }
      const replay = rec.finish(s);
      expect(verifyReplay(replay)).toBe(true);
      const again = runReplay(JSON.parse(JSON.stringify(replay)));
      expect(stateHash(again)).toBe(stateHash(s));
      expect(again.result).toEqual(s.result);
    }
  });

  it("supports jumping to an intermediate tick", () => {
    const board = generateBoard(4);
    const s = createMatch(MICRO_RULES_V0_1, board);
    const rec = new MatchRecorder(MICRO_RULES_V0_1, board);
    const a = new ArcadeAi(0, aiProfile("expert"), 1);
    let midHash = "";
    while (!s.result) {
      const inputs: [Command[], Command[]] = [a.think(s), []];
      rec.record(s.tick, inputs);
      stepMatch(s, inputs);
      if (s.tick === 300) midHash = stateHash(s);
    }
    expect(stateHash(runReplay(rec.finish(s), 300))).toBe(midHash);
  });

  it("detects a tampered replay", () => {
    const board = generateBoard(5);
    const s = createMatch(MICRO_RULES_V0_1, board);
    const rec = new MatchRecorder(MICRO_RULES_V0_1, board);
    const a = new ArcadeAi(0, aiProfile("intermediate"), 1);
    while (!s.result) {
      const inputs: [Command[], Command[]] = [a.think(s), []];
      rec.record(s.tick, inputs);
      stepMatch(s, inputs);
    }
    const replay = rec.finish(s);
    expect(verifyReplay({ ...replay, inputs: replay.inputs.slice(0, -3) })).toBe(false);
  });
});
