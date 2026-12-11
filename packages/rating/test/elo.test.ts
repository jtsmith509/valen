import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  CHESS_ELO,
  expectedScore,
  kFactor,
  performanceRating,
  ratingDelta,
  type Score,
  VALEN_ELO_V1,
} from "../src/index.js";

const rating = fc.integer({ min: 100, max: 3000 });
const score = fc.constantFrom<Score>(0, 0.5, 1);

describe("expectedScore", () => {
  it("is one half between equals and uses the spec formula shape", () => {
    expect(expectedScore(1500, 1500)).toBe(0.5);
    // A gap of one scale is 10:1 odds.
    expect(expectedScore(1400, 1200)).toBeCloseTo(10 / 11, 10);
    expect(expectedScore(1600, 1200, CHESS_ELO)).toBeCloseTo(10 / 11, 10);
  });

  it("is symmetric: both sides' expectations add to one", () => {
    fc.assert(
      fc.property(rating, rating, (a, b) => {
        expect(expectedScore(a, b) + expectedScore(b, a)).toBeCloseTo(1, 12);
      }),
    );
  });

  it("expects the favourite to win more strongly than chess Elo does", () => {
    fc.assert(
      fc.property(rating, fc.integer({ min: 1, max: 1500 }), (low, gap) => {
        expect(expectedScore(low + gap, low)).toBeGreaterThan(expectedScore(low + gap, low, CHESS_ELO));
      }),
    );
  });
});

describe("upsets swing harder than chess Elo (Josh's rule)", () => {
  it("costs the favourite more for losing to a lower-rated player", () => {
    fc.assert(
      fc.property(rating, fc.integer({ min: 1, max: 1500 }), (low, gap) => {
        const k = 20;
        const valen = ratingDelta(low + gap, low, 0, k);
        const chess = ratingDelta(low + gap, low, 0, k, CHESS_ELO);
        expect(valen).toBeLessThan(chess);
      }),
    );
  });

  it("gains the underdog more for beating a higher-rated player", () => {
    fc.assert(
      fc.property(rating, fc.integer({ min: 1, max: 1500 }), (low, gap) => {
        const k = 20;
        expect(ratingDelta(low, low + gap, 1, k)).toBeGreaterThan(ratingDelta(low, low + gap, 1, k, CHESS_ELO));
      }),
    );
  });

  it("gives the favourite less for the expected win", () => {
    const k = 20;
    expect(ratingDelta(1400, 1200, 1, k)).toBeLessThan(ratingDelta(1400, 1200, 1, k, CHESS_ELO));
  });

  it("matches chess Elo exactly between equal ratings", () => {
    for (const s of [0, 0.5, 1] as const)
      expect(ratingDelta(1200, 1200, s, 40)).toBe(ratingDelta(1200, 1200, s, 40, CHESS_ELO));
  });

  it("worked example: 1400 vs 1200, K 20", () => {
    // Chess: favourite expects 0.76; Valen: 0.91.
    expect(ratingDelta(1400, 1200, 0, 20)).toBeCloseTo(-18.18, 2);
    expect(ratingDelta(1400, 1200, 0, 20, CHESS_ELO)).toBeCloseTo(-15.2, 1);
    expect(ratingDelta(1200, 1400, 1, 20)).toBeCloseTo(18.18, 2);
    expect(ratingDelta(1400, 1200, 1, 20)).toBeCloseTo(1.82, 2);
  });
});

describe("ratingDelta", () => {
  it("is zero-sum between two players with the same K", () => {
    fc.assert(
      fc.property(rating, rating, score, (a, b, s) => {
        const back = (1 - s) as Score;
        expect(ratingDelta(a, b, s, 20) + ratingDelta(b, a, back, 20)).toBeCloseTo(0, 9);
      }),
    );
  });

  it("never exceeds K in size and always moves the right way", () => {
    fc.assert(
      fc.property(rating, rating, fc.integer({ min: 1, max: 60 }), (a, b, k) => {
        const win = ratingDelta(a, b, 1, k);
        const loss = ratingDelta(a, b, 0, k);
        expect(win).toBeGreaterThan(0);
        expect(win).toBeLessThanOrEqual(k);
        expect(loss).toBeLessThan(0);
        expect(loss).toBeGreaterThanOrEqual(-k);
      }),
    );
  });

  it("has zero expected change when results follow the curve (no built-in drift)", () => {
    fc.assert(
      fc.property(rating, rating, (a, b) => {
        const p = expectedScore(a, b);
        const mean = p * ratingDelta(a, b, 1, 20) + (1 - p) * ratingDelta(a, b, 0, 20);
        expect(mean).toBeCloseTo(0, 9);
      }),
    );
  });
});

describe("kFactor", () => {
  it("follows the spec policy: 40 provisional, 20 established, 10 elite", () => {
    expect(kFactor(0, 1200)).toBe(40);
    expect(kFactor(29, 2600)).toBe(40);
    expect(kFactor(30, 1200)).toBe(20);
    expect(kFactor(30, VALEN_ELO_V1.eliteRating)).toBe(10);
  });
});

describe("performanceRating", () => {
  it("is the opponent's rating for an even score", () => {
    expect(
      performanceRating([
        { opponent: 1500, score: 1 },
        { opponent: 1500, score: 0 },
      ]),
    ).toBeCloseTo(1500, 3);
  });

  it("satisfies expected total = actual total", () => {
    const games = [
      { opponent: 1400, score: 1 as const },
      { opponent: 1600, score: 0.5 as const },
      { opponent: 1800, score: 0 as const },
      { opponent: 1500, score: 1 as const },
    ];
    const perf = performanceRating(games)!;
    const total = games.reduce((t, g) => t + expectedScore(perf, g.opponent), 0);
    expect(total).toBeCloseTo(2.5, 6);
  });

  it("stays finite and bounded for perfect and zero scores", () => {
    const perfect = performanceRating([
      { opponent: 1000, score: 1 },
      { opponent: 1100, score: 1 },
    ])!;
    const zero = performanceRating([
      { opponent: 1000, score: 0 },
      { opponent: 1100, score: 0 },
    ])!;
    expect(perfect).toBeGreaterThan(1100);
    expect(perfect).toBeLessThanOrEqual(1100 + 2 * VALEN_ELO_V1.scale);
    expect(zero).toBeLessThan(1000);
    expect(zero).toBeGreaterThanOrEqual(1000 - 2 * VALEN_ELO_V1.scale);
    expect(performanceRating([])).toBeNull();
  });

  it("does not let perfect scores against weak players look elite", () => {
    const games = Array.from({ length: 9 }, () => ({ opponent: 1000, score: 1 as const }));
    expect(performanceRating(games)!).toBeLessThan(1500);
  });
});
