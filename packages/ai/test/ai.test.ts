import { type ArcadeState, type Command, createMatch, generateBoard, MICRO_RULES_V0_1, stepMatch } from "@valen/engine";
import { describe, expect, it } from "vitest";
import { AI_PROFILES, ArcadeAi, aiProfile } from "../src/index.js";

function playAiMatch(seed: number, cyan: string, amber: string): ArcadeState {
  const s = createMatch(MICRO_RULES_V0_1, generateBoard(seed));
  const a = new ArcadeAi(0, aiProfile(cyan), seed * 2 + 1);
  const b = new ArcadeAi(1, aiProfile(amber), seed * 2 + 2);
  while (!s.result) stepMatch(s, [a.think(s), b.think(s)] as [Command[], Command[]]);
  return s;
}

describe("Arcade AI", () => {
  it("only produces legal, normalized commands and always finishes a match", () => {
    for (const p of AI_PROFILES) {
      const s = playAiMatch(11, p.id, p.id);
      expect(s.result).not.toBeNull();
      expect(s.stats[0].traversals).toBeGreaterThan(50);
    }
  });

  it("claims a meaningful share of the board", () => {
    const s = playAiMatch(5, "intermediate", "intermediate");
    expect(s.counts[0] + s.counts[1]).toBeGreaterThan(40);
  });

  it("stronger profiles beat beginner most of the time (sides swapped)", () => {
    let wins = 0;
    let games = 0;
    for (let seed = 0; seed < 10; seed++) {
      const x = playAiMatch(seed, "advanced", "beginner");
      const y = playAiMatch(seed, "beginner", "advanced");
      wins += (x.result?.winner === 0 ? 1 : 0) + (y.result?.winner === 1 ? 1 : 0);
      games += 2;
    }
    expect(wins / games).toBeGreaterThan(0.7);
  });

  it("is deterministic for a given seed", () => {
    const a = playAiMatch(3, "expert", "novice");
    const b = playAiMatch(3, "expert", "novice");
    expect(a.owner).toEqual(b.owner);
    expect(a.result).toEqual(b.result);
  });
});
