import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  AI_LEVEL_RATINGS,
  applyGame,
  HISTORY_LIMIT,
  isProvisional,
  LADDER_WIN_SHARES,
  newRecord,
  PRACTICE_POOL,
  parseRecord,
  type RatingRecord,
  type Score,
  VALEN_ELO_V1,
} from "../src/index.js";

function play(record: RatingRecord, n: number, opponentRating: number, score: Score, prefix = "g"): RatingRecord {
  let r = record;
  for (let i = 0; i < n; i++) r = applyGame(r, { id: `${prefix}${i}`, opponent: "bot", opponentRating, score }).record;
  return r;
}

describe("rating records", () => {
  it("start at 1200, provisional", () => {
    const r = newRecord(PRACTICE_POOL);
    expect(r.rating).toBe(1200);
    expect(r.system).toBe(VALEN_ELO_V1.id);
    expect(isProvisional(r)).toBe(true);
  });

  it("apply a game once: a repeated id changes nothing", () => {
    const r0 = newRecord(PRACTICE_POOL);
    const a = applyGame(r0, { id: "m1", opponent: "club", opponentRating: 1200, score: 1 });
    expect(a.record.rating).toBe(1220);
    expect(a.entry?.before).toBe(1200);
    const b = applyGame(a.record, { id: "m1", opponent: "club", opponentRating: 1200, score: 1 });
    expect(b.entry).toBeNull();
    expect(b.record).toBe(a.record);
  });

  it("track peak, results and the K step after the provisional period", () => {
    let r = play(newRecord(PRACTICE_POOL), 30, 1200, 0.5);
    expect(r.games).toBe(30);
    expect(r.draws).toBe(30);
    expect(isProvisional(r)).toBe(false);
    r = applyGame(r, { id: "x", opponent: "club", opponentRating: 1200, score: 1 }).record;
    expect(r.history.at(-1)?.k).toBe(20);
    expect(r.peak).toBe(r.rating);
    r = applyGame(r, { id: "y", opponent: "club", opponentRating: 1200, score: 0 }).record;
    expect(r.peak).toBeGreaterThan(r.rating);
  });

  it("cap the history", () => {
    const r = play(newRecord(PRACTICE_POOL), HISTORY_LIMIT + 5, 1200, 0.5);
    expect(r.history).toHaveLength(HISTORY_LIMIT);
    expect(r.games).toBe(HISTORY_LIMIT + 5);
  });

  it("award a practice title once established and strong enough", () => {
    // Beat Expert until established: the rating climbs past 1700 before game 30, so the title comes at game 30.
    let r = newRecord(PRACTICE_POOL);
    let awardedAt = 0;
    for (let i = 0; i < 40; i++) {
      const res = applyGame(r, { id: `e${i}`, opponent: "expert", opponentRating: 1800, score: 1 });
      if (res.awards.length > 0 && awardedAt === 0) awardedAt = res.record.games;
      r = res.record;
    }
    expect(awardedAt).toBe(30);
    expect(r.titles.length).toBeGreaterThan(0);
  });

  it("converge on an opponent's rating when results match it", () => {
    // Scoring 50% against a fixed 1450 drifts the rating to about 1450.
    let r = newRecord(PRACTICE_POOL);
    for (let i = 0; i < 400; i++)
      r = applyGame(r, { id: `c${i}`, opponent: "i", opponentRating: 1450, score: i % 2 ? 1 : 0 }).record;
    expect(Math.abs(r.rating - 1450)).toBeLessThan(25);
  });

  it("stay finite under any sequence of results", () => {
    fc.assert(
      fc.property(
        fc.array(fc.tuple(fc.constantFrom(...Object.values(AI_LEVEL_RATINGS)), fc.constantFrom<Score>(0, 0.5, 1)), {
          maxLength: 80,
        }),
        (games) => {
          let r = newRecord(PRACTICE_POOL);
          games.forEach(([opp, s], i) => {
            r = applyGame(r, { id: String(i), opponent: "bot", opponentRating: opp, score: s }).record;
          });
          expect(Number.isFinite(r.rating)).toBe(true);
          expect(r.peak).toBeGreaterThanOrEqual(r.rating);
          expect(r.wins + r.draws + r.losses).toBe(r.games);
        },
      ),
    );
  });

  it("parse stored records and refuse broken ones", () => {
    const r = play(newRecord(PRACTICE_POOL), 3, 1000, 1);
    expect(parseRecord(JSON.parse(JSON.stringify(r)), PRACTICE_POOL)).toEqual(r);
    expect(parseRecord(null, PRACTICE_POOL)).toBeNull();
    expect(parseRecord({ ...r, pool: "other" }, PRACTICE_POOL)).toBeNull();
    expect(parseRecord({ ...r, system: "nope" }, PRACTICE_POOL)).toBeNull();
    expect(parseRecord({ ...r, rating: "x" }, PRACTICE_POOL)).toBeNull();
  });
});

describe("AI level ratings", () => {
  it("rise level by level", () => {
    const order = ["beginner", "novice", "improver", "club", "intermediate", "advanced", "expert"];
    const values = order.map((id) => AI_LEVEL_RATINGS[id]!);
    expect(values).toEqual([...values].sort((a, b) => a - b));
  });

  it("match the measured ladder within rounding", () => {
    for (const { level, below, share } of LADDER_WIN_SHARES) {
      const gap = VALEN_ELO_V1.scale * Math.log10(share / (1 - share));
      const table = AI_LEVEL_RATINGS[level]! - AI_LEVEL_RATINGS[below]!;
      expect(Math.abs(table - gap)).toBeLessThan(35);
    }
  });
});
