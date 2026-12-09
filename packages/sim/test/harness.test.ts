import { aiProfile } from "@valen/ai";
import { exits, generateBoard, MICRO_RULES_V0_1 } from "@valen/engine";
import { describe, expect, it } from "vitest";
import {
  clusterBootstrap,
  fmtEffect,
  type GameRecord,
  missedDecisions,
  pairedEffect,
  playGame,
  playPairing,
  scoreEquivalentElo,
  summarize,
} from "../src/index.js";
import { fieldStandings, jointFieldReplicates } from "../src/round-robin.js";

const novice = { id: "novice", profile: aiProfile("novice") };
const expert = { id: "expert", profile: aiProfile("expert") };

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
    expect(g).toMatchObject({ reason: "budget", censored: true, ticks: 3000 });
    const decided = playGame(novice, expert, 2, true);
    const sum = summarize([g, decided]);
    // Unfinished games are reported apart: not a draw, not half a point.
    expect(sum).toMatchObject({ games: 2, decided: 1, censored: 1, draws: decided.scoreA === 0.5 ? 1 : 0 });
    expect(sum.scoreRate).toBe(decided.scoreA);
  });

  it("does not count collision stops as missed decisions", () => {
    const board = generateBoard(1, { complexity: "advanced" });
    const junction = board.masks.findIndex((_, c) => exits(board, c).length >= 3);
    const plain = board.masks.findIndex((_, c) => exits(board, c).length < 3);
    const stop = { type: "stopped", piece: 0, cell: junction } as const;
    expect(missedDecisions(board, [stop])).toEqual([0]);
    expect(missedDecisions(board, [{ type: "blocked", piece: 0, cell: junction, target: 0 }, stop])).toEqual([]);
    // A collision of the other piece does not excuse this one, and non-junction stops never count.
    expect(missedDecisions(board, [{ type: "blocked", piece: 1, cell: junction, target: 0 }, stop])).toEqual([0]);
    expect(missedDecisions(board, [{ type: "stopped", piece: 1, cell: plain }])).toEqual([]);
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

  it("the joint field bootstrap keeps cross-pairing correlation (three entrants)", () => {
    const intermediate = { id: "intermediate", profile: aiProfile("intermediate") };
    const comps = [expert, intermediate, novice];
    const seeds = [1, 2, 3, 4, 5];
    const table = new Map<string, GameRecord[]>();
    for (let i = 0; i < 3; i++)
      for (let j = i + 1; j < 3; j++) table.set(`${i}:${j}`, playPairing(comps[i]!, comps[j]!, seeds));
    const lookup = (i: number, j: number) =>
      i < j ? table.get(`${i}:${j}`)! : table.get(`${j}:${i}`)!.map((g) => ({ ...g, scoreA: 1 - g.scoreA }));
    // Every competitor plays 4 games per seed and each game shares one point, so in any replicate that applies
    // the same seed draw to everyone the three field scores sum to exactly 6 / 4 = 1.5.
    for (const rep of jointFieldReplicates(comps, seeds, lookup, 200))
      expect(rep.reduce((t, x) => t + x, 0)).toBeCloseTo(1.5, 10);
  });

  it("paired effects compare the same seeds under two conditions", () => {
    const g = (seed: number, scoreA: number) => ({
      ...playGame(novice, expert, 1, true),
      seed,
      scoreA,
      censored: false,
    });
    const before = [g(1, 0), g(1, 0), g(2, 0), g(2, 1), g(3, 1), g(3, 1)];
    const after = [g(1, 1), g(1, 1), g(2, 1), g(2, 1), g(3, 1), g(3, 1)];
    const e = pairedEffect(before, after, 500);
    expect(e.seeds).toBe(3);
    expect(e.diff).toBeCloseTo((1 + 0.5 + 0) / 3, 10);
    expect(e.ci95[0]).toBeLessThanOrEqual(e.diff);
    expect(e.ci95[1]).toBeGreaterThanOrEqual(e.diff);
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

describe("round robin failures (review addendum regression)", () => {
  it("rejects with the failing job's key and the worker's error", async () => {
    const { roundRobin } = await import("../src/round-robin.js");
    const broken = { ...MICRO_RULES_V0_1, traversalTicks: 0 }; // createMatch rejects this inside the worker
    await expect(roundRobin([novice, expert], [1], "beginner", broken)).rejects.toThrow(
      /job 0:1 failed: .*traversalTicks/s,
    );
  }, 30_000);
});

describe("reporting edge cases (review 3, M4 and L3)", () => {
  it("reports an empty paired comparison as unavailable, not as [0, 0]", () => {
    const e = pairedEffect([], []);
    expect(e.seeds).toBe(0);
    expect(fmtEffect(e)).toMatch(/n\/a/);
  });

  it("marks games that ended before half time", () => {
    const short = playGame(novice, expert, 3, true, {
      complexity: "beginner",
      rules: { ...MICRO_RULES_V0_1, durationTicks: 4000 },
    });
    expect(short.reachedHalf).toBe(short.ticks > 2000);
  });
});
