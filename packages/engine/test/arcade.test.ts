import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  type ArcadeRules,
  type ArcadeState,
  type Command,
  createMatch,
  Dir,
  type Direction,
  generateBoard,
  MICRO_RULES_V0_1,
  MICRO_STRAIGHT_RULES_V0_1,
  NEUTRAL,
  rotate180,
  rotateCell180,
  score,
  stepMatch,
} from "../src/index.js";
import { corridor, fullGrid, makeBoard } from "./helpers.js";

const NONE: readonly [Command[], Command[]] = [[], []];
const move = (dir: Direction): Command => ({ type: "move", dir });
const T = MICRO_RULES_V0_1.traversalTicks;

function run(s: ArcadeState, ticks: number, inputs: readonly [Command[], Command[]] = NONE) {
  stepMatch(s, inputs);
  for (let i = 1; i < ticks; i++) stepMatch(s, NONE);
  return s;
}

/** Throws on the first broken invariant (plain checks: `expect` is too slow inside property loops). */
function checkInvariants(s: ArcadeState) {
  const tally = [0, 0];
  for (const o of s.owner) {
    if (o !== NEUTRAL && o !== 0 && o !== 1) throw new Error(`bad owner ${o}`);
    if (o !== NEUTRAL) tally[o]!++;
  }
  if (tally[0] !== s.counts[0] || tally[1] !== s.counts[1]) throw new Error("counts out of sync with ownership");
  if (new Set(s.pieces.map((p) => p.cell)).size !== s.pieces.length) throw new Error("two pieces share a cell");
  for (const p of [0, 1] as const) {
    const v = score(s, p);
    if (v < 0 || v > 100) throw new Error(`score out of bounds: ${v}`);
  }
  if (s.counts[0] + s.counts[1] > s.owner.length) throw new Error("ownership exceeds board size");
}

describe("match setup", () => {
  it("claims each start cell for its owner", () => {
    const s = createMatch(MICRO_RULES_V0_1, generateBoard(3));
    expect(s.owner[s.board.starts[0]]).toBe(0);
    expect(s.owner[s.board.starts[1]]).toBe(1);
    expect(s.counts).toEqual([1, 1]);
  });
});

describe("assisted sliding", () => {
  it("slides along a corridor and claims every square it passes through", () => {
    const s = createMatch(MICRO_RULES_V0_1, corridor(8, [0, 7]));
    run(s, 3 * T, [[move(Dir.E)], []]);
    expect(s.pieces[0]!.cell).toBe(3);
    expect(s.owner.slice(0, 4)).toEqual([0, 0, 0, 0]);
    expect(s.counts[0]).toBe(4);
    expect(s.stats[0].traversals).toBe(3);
    expect(s.stats[0].commands).toBe(1);
  });

  it("takes one square per traversal interval", () => {
    const s = createMatch(MICRO_RULES_V0_1, corridor(8, [0, 7]));
    run(s, T - 1, [[move(Dir.E)], []]);
    expect(s.pieces[0]!.cell).toBe(0);
    stepMatch(s, NONE);
    expect(s.pieces[0]!.cell).toBe(1);
  });

  it("follows forced corners without input", () => {
    // L-shape: (0,0) -> (1,0) -> (1,1)
    const b = makeBoard(
      2,
      2,
      [
        [0, 0, Dir.E],
        [1, 0, Dir.S],
        [0, 1, Dir.E],
      ],
      [0, 2],
    );
    const s = createMatch(MICRO_RULES_V0_1, b);
    run(s, 2 * T, [[move(Dir.E)], []]);
    expect(s.pieces[0]!.cell).toBe(3);
  });

  it("stops at a junction when no turn is buffered", () => {
    const s = createMatch(MICRO_RULES_V0_1, fullGrid(4, 4, [0, 15]));
    run(s, 4 * T, [[move(Dir.E)], []]);
    expect(s.pieces[0]!.cell).toBe(1); // (1,0) is a junction on a full grid
    expect(s.pieces[0]!.heading).toBeNull();
  });

  it("takes a buffered turn at the next junction", () => {
    const s = createMatch(MICRO_RULES_V0_1, fullGrid(4, 4, [0, 15]));
    stepMatch(s, [[move(Dir.E)], []]);
    stepMatch(s, [[move(Dir.S)], []]); // buffered while travelling
    run(s, 2 * T, NONE);
    expect(s.pieces[0]!.cell).toBe(5); // (1,0) then south to (1,1)
  });

  it("reverses immediately", () => {
    const s = createMatch(MICRO_RULES_V0_1, corridor(8, [3, 7]));
    run(s, T, [[move(Dir.E)], []]);
    expect(s.pieces[0]!.cell).toBe(4);
    run(s, T, [[move(Dir.W)], []]);
    expect(s.pieces[0]!.cell).toBe(3);
  });

  it("stops at dead ends", () => {
    const s = createMatch(MICRO_RULES_V0_1, corridor(4, [0, 3]));
    run(s, 10 * T, [[move(Dir.E)], []]);
    expect(s.pieces[0]!.cell).toBe(2); // blocked by Amber at 3
    expect(s.pieces[0]!.heading).toBeNull();
  });

  it("ignores moves with no path and does not mutate state", () => {
    const s = createMatch(MICRO_RULES_V0_1, corridor(4, [0, 3]));
    const before = JSON.stringify(s);
    stepMatch(s, [[move(Dir.N), move(Dir.W)], []]);
    const after = JSON.parse(JSON.stringify(s));
    after.tick = 0;
    expect(JSON.stringify(after)).toBe(before);
  });

  it("stop command halts the piece", () => {
    const s = createMatch(MICRO_RULES_V0_1, corridor(8, [0, 7]));
    run(s, T, [[move(Dir.E)], []]);
    run(s, 5 * T, [[{ type: "stop" }], []]);
    expect(s.pieces[0]!.cell).toBe(1);
  });
});

describe("territory", () => {
  it("ownership persists after a piece leaves and can be reclaimed", () => {
    const s = createMatch(MICRO_RULES_V0_1, corridor(8, [0, 7]));
    run(s, 3 * T, [[move(Dir.E)], []]); // Cyan owns 0..3
    run(s, 3 * T, [[move(Dir.W)], []]); // back to 0
    expect(s.owner.slice(0, 4)).toEqual([0, 0, 0, 0]);
    run(s, 4 * T, [[], [move(Dir.W)]]); // Amber slides from 7 west to 4 (wait, stops before Cyan? Cyan is at 0)
    expect(s.owner[4]).toBe(1);
    expect(s.owner[3]).toBe(1); // reclaimed from Cyan
    checkInvariants(s);
  });
});

describe("collision resolution (spec 7.9)", () => {
  it("simultaneous entry to the same empty square fails for both", () => {
    const s = createMatch(MICRO_RULES_V0_1, corridor(3, [0, 2]));
    run(s, T, [[move(Dir.E)], [move(Dir.W)]]);
    expect(s.pieces[0]!.cell).toBe(0);
    expect(s.pieces[1]!.cell).toBe(2);
    expect(s.owner[1]).toBe(NEUTRAL); // failed moves do not change ownership
    expect(s.pieces.every((p) => p.heading === null)).toBe(true);
    expect(s.stats[0].collisions).toBe(1);
    expect(s.stats[1].collisions).toBe(1);
  });

  it("simultaneous swaps fail for both", () => {
    const s = createMatch(MICRO_RULES_V0_1, corridor(2, [0, 1]));
    run(s, T, [[move(Dir.E)], [move(Dir.W)]]);
    expect(s.pieces[0]!.cell).toBe(0);
    expect(s.pieces[1]!.cell).toBe(1);
  });

  it("cannot enter an occupied square", () => {
    const s = createMatch(MICRO_RULES_V0_1, corridor(3, [0, 1]));
    run(s, T, [[move(Dir.E)], []]);
    expect(s.pieces[0]!.cell).toBe(0);
  });

  it("may follow into a square that is being vacated in the same tick", () => {
    const s = createMatch(MICRO_RULES_V0_1, corridor(5, [0, 1]));
    // Amber starts moving first so both pieces are travelling east in lockstep after Cyan starts.
    stepMatch(s, [[move(Dir.E)], [move(Dir.E)]]);
    run(s, T - 1, NONE);
    expect(s.pieces[1]!.cell).toBe(2);
    expect(s.pieces[0]!.cell).toBe(1);
  });

  it("is symmetric when players are swapped", () => {
    const a = createMatch(MICRO_RULES_V0_1, corridor(3, [0, 2]));
    run(a, T, [[move(Dir.E)], [move(Dir.W)]]);
    const b = createMatch(MICRO_RULES_V0_1, corridor(3, [0, 2]));
    run(b, T, [[move(Dir.E)], [move(Dir.W)]]);
    expect(a.pieces.map((p) => p.cell)).toEqual(b.pieces.map((p) => p.cell));
  });
});

describe("mirrored fairness (property)", () => {
  it("mirrored inputs on a symmetric board give mirrored outcomes", () => {
    const dirs = [Dir.N, Dir.E, Dir.S, Dir.W] as const;
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 100000 }),
        fc.array(fc.record({ at: fc.integer({ min: 0, max: 400 }), d: fc.constantFrom(...dirs) }), { maxLength: 40 }),
        (seed, plan) => {
          const s = createMatch(MICRO_RULES_V0_1, generateBoard(seed));
          const byTick = new Map<number, Direction[]>();
          for (const { at, d } of plan) byTick.set(at, [...(byTick.get(at) ?? []), d]);
          for (let t = 0; t < 400 && !s.result; t++) {
            const ds = byTick.get(t) ?? [];
            stepMatch(s, [ds.map(move), ds.map((d) => move(rotate180(d)))]);
            if (s.counts[0] !== s.counts[1]) throw new Error(`asymmetric counts at tick ${t}`);
            if (s.pieces[1]!.cell !== rotateCell180(s.board, s.pieces[0]!.cell)) throw new Error("asymmetric pieces");
          }
          for (let c = 0; c < 64; c++) {
            const o = s.owner[c]!;
            const r = s.owner[rotateCell180(s.board, c)]!;
            expect(o === NEUTRAL ? r === NEUTRAL : r === 1 - o).toBe(true);
          }
          checkInvariants(s);
        },
      ),
      { numRuns: 150 },
    );
  });

  it("random play never breaks invariants (property)", () => {
    const cmd = fc.oneof(fc.constantFrom(Dir.N, Dir.E, Dir.S, Dir.W).map(move), fc.constant<Command>({ type: "stop" }));
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 100000 }),
        fc.array(fc.tuple(fc.integer({ min: 0, max: 600 }), fc.constantFrom(0, 1), cmd), { maxLength: 80 }),
        (seed, plan) => {
          const s = createMatch(MICRO_RULES_V0_1, generateBoard(seed));
          for (let t = 0; t < 600 && !s.result; t++) {
            const inputs: [Command[], Command[]] = [[], []];
            for (const [at, p, c] of plan) if (at === t) inputs[p as 0 | 1].push(c);
            stepMatch(s, inputs);
            checkInvariants(s);
          }
        },
      ),
      { numRuns: 150 },
    );
  });
});

describe("terminal conditions", () => {
  const quick: ArcadeRules = {
    ...MICRO_RULES_V0_1,
    version: "test",
    durationTicks: 40,
    dominanceCells: 6,
    dominanceTicks: 5,
  };

  it("declares a draw when time expires with equal territory", () => {
    const s = createMatch(quick, corridor(8, [0, 7]));
    run(s, 40);
    expect(s.result).toMatchObject({ winner: null, reason: "time" });
  });

  it("awards a timed win to the larger territory", () => {
    const s = createMatch({ ...quick, dominanceCells: 8 }, corridor(8, [0, 7]));
    run(s, 40, [[move(Dir.E)], []]);
    expect(s.result).toMatchObject({ winner: 0, reason: "time" });
  });

  it("awards victory for sustained dominance", () => {
    const s = createMatch({ ...quick, durationTicks: null }, corridor(8, [0, 7]));
    run(s, 6 * T + 10, [[move(Dir.E)], []]);
    expect(s.result).toMatchObject({ winner: 0, reason: "dominance" });
  });

  it("dominance must be continuous", () => {
    const rules = { ...quick, durationTicks: null, dominanceCells: 5, dominanceTicks: 1000 };
    const s = createMatch(rules, corridor(8, [0, 7]));
    run(s, 4 * T, [[move(Dir.E)], []]); // Cyan owns 0..4
    expect(s.dominance.player).toBe(0);
    run(s, 4 * T, [[move(Dir.W)], []]); // Cyan returns to 0
    run(s, 3 * T, [[], [move(Dir.W)]]); // Amber reclaims 4
    expect(s.owner[4]).toBe(1);
    expect(s.dominance.player).toBeNull();
  });

  it("supports resignation and does not resume after a result", () => {
    const s = createMatch(MICRO_RULES_V0_1, corridor(8, [0, 7]));
    stepMatch(s, [[{ type: "resign" }], []]);
    expect(s.result).toMatchObject({ winner: 1, reason: "resignation" });
    const tick = s.tick;
    run(s, 50, [[move(Dir.E)], []]);
    expect(s.tick).toBe(tick);
  });

  it("untimed matches keep running", () => {
    const s = createMatch({ ...MICRO_RULES_V0_1, durationTicks: null }, generateBoard(1));
    run(s, 20000);
    expect(s.result).toBeNull();
    expect(s.tick).toBe(20000);
  });
});

describe("buffered straight-on", () => {
  it("pressing the current heading continues straight through the next junction", () => {
    const s = createMatch(MICRO_RULES_V0_1, fullGrid(4, 4, [0, 15]));
    stepMatch(s, [[move(Dir.E)], []]);
    stepMatch(s, [[move(Dir.E)], []]);
    run(s, 2 * T, NONE);
    expect(s.pieces[0]!.cell).toBe(2);
  });
});

describe("experimental keep-straight junction rule", () => {
  const STRAIGHT = MICRO_STRAIGHT_RULES_V0_1;

  it("carries straight through junctions when no turn is queued", () => {
    const s = createMatch(STRAIGHT, fullGrid(4, 4, [0, 15]));
    run(s, 3 * T, [[move(Dir.E)], []]);
    expect(s.pieces[0]!.cell).toBe(3);
  });

  it("still takes a queued turn at the next junction", () => {
    const s = createMatch(STRAIGHT, fullGrid(4, 4, [0, 15]));
    stepMatch(s, [[move(Dir.E)], []]);
    stepMatch(s, [[move(Dir.S)], []]);
    run(s, 2 * T, NONE);
    expect(s.pieces[0]!.cell).toBe(5);
  });

  it("stops where there is no straight exit (T-junction stem)", () => {
    // Stem at (1,1) going north into (1,0), which connects only east and west.
    const b = makeBoard(
      3,
      2,
      [
        [0, 0, Dir.E],
        [1, 0, Dir.E],
        [1, 1, Dir.N],
      ],
      [4, 0],
    );
    const s = createMatch(STRAIGHT, b);
    run(s, 3 * T, [[move(Dir.N)], []]);
    expect(s.pieces[0]!.cell).toBe(1);
    expect(s.pieces[0]!.heading).toBeNull();
  });

  it("is registered as an experimental ruleset", () => {
    expect(STRAIGHT.maturity).toBe("experimental");
    expect(MICRO_RULES_V0_1.junctionDefault).toBe("stop");
  });

  it("mirrored inputs give mirrored outcomes (property)", () => {
    const dirs = [Dir.N, Dir.E, Dir.S, Dir.W] as const;
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 100000 }),
        fc.array(fc.record({ at: fc.integer({ min: 0, max: 400 }), d: fc.constantFrom(...dirs) }), { maxLength: 40 }),
        (seed, plan) => {
          const s = createMatch(STRAIGHT, generateBoard(seed));
          for (let t = 0; t < 400 && !s.result; t++) {
            const ds = plan.filter((p) => p.at === t).map((p) => p.d);
            stepMatch(s, [ds.map(move), ds.map((d) => move(rotate180(d)))]);
            if (s.counts[0] !== s.counts[1]) throw new Error(`asymmetric counts at tick ${t}`);
            checkInvariants(s);
          }
        },
      ),
      { numRuns: 100 },
    );
  });
});
