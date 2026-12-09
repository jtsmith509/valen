import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  BOARD_STANDARD_VERSION,
  type BoardComplexity,
  complexityLimits,
  degree,
  distancesFrom,
  GENERATOR_VERSION,
  generateBoard,
  HUB_GENERATOR_VERSION,
  rotateCell180,
  validateBoard,
  xy,
} from "../src/index.js";

/**
 * The legal-board standard (decision 0019, docs/canonical-rules.md "Legal boards"): every seed of every style gives a
 * board that meets every rule below. These are checked directly here, not only through validateBoard, so a slip in
 * the validator cannot hide a slip in the generator.
 */
const STYLES: BoardComplexity[] = ["beginner", "advanced", "expert", "hubs"];
const BANDS: Record<BoardComplexity, { junctions: [number, number]; loops: [number, number] }> = {
  beginner: { junctions: [8, 24], loops: [5, 13] },
  advanced: { junctions: [16, 34], loops: [9, 19] },
  expert: { junctions: [24, 44], loops: [15, 27] },
  hubs: { junctions: [14, 34], loops: [9, 19] },
};
const MAX_BRIDGE_FRACTION: Record<BoardComplexity, number> = { beginner: 0.2, advanced: 0.15, expert: 0.1, hubs: 0.15 };

function bridges(masks: readonly number[]): number {
  // Brute force, independent of the engine's Tarjan: an edge is a bridge if removing it disconnects the board.
  const n = masks.length;
  const nbrs = (c: number, cut: [number, number] | null) => {
    const out: number[] = [];
    const m = masks[c] as number;
    const x = c % 8;
    const cand: [number, number][] = [
      [1, c - 8],
      [2, x < 7 ? c + 1 : -1],
      [4, c + 8],
      [8, x > 0 ? c - 1 : -1],
    ];
    for (const [bit, nb] of cand) {
      if ((m & bit) === 0 || nb < 0 || nb >= n) continue;
      if (cut && ((cut[0] === c && cut[1] === nb) || (cut[1] === c && cut[0] === nb))) continue;
      out.push(nb);
    }
    return out;
  };
  const reachesAll = (cut: [number, number]) => {
    const seen = new Set([0]);
    const q = [0];
    while (q.length) for (const nb of nbrs(q.pop() as number, cut)) if (!seen.has(nb)) seen.add(nb), q.push(nb);
    return seen.size === n;
  };
  let count = 0;
  for (let c = 0; c < n; c++) for (const nb of nbrs(c, null)) if (nb > c && !reachesAll([c, nb])) count++;
  return count;
}

function checkLegal(seed: number, style: BoardComplexity) {
  const b = generateBoard(seed, { complexity: style });
  const where = `${style} board #${seed}`;
  const n = 64;
  expect(b.width, where).toBe(8);
  expect(b.height, where).toBe(8);
  expect(b.seed, where).toBe(seed);
  expect(b.complexity, where).toBe(style);
  expect(b.generatorVersion, where).toBe(style === "hubs" ? HUB_GENERATOR_VERSION : GENERATOR_VERSION);
  let edges = 0;
  let junctions = 0;
  for (let c = 0; c < n; c++) {
    const d = degree(b, c);
    // 1. Every square is on the path network, and 2. no square is a dead end.
    expect(d, `${where}: square ${c} has ${d} paths`).toBeGreaterThanOrEqual(2);
    if (d >= 3) junctions++;
    edges += d;
    // 3. Mirrored: the square opposite (180 degrees) has the same paths, turned around.
    const m = b.masks[c] as number;
    const turned = ((m & 1) << 2) | ((m & 4) >> 2) | ((m & 2) << 2) | ((m & 8) >> 2);
    expect(b.masks[rotateCell180(b, c)], `${where}: square ${c} is not mirrored`).toBe(turned);
  }
  edges /= 2;
  // 4. One connected network.
  expect(
    distancesFrom(b, b.starts[0]).every((x) => x >= 0),
    `${where}: not connected`,
  ).toBe(true);
  // 5. Starts mirror each other, sit in their own halves, are not dead ends and are at least 8 steps apart.
  expect(b.starts[1], `${where}: starts not mirrored`).toBe(rotateCell180(b, b.starts[0]));
  expect(xy(b, b.starts[0]).y, `${where}: Cyan not in the southern half`).toBeGreaterThanOrEqual(4);
  expect(distancesFrom(b, b.starts[0])[b.starts[1]], `${where}: starts too close`).toBeGreaterThanOrEqual(8);
  // 6. Junction and loop counts inside the style's range.
  const band = BANDS[style];
  const loops = edges - n + 1;
  expect(junctions, `${where}: junctions`).toBeGreaterThanOrEqual(band.junctions[0]);
  expect(junctions, `${where}: junctions`).toBeLessThanOrEqual(band.junctions[1]);
  expect(loops, `${where}: loops`).toBeGreaterThanOrEqual(band.loops[0]);
  expect(loops, `${where}: loops`).toBeLessThanOrEqual(band.loops[1]);
  // 7. Few single-path bottlenecks.
  expect(bridges(b.masks) / edges, `${where}: bridges`).toBeLessThanOrEqual(MAX_BRIDGE_FRACTION[style]);
  return b;
}

describe("legal boards (board standard 2)", () => {
  it("is the current standard", () => {
    expect(BOARD_STANDARD_VERSION).toBe(2);
    for (const s of STYLES) {
      const l = complexityLimits(s);
      expect(l.junctions).toEqual(BANDS[s].junctions);
      expect(l.loops).toEqual(BANDS[s].loops);
      expect(l.minStartDistance).toBe(8);
      expect(l.startsInOwnHalf).toBe(true);
    }
  });

  it("every random seed of every style gives a legal board (property, independent checks)", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 2 ** 32 - 1 }), fc.constantFrom(...STYLES), (seed, style) => {
        checkLegal(seed, style);
      }),
      { numRuns: 400 },
    );
  });

  it("a sweep of consecutive seeds, plus the ends of the seed range, gives legal boards", () => {
    // CI-sized; an offline sweep of seeds 0..49,999 for every style (200,000 boards) also passed.
    const seeds = [...Array(300).keys(), 2 ** 32 - 1, 2 ** 31, 2 ** 31 - 1, 123456789];
    for (const style of STYLES) for (const seed of seeds) checkLegal(seed, style);
  });

  it("the validator agrees with the independent checks", () => {
    for (const style of STYLES)
      for (let seed = 0; seed < 100; seed++) {
        const b = generateBoard(seed, { complexity: style });
        expect(validateBoard(b, complexityLimits(style)).problems).toEqual([]);
      }
  });

  it("the validator rejects boards outside a style's ranges", () => {
    const b = generateBoard(5, { complexity: "beginner" });
    const v = validateBoard(b, { ...complexityLimits("beginner"), junctions: [60, 64] });
    expect(v.ok).toBe(false);
    expect(v.problems.join()).toMatch(/junction count/);
    const w = validateBoard(b, { ...complexityLimits("beginner"), loops: [40, 50] });
    expect(w.problems.join()).toMatch(/loop count/);
    const flipped = { ...b, starts: [b.starts[1], b.starts[0]] as [number, number] };
    expect(validateBoard(flipped, complexityLimits("beginner")).problems.join()).toMatch(/southern half/);
  });

  it("gives a different board for every seed in a sample (no repeats)", () => {
    for (const style of STYLES) {
      const seen = new Set<string>();
      for (let seed = 0; seed < 1000; seed++) {
        const b = generateBoard(seed, { complexity: style });
        seen.add(`${b.masks.join(",")}|${b.starts.join(",")}`);
      }
      expect(seen.size, style).toBe(1000);
    }
  });

  it("standard 1 is still available and reproduces its boards", () => {
    const b = generateBoard(1, { complexity: "advanced", standard: 1 });
    expect(b.generatorVersion).toBe("braid-sym180@1");
    expect(validateBoard(b, complexityLimits("advanced", 1)).ok).toBe(true);
    expect(() => generateBoard(1, { standard: 3 as never })).toThrow(RangeError);
  });
});
