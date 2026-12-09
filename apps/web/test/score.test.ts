import { describe, expect, it } from "vitest";
import { createMatch, generateBoard, getRuleset } from "@valen/engine";
import { resultScoreText } from "../src/game/score";

describe("result score line", () => {
  it("shows board shares under count scoring", () => {
    const rules = getRuleset("micro@0.1.0")!;
    const s = createMatch(rules, generateBoard(1, { complexity: "advanced" }));
    expect(resultScoreText(s, { counts: [16, 8] }, "time")).toBe(`${((100 * 16) / s.owner.length).toFixed(1)}% – ${((100 * 8) / s.owner.length).toFixed(1)}%`);
  });

  it("shows held square-seconds under held scoring, never a share over 100%", () => {
    const rules = getRuleset("micro-held@0.1.0")!;
    const s = createMatch(rules, generateBoard(1, { complexity: "advanced" }));
    // 3000 square-ticks at 20 ms = 60 square-seconds
    expect(resultScoreText(s, { counts: [3000, 1500] }, "time")).toBe("60 – 30 square-seconds held");
  });
});
