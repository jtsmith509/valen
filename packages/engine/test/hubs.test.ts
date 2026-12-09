import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  type BoardComplexity,
  complexityLimits,
  distancesFrom,
  exits,
  generateBoard,
  HUB_GENERATOR_VERSION,
  hubQuadrant,
  rotateCell180,
  step,
  validateBoard,
} from "../src/index.js";

/**
 * Boards from before hub boards existed: under board standard 1 the other complexities must generate exactly the
 * same boards. Under standard 2 (decision 0019) a seed keeps its board whenever that board meets standard 2.
 */
const GOLDEN: readonly (readonly [BoardComplexity, number, string])[] = [
  [
    "beginner",
    1,
    "6,14,12,6,14,12,6,12,5,5,3,13,5,3,9,5,7,9,6,11,15,10,12,5,3,12,7,12,7,12,7,9,6,13,3,13,3,13,3,12,5,3,10,15,14,9,6,13,5,6,12,5,7,12,5,5,3,9,3,11,9,3,11,9|63,0",
  ],
  [
    "beginner",
    2,
    "6,10,10,14,10,10,14,12,7,12,6,13,6,10,11,13,3,13,5,3,13,6,12,5,6,13,7,12,5,5,5,5,5,5,5,5,3,13,7,9,5,3,9,7,12,5,7,12,7,14,10,9,7,9,3,13,3,11,10,10,11,10,10,9|52,11",
  ],
  [
    "beginner",
    3,
    "6,10,14,10,12,6,14,12,3,14,9,6,11,9,3,13,6,9,6,11,10,10,10,13,3,12,3,10,10,10,14,9,6,11,10,10,10,12,3,12,7,10,10,10,14,9,6,9,7,12,6,14,9,6,11,12,3,11,9,3,10,11,10,9|54,9",
  ],
  [
    "beginner",
    99,
    "6,14,10,10,10,10,14,12,5,3,14,12,6,12,3,13,7,10,9,5,5,3,14,13,7,14,14,9,3,12,5,5,5,5,3,12,6,11,11,13,7,11,12,5,5,6,10,13,7,12,3,9,3,11,12,5,3,11,10,10,10,10,11,9|55,8",
  ],
  [
    "beginner",
    4000000000,
    "6,12,6,10,14,14,14,12,5,3,11,10,9,5,3,13,7,12,6,10,10,11,12,5,5,3,11,12,6,10,11,13,7,14,10,9,3,14,12,5,5,3,14,10,10,9,3,13,7,12,5,6,10,14,12,5,3,11,11,11,10,9,3,9|59,4",
  ],
  [
    "advanced",
    1,
    "6,14,14,10,14,12,6,12,5,7,11,12,7,11,9,5,7,11,14,11,15,10,12,5,3,12,7,12,7,12,7,9,6,13,3,13,3,13,3,12,5,3,10,15,14,11,14,13,5,6,14,13,3,14,13,5,3,9,3,11,10,11,11,9|61,2",
  ],
  [
    "advanced",
    2,
    "6,14,10,14,10,10,14,12,7,13,6,13,6,14,11,13,5,5,5,3,13,7,12,5,7,13,7,12,5,5,7,13,7,13,5,5,3,13,7,13,5,3,13,7,12,5,5,5,7,14,11,9,7,9,7,13,3,11,10,10,11,10,11,9|52,11",
  ],
  [
    "advanced",
    3,
    "6,10,14,14,12,6,14,12,3,14,9,5,3,9,3,13,6,13,6,13,6,10,10,13,3,13,3,11,11,10,14,9,6,11,10,14,14,12,7,12,7,10,10,9,7,9,7,9,7,12,6,12,5,6,11,12,3,11,9,3,11,11,10,9|42,21",
  ],
  [
    "advanced",
    99,
    "6,14,10,14,10,10,14,12,7,11,10,15,14,12,3,13,7,10,12,5,5,7,14,9,7,14,15,13,5,5,7,12,3,13,5,5,7,15,11,13,6,11,13,5,5,3,10,13,7,12,3,11,15,10,14,13,3,11,10,10,11,10,11,9|44,19",
  ],
  [
    "advanced",
    4000000000,
    "6,12,6,10,14,10,14,12,5,3,11,10,11,12,7,13,7,12,6,10,10,11,13,5,7,11,11,12,6,10,11,13,7,14,10,9,3,14,14,13,5,7,14,10,10,9,3,13,7,13,3,14,10,14,12,5,3,11,10,11,10,9,3,9|48,15",
  ],
  [
    "expert",
    1,
    "6,10,10,14,10,12,6,12,7,10,12,7,12,7,11,13,5,6,11,9,7,11,12,5,7,11,14,10,11,12,3,13,7,12,3,14,10,11,14,13,5,3,14,13,6,14,9,5,7,14,13,3,13,3,10,13,3,9,3,10,11,10,10,9|56,7",
  ],
  [
    "expert",
    2,
    "6,14,14,14,10,12,6,12,7,15,13,3,14,13,3,13,5,5,3,14,15,15,14,13,7,11,10,15,13,3,11,13,7,14,12,7,15,10,14,13,7,11,15,15,11,12,5,5,7,12,7,11,12,7,15,13,3,9,3,10,11,11,11,9|55,8",
  ],
  [
    "expert",
    3,
    "6,10,14,14,10,14,10,12,7,10,13,5,6,13,6,13,3,12,3,15,9,7,11,9,6,15,10,11,10,11,14,12,3,11,14,10,14,10,15,9,6,14,13,6,15,12,3,12,7,9,7,9,5,7,10,13,3,10,11,10,11,11,10,9|46,17",
  ],
  [
    "expert",
    99,
    "6,14,10,14,12,6,10,12,5,7,14,13,3,15,12,5,3,13,7,13,6,15,15,13,6,15,15,11,9,7,13,5,5,7,13,6,14,15,15,9,7,15,15,9,7,13,7,12,5,3,15,12,7,11,13,5,3,10,9,3,11,10,11,9|61,2",
  ],
  [
    "expert",
    4000000000,
    "6,14,12,6,14,14,10,12,7,13,7,9,5,5,6,13,7,15,11,10,15,15,11,13,5,7,10,10,11,9,6,13,7,9,6,14,10,10,13,5,7,14,15,15,10,14,15,13,7,9,5,5,6,13,7,13,3,10,11,11,9,3,11,9|58,5",
  ],
];

describe("hub boards", () => {
  it("leave the other board styles unchanged (board standard 1)", () => {
    for (const [c, seed, want] of GOLDEN) {
      const b = generateBoard(seed, { complexity: c, standard: 1 });
      expect(`${b.masks.join(",")}|${b.starts.join(",")}`).toBe(want);
    }
  });

  it("keep a seed's standard-1 board under standard 2 whenever it meets standard 2", () => {
    let kept = 0;
    for (const [c, seed, want] of GOLDEN) {
      const old = generateBoard(seed, { complexity: c, standard: 1 });
      const b = generateBoard(seed, { complexity: c });
      if (validateBoard(old, complexityLimits(c)).ok) {
        expect(`${b.masks.join(",")}|${b.starts.join(",")}`).toBe(want);
        kept++;
      }
    }
    expect(kept).toBeGreaterThan(GOLDEN.length / 2);
  });

  it("are valid, symmetric, connected and dead-end free (property)", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 2 ** 32 - 1 }), (seed) => {
        const b = generateBoard(seed, { complexity: "hubs" });
        expect(validateBoard(b, complexityLimits("hubs")).problems).toEqual([]);
        expect(b.generatorVersion).toBe(HUB_GENERATOR_VERSION);
        expect(b.complexity).toBe("hubs");
        expect(distancesFrom(b, b.starts[0]).every((d) => d >= 0)).toBe(true);
        expect(b.starts[1]).toBe(rotateCell180(b, b.starts[0]));
      }),
      { numRuns: 200 },
    );
  });

  it("join each quadrant to the rest by exactly two gate paths", () => {
    for (let seed = 0; seed < 100; seed++) {
      const b = generateBoard(seed, { complexity: "hubs" });
      const gates = [0, 0, 0, 0];
      for (let c = 0; c < 64; c++)
        for (const d of exits(b, c))
          if (hubQuadrant(b, c) !== hubQuadrant(b, step(b, c, d))) {
            const q = hubQuadrant(b, c);
            gates[q] = (gates[q] as number) + 1;
          }
      expect(gates).toEqual([2, 2, 2, 2]);
    }
  });

  it("start the two players in opposite quadrants", () => {
    for (let seed = 0; seed < 50; seed++) {
      const b = generateBoard(seed, { complexity: "hubs" });
      expect(hubQuadrant(b, b.starts[0]) + hubQuadrant(b, b.starts[1])).toBe(3);
    }
  });
});
