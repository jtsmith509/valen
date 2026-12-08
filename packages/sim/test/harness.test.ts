import { AI_PROFILES } from "@valen/ai";
import { describe, expect, it } from "vitest";
import { eloFromScore, playGame, playPairing, summarize } from "../src/index.js";

const novice = { id: "novice", profile: AI_PROFILES[1]! };
const expert = { id: "expert", profile: AI_PROFILES[4]! };

describe("simulation harness", () => {
  it("is reproducible for a seed and side", () => {
    expect(playGame(novice, expert, 7, true)).toEqual(playGame(novice, expert, 7, true));
  });

  it("plays each seed from both sides", () => {
    const games = playPairing(novice, expert, [1, 2]);
    expect(games.map((g) => g.cyan)).toEqual(["a", "b", "a", "b"]);
  });

  it("identical competitors score exactly 50% over swapped sides on symmetric boards", () => {
    const s = summarize(playPairing(expert, { ...expert, id: "expert2" }, [3, 4, 5]));
    expect(s.scoreRate).toBeCloseTo(0.5, 5);
  });

  it("summarizes and converts to Elo", () => {
    const s = summarize(playPairing(expert, novice, [1, 2, 3]));
    expect(s.games).toBe(6);
    expect(s.wins + s.draws + s.losses).toBe(6);
    expect(eloFromScore(0.5)).toBeCloseTo(0, 6);
    expect(eloFromScore(0.76)).toBeGreaterThan(190);
  });
});
