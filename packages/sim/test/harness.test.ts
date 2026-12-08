import { AI_PROFILES } from "@valen/ai";
import { MICRO_RULES_V0_1 } from "@valen/engine";
import { describe, expect, it } from "vitest";
import { clusterBootstrap, playGame, playPairing, scoreEquivalentElo, summarize } from "../src/index.js";
import { fieldStandings } from "../src/round-robin.js";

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

  it("AI randomness follows the competitor: the side-swapped game is a different physical game", () => {
    // Identical profiles: with seeds tied to sides the swap would replay the same game with labels
    // reversed (50% by construction). Tied to competitors, the swap is the mirror game instead, so the
    // same competitor wins both: sides cancel only because the engine and AI are mirror-symmetric,
    // which the engine and AI mirror tests establish.
    const twin = { ...expert, id: "expert2" };
    for (const seed of [3, 4, 5]) {
      const [x, y] = playPairing(expert, twin, [seed]);
      expect(x!.scoreA).toBe(y!.scoreA);
      expect(x!.squaresA).toBe(y!.squaresA);
    }
  });

  it("stops unfinished games at the harness budget and reports them as censored", () => {
    const rules = { ...MICRO_RULES_V0_1, version: "untimed-test", durationTicks: null, dominanceCells: 64 };
    const g = playGame(novice, expert, 1, true, { rules, maxTicks: 3000 });
    expect(g).toMatchObject({ reason: "budget", censored: true, ticks: 3000, scoreA: 0.5 });
    expect(summarize([g]).censored).toBe(1);
  });

  it("summarizes by seed clusters and reports seeds alongside games", () => {
    const s = summarize(playPairing(expert, novice, [1, 2, 3]));
    expect(s.games).toBe(6);
    expect(s.seeds).toBe(3);
    expect(s.wins + s.draws + s.losses).toBe(6);
    expect(s.ci95[0]).toBeLessThanOrEqual(s.scoreRate);
    expect(s.ci95[1]).toBeGreaterThanOrEqual(s.scoreRate);
  });

  it("bootstrap intervals widen with correlated seeds and never collapse to a point on sweeps", () => {
    // 100 seeds where both games of a seed agree: effectively 100 observations, not 200.
    const clustered = Array.from({ length: 100 }, (_, i) => [i % 2 === 0 ? 2 : 0, 2] as [number, number]);
    const [lo, hi] = clusterBootstrap(clustered);
    expect(hi - lo).toBeGreaterThan(0.15);
    const sweep = clusterBootstrap(Array.from({ length: 200 }, () => [0, 2] as [number, number]));
    expect(sweep[0]).toBe(0);
    expect(sweep[1]).toBeCloseTo(1 - 0.05 ** (1 / 200), 10); // ~1.5%, the seed-level rule of three
  });

  it("field standings use a joint seed bootstrap", () => {
    const comps = [expert, novice];
    const games = playPairing(expert, novice, [1, 2, 3, 4]);
    const lookup = (i: number, j: number) =>
      i === 0 && j === 1 ? games : games.map((g) => ({ ...g, scoreA: 1 - g.scoreA }));
    const [a, b] = fieldStandings(comps, [1, 2, 3, 4], lookup, 500);
    expect(a!.summary.scoreRate + b!.summary.scoreRate).toBeCloseTo(1, 10);
    expect(a!.fieldCi95[0]).toBeLessThanOrEqual(a!.summary.scoreRate);
  });

  it("converts scores to a score-equivalent Elo difference, clamped at the extremes", () => {
    expect(scoreEquivalentElo(0.5)).toBeCloseTo(0, 6);
    expect(scoreEquivalentElo(0.76)).toBeGreaterThan(190);
    expect(scoreEquivalentElo(1)).toBeCloseTo(scoreEquivalentElo(0.995), 6);
  });
});
