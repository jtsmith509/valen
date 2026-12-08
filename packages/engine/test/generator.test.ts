import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  type BoardComplexity,
  complexityLimits,
  createMatch,
  createRng,
  directionBetween,
  distancesFrom,
  exits,
  generateBoard,
  MICRO_RULES_V0_1,
  opposite,
  slidePath,
  step,
  stepMatch,
  validateBoard,
} from "../src/index.js";

const complexities: BoardComplexity[] = ["beginner", "advanced", "expert"];

describe("seeded RNG", () => {
  it("is reproducible", () => {
    const a = createRng(42);
    const b = createRng(42);
    for (let i = 0; i < 100; i++) expect(a.next()).toBe(b.next());
  });
});

describe("board generator", () => {
  it("is reproducible from a numeric seed", () => {
    for (const c of complexities) {
      expect(generateBoard(1234, { complexity: c })).toEqual(generateBoard(1234, { complexity: c }));
    }
  });

  it("produces different boards for different seeds", () => {
    expect(generateBoard(1).masks).not.toEqual(generateBoard(2).masks);
  });

  it("always produces valid, connected, reciprocal, symmetric boards (property)", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 2 ** 31 - 1 }), fc.constantFrom(...complexities), (seed, c) => {
        const b = generateBoard(seed, { complexity: c });
        const v = validateBoard(b, complexityLimits(c));
        expect(v.problems).toEqual([]);
        expect(distancesFrom(b, b.starts[0]).every((d) => d >= 0)).toBe(true);
        expect(b.masks.every((m) => m !== 0)).toBe(true);
      }),
      { numRuns: 300 },
    );
  });

  it("records provenance for replay compatibility", () => {
    const b = generateBoard(77, { complexity: "expert" });
    expect(b.seed).toBe(77);
    expect(b.generatorVersion).toMatch(/@/);
    expect(b.complexity).toBe("expert");
  });

  it("makes expert boards denser in junctions than beginner boards on average", () => {
    const avg = (c: BoardComplexity) => {
      let total = 0;
      for (let s = 0; s < 100; s++)
        total += validateBoard(generateBoard(s, { complexity: c }), complexityLimits(c)).stats.junctions;
      return total / 100;
    };
    expect(avg("expert")).toBeGreaterThan(avg("beginner") + 5);
  });

  it("generates a valid board for every seed in a sweep, including the edges of the uint32 seed domain", () => {
    // CI-sized sweep; an offline sweep of seeds 0..19999 x 3 complexities (60,000 boards) also passed.
    const seeds = [...Array(600).keys(), 4294967295, 2147483648, 2147483647, 123456789];
    for (const complexity of complexities)
      for (const seed of seeds) {
        const b = generateBoard(seed, { complexity });
        if (!validateBoard(b, complexityLimits(complexity)).ok) throw new Error(`invalid board ${complexity}/${seed}`);
      }
  });

  it("supports other even panel sizes", () => {
    const b = generateBoard(5, { width: 6, height: 6 });
    expect(b.masks).toHaveLength(36);
    expect(validateBoard(b, complexityLimits("advanced")).ok).toBe(true);
  });

  it("slide paths follow real connections and stop exactly where an unhindered piece stops", () => {
    for (const seed of [9, 21, 77]) {
      for (const complexity of complexities) {
        const b = generateBoard(seed, { complexity });
        for (let c = 0; c < 64; c++) {
          for (const d of exits(b, c)) {
            const path = slidePath(b, c, d);
            let prev = c;
            for (const cell of path) {
              const dir = directionBetween(b, prev, cell);
              if (dir === null || step(b, prev, dir) !== cell || step(b, cell, opposite(dir)) !== prev)
                throw new Error(`slide ${c}/${d} uses a missing or one-way connection ${prev}->${cell}`);
              prev = cell;
            }
            // Compare against the engine: a lone piece (opponent parked off the path) sent once, no other input.
            const other = [...Array(64).keys()].find((x) => x !== c && !path.includes(x))!;
            const s = createMatch(MICRO_RULES_V0_1, { ...b, starts: [c, other] });
            stepMatch(s, [[{ type: "move", dir: d }], []]);
            for (let t = 0; t < 64 * 4 * MICRO_RULES_V0_1.traversalTicks && s.pieces[0]!.heading !== null; t++)
              stepMatch(s, [[], []]);
            if (s.pieces[0]!.cell !== path[path.length - 1])
              throw new Error(`slide ${c}/${d}: path ends at ${path.at(-1)}, engine stopped at ${s.pieces[0]!.cell}`);
          }
        }
      }
    }
  });
});
