import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  type BoardComplexity,
  complexityLimits,
  createRng,
  distancesFrom,
  generateBoard,
  slidePath,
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

  it("supports other even panel sizes", () => {
    const b = generateBoard(5, { width: 6, height: 6 });
    expect(b.masks).toHaveLength(36);
    expect(validateBoard(b, complexityLimits("advanced")).ok).toBe(true);
  });

  it("slide paths never leave the network", () => {
    const b = generateBoard(9);
    for (let c = 0; c < 64; c++) {
      for (const d of [1, 2, 4, 8] as const) {
        const path = slidePath(b, c, d);
        expect(path.every((cell) => cell >= 0 && cell < 64)).toBe(true);
      }
    }
  });
});
