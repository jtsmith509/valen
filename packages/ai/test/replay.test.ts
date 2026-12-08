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

  describe("matches that end in resignation", () => {
    const playUntilResign = (resignAt: number, who: 0 | 1 | "both") => {
      const board = generateBoard(8);
      const s = createMatch(MICRO_RULES_V0_1, board);
      const rec = new MatchRecorder(MICRO_RULES_V0_1, board);
      const a = new ArcadeAi(0, aiProfile("advanced"), 1);
      const b = new ArcadeAi(1, aiProfile("intermediate"), 2);
      let mid = "";
      while (!s.result) {
        const inputs: [Command[], Command[]] = [a.think(s), b.think(s)];
        if (s.tick === resignAt) {
          if (who !== 1) inputs[0].push({ type: "resign" });
          if (who !== 0) inputs[1].push({ type: "resign" });
        }
        rec.record(s.tick, inputs);
        stepMatch(s, inputs);
        if (s.tick === Math.floor(resignAt / 2)) mid = stateHash(s);
      }
      return { s, replay: rec.finish(s), mid };
    };

    for (const [label, at] of [
      ["at tick zero", 0],
      ["during movement", 431],
      ["one tick before time expires", MICRO_RULES_V0_1.durationTicks! - 1],
    ] as const) {
      it(`reproduces a resignation ${label}`, () => {
        const { s, replay, mid } = playUntilResign(at, 0);
        expect(s.result).toMatchObject({ reason: "resignation", winner: 1, tick: at + 1 });
        expect(verifyReplay(replay)).toBe(true);
        const again = runReplay(JSON.parse(JSON.stringify(replay)));
        expect(again.result).toEqual(s.result);
        if (at > 1) expect(stateHash(runReplay(replay, Math.floor(at / 2)))).toBe(mid);
      });
    }

    it("reproduces a simultaneous resignation as a draw", () => {
      const { s, replay } = playUntilResign(200, "both");
      expect(s.result).toMatchObject({ reason: "resignation", winner: null });
      expect(verifyReplay(replay)).toBe(true);
    });

    it("a replay with the resignation removed no longer verifies", () => {
      const { replay } = playUntilResign(300, 1);
      const inputs = replay.inputs.filter((r) => r.command.type !== "resign");
      expect(verifyReplay({ ...replay, inputs })).toBe(false);
    });
  });
});
