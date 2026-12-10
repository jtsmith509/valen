import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  type ArcadeRules,
  type ArcadeState,
  type Board,
  type Command,
  canonicalState,
  cellCount,
  combinePanels,
  compatibilityProblems,
  createMatch as createMatchStrict,
  Dir,
  type Direction,
  dominanceCellsFor,
  generateBoard,
  generateMatchBoard,
  MICRO_ANTISNOWBALL_RULES_V0_1,
  MICRO_FORTIFY_RULES_V0_1,
  MICRO_RAMP_RULES_V0_1,
  MICRO_RULES_V0_1,
  MICRO_SHIELD_RULES_V0_1,
  MICRO_SLOWRAID_RULES_V0_1,
  MICRO_STRAIGHT_RULES_V0_1,
  NEUTRAL,
  plateau,
  RULESETS,
  remainingTicks,
  rotate180,
  rotateCell180,
  score,
  squareStatus,
  stepMatch,
  traversalTicksNow,
} from "../src/index.js";
import { corridor, fullGrid, makeBoard } from "./helpers.js";

/** Small test panels need a dominance threshold scaled to their size (createMatch validates this). */
function createMatch(rules: ArcadeRules, board: Board): ArcadeState {
  const fitted = compatibilityProblems(rules, board).length
    ? { ...rules, dominanceCells: dominanceCellsFor(cellCount(board)) }
    : rules;
  return createMatchStrict(fitted, board);
}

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

  it("reverses immediately, part-way through a traversal", () => {
    const s = createMatch(MICRO_RULES_V0_1, corridor(8, [3, 7]));
    run(s, T + 3, [[move(Dir.E)], []]); // entered 4, then half-way toward 5
    expect(s.pieces[0]!.cell).toBe(4);
    expect(s.pieces[0]!.progress).toBe(3);
    stepMatch(s, [[move(Dir.W)], []]);
    expect(s.pieces[0]!).toMatchObject({ cell: 4, heading: Dir.W }); // turned around on its own square
    expect(s.owner[5]).toBe(NEUTRAL); // never entered
    run(s, T - 1);
    expect(s.pieces[0]!.cell).toBe(3);
  });

  it("stops at dead ends with nothing in the way", () => {
    const s = createMatch(MICRO_RULES_V0_1, corridor(8, [3, 7]));
    run(s, 10 * T, [[move(Dir.W)], []]);
    expect(s.pieces[0]!).toMatchObject({ cell: 0, heading: null, buffered: null });
    expect(s.stats[0].collisions).toBe(0);
  });

  it("stops when the square ahead is occupied", () => {
    const s = createMatch(MICRO_RULES_V0_1, corridor(4, [0, 3]));
    run(s, 10 * T, [[move(Dir.E)], []]);
    expect(s.pieces[0]!.cell).toBe(2); // blocked by Amber at 3
    expect(s.pieces[0]!.heading).toBeNull();
    expect(s.stats[0].collisions).toBe(1);
  });

  it("ignores moves with no path and does not mutate state", () => {
    const s = createMatch(MICRO_RULES_V0_1, corridor(4, [0, 3]));
    const before = JSON.stringify(s);
    stepMatch(s, [[move(Dir.N), move(Dir.W)], []]);
    const after = JSON.parse(JSON.stringify(s));
    after.tick = 0;
    expect(JSON.stringify(after)).toBe(before);
  });

  it("stop command halts the piece and clears the queued turn", () => {
    const s = createMatch(MICRO_RULES_V0_1, fullGrid(4, 4, [0, 15]));
    stepMatch(s, [[move(Dir.E)], []]);
    stepMatch(s, [[move(Dir.S)], []]);
    expect(s.pieces[0]!.buffered).toBe(Dir.S);
    stepMatch(s, [[{ type: "stop" }], []]);
    expect(s.pieces[0]!).toMatchObject({ cell: 0, heading: null, buffered: null, progress: 0 });
    run(s, 5 * T);
    expect(s.pieces[0]!.cell).toBe(0);
  });
});

describe("territory", () => {
  it("ownership persists after a piece leaves and can be reclaimed", () => {
    const s = createMatch(MICRO_RULES_V0_1, corridor(8, [0, 7]));
    run(s, 3 * T, [[move(Dir.E)], []]); // Blue owns 0..3
    run(s, 3 * T, [[move(Dir.W)], []]); // back to 0
    expect(s.owner.slice(0, 4)).toEqual([0, 0, 0, 0]);
    run(s, 4 * T, [[], [move(Dir.W)]]); // Amber slides from 7 west to 4 (wait, stops before Blue? Blue is at 0)
    expect(s.owner[4]).toBe(1);
    expect(s.owner[3]).toBe(1); // reclaimed from Blue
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
    // Amber starts moving first so both pieces are travelling east in lockstep after Blue starts.
    stepMatch(s, [[move(Dir.E)], [move(Dir.E)]]);
    run(s, T - 1, NONE);
    expect(s.pieces[1]!.cell).toBe(2);
    expect(s.pieces[0]!.cell).toBe(1);
  });
});

/** Rotate a command by 180 degrees (stop and resign are orientation-free). */
const mirrorCmd = (c: Command): Command => (c.type === "move" ? { ...c, dir: rotate180(c.dir) } : c);
const rotH = (d: Direction | null) => (d === null ? null : rotate180(d));
const swapP = <T extends number | null>(p: T): T => (p === null ? p : ((1 - p) as T));

/**
 * Throws unless `b` is `a` with the players swapped and the panel rotated 180 degrees: every piece
 * field, ownership, counts, statistics, dominance and the result.
 */
function expectMirrored(a: ArcadeState, b: ArcadeState) {
  const fail = (what: string) => {
    throw new Error(`mirror mismatch at tick ${a.tick}: ${what}`);
  };
  if (a.tick !== b.tick) fail("tick");
  for (let p = 0; p < a.pieces.length; p++) {
    const pa = a.pieces[p]!;
    const pb = b.pieces[p ^ 1]!;
    if (pb.cell !== rotateCell180(a.board, pa.cell)) fail(`piece ${p} cell`);
    if (pb.heading !== rotH(pa.heading)) fail(`piece ${p} heading`);
    if (pb.progress !== pa.progress) fail(`piece ${p} progress`);
    if (pb.buffered !== rotH(pa.buffered)) fail(`piece ${p} buffered`);
    if (pb.queued !== rotH(pa.queued)) fail(`piece ${p} queued`);
    if (pb.grace !== pa.grace) fail(`piece ${p} grace`);
    const owner = pa.owner;
    if (JSON.stringify(a.stats[owner]) !== JSON.stringify(b.stats[1 - owner])) fail(`stats ${owner}`);
    if (a.counts[p] !== b.counts[1 - p]) fail(`counts ${p}`);
  }
  for (let c = 0; c < a.owner.length; c++) {
    const o = a.owner[c]!;
    const r = b.owner[rotateCell180(a.board, c)]!;
    if (r !== (o === NEUTRAL ? NEUTRAL : 1 - o)) fail(`owner of ${c}`);
  }
  for (let c = 0; c < a.owner.length; c++) {
    const r = rotateCell180(a.board, c);
    if (b.claimedAt[r] !== a.claimedAt[c]) fail(`claimedAt of ${c}`);
    const br = a.breach[c]!;
    if (b.breach[r] !== (br === NEUTRAL ? NEUTRAL : 1 - br)) fail(`breach of ${c}`);
    // Territory-weakness state (review 3, M6): trails, their previous owners and cut-off timers.
    const pr = a.provisional[c]!;
    if (b.provisional[r] !== (pr === NEUTRAL ? NEUTRAL : 1 - pr)) fail(`provisional of ${c}`);
    const po = a.prevOwner[c]!;
    if (b.prevOwner[r] !== (po === NEUTRAL ? NEUTRAL : 1 - po)) fail(`prevOwner of ${c}`);
    if (b.cutAt[r] !== a.cutAt[c]) fail(`cutAt of ${c}`);
  }
  if (b.dominance.player !== swapP(a.dominance.player) || b.dominance.ticks !== a.dominance.ticks) fail("dominance");
  if ((a.result === null) !== (b.result === null)) fail("result presence");
  if (a.result && b.result) {
    if (b.result.winner !== swapP(a.result.winner)) fail("winner");
    if (b.result.reason !== a.result.reason || b.result.tick !== a.result.tick) fail("result");
  }
}

type Schedule = ReadonlyArray<{ readonly at: number; readonly cmd: Command }>;
const byTick = (sched: Schedule, t: number) => sched.filter((e) => e.at === t).map((e) => e.cmd);

/**
 * Match A plays (s0 for Blue, s1 for Amber). Match B swaps the players and rotates every command:
 * Blue plays the mirror of s1, Amber the mirror of s0. B must be A's exact mirror image every tick.
 */
function playMirroredPair(rules: ArcadeRules, board: Board, s0: Schedule, s1: Schedule, ticks: number) {
  const a = createMatch(rules, board);
  const b = createMatch(rules, board);
  for (let t = 0; t < ticks && !a.result; t++) {
    stepMatch(a, [byTick(s0, t), byTick(s1, t)]);
    stepMatch(b, [byTick(s1, t).map(mirrorCmd), byTick(s0, t).map(mirrorCmd)]);
    expectMirrored(a, b);
    checkInvariants(a);
  }
  return a;
}

const anyCommand = fc.oneof(
  { weight: 20, arbitrary: fc.constantFrom(Dir.N, Dir.E, Dir.S, Dir.W).map(move) },
  { weight: 3, arbitrary: fc.constant<Command>({ type: "stop" }) },
  { weight: 1, arbitrary: fc.constant<Command>({ type: "resign" }) },
);
const schedule = (maxTick: number, maxLength: number) =>
  fc.array(fc.record({ at: fc.integer({ min: 0, max: maxTick }), cmd: anyCommand }), { maxLength });

describe("mirrored fairness (property)", () => {
  it("holds on experimental hub boards", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 100000 }), schedule(600, 60), schedule(600, 60), (seed, s0, s1) => {
        playMirroredPair(MICRO_RULES_V0_1, generateBoard(seed, { complexity: "hubs" }), s0, s1, 700);
      }),
      { numRuns: 60 },
    );
  });

  it("swapping players and rotating the panel gives the mirrored match, for independent inputs", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 100000 }), schedule(600, 60), schedule(600, 60), (seed, s0, s1) => {
        playMirroredPair(MICRO_RULES_V0_1, generateBoard(seed), s0, s1, 700);
      }),
      { numRuns: 150 },
    );
  });

  it("holds for full-length matches, including time and dominance results", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 100000 }), schedule(6000, 300), schedule(6000, 300), (seed, s0, s1) => {
        const noResign = (s: Schedule) => s.filter((e) => e.cmd.type !== "resign");
        const a = playMirroredPair(MICRO_RULES_V0_1, generateBoard(seed), noResign(s0), noResign(s1), 6000);
        if (!a.result) throw new Error("full-length match did not finish");
      }),
      { numRuns: 12 },
    );
  });

  it("holds on collision-heavy panels (head-on corridor, open grid)", () => {
    const boards = [corridor(8, [0, 7]), fullGrid(4, 4, [0, 15]), fullGrid(8, 8, [0, 63])];
    fc.assert(
      fc.property(fc.constantFrom(...boards), schedule(400, 80), schedule(400, 80), (board, s0, s1) => {
        playMirroredPair(MICRO_RULES_V0_1, board, s0, s1, 450);
      }),
      { numRuns: 200 },
    );
  });

  // Every registered ruleset gets its own runs, without resignations so each case plays its mechanics out,
  // on generated boards and on a collision-heavy open grid (grace, queue and territory rules all trigger there).
  const moveOrStop = fc.oneof(
    fc.constantFrom(Dir.N, Dir.E, Dir.S, Dir.W).map(move),
    fc.constant<Command>({ type: "stop" }),
  );
  const busySchedule = fc.array(fc.record({ at: fc.integer({ min: 0, max: 900 }), cmd: moveOrStop }), {
    maxLength: 150,
  });
  it.each(Object.keys(RULESETS))("holds under %s on generated and open boards", (key) => {
    const rules = RULESETS[key] as ArcadeRules;
    const panels = rules.panels ?? 1;
    const open = fullGrid(8, 8, [0, 63]);
    // On a field, each command steers the piece in a slot chosen from its tick, so every piece gets commands.
    const withSlots = (sch: Schedule): Schedule =>
      panels === 1
        ? sch
        : sch.map(({ at, cmd }) => ({ at, cmd: cmd.type === "resign" ? cmd : { ...cmd, piece: at % panels } }));
    fc.assert(
      fc.property(
        fc.oneof(
          fc.integer({ min: 0, max: 100000 }).map((seed) => generateMatchBoard(rules, seed)),
          fc.constant(panels === 1 ? open : combinePanels(Array(panels).fill(open), 0, "test")),
        ),
        busySchedule,
        busySchedule,
        (board, s0, s1) => {
          playMirroredPair(rules, board, withSlots(s0), withSlots(s1), 1000);
        },
      ),
      { numRuns: 25 },
    );
  });

  it("holds under the keep-straight junction rule", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 100000 }), schedule(600, 60), schedule(600, 60), (seed, s0, s1) => {
        playMirroredPair(MICRO_STRAIGHT_RULES_V0_1, generateBoard(seed), s0, s1, 700);
      }),
      { numRuns: 100 },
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
    run(s, 4 * T, [[move(Dir.E)], []]); // Blue owns 0..4
    expect(s.dominance.player).toBe(0);
    run(s, 4 * T, [[move(Dir.W)], []]); // Blue returns to 0
    run(s, 3 * T, [[], [move(Dir.W)]]); // Amber reclaims 4
    expect(s.owner[4]).toBe(1);
    expect(s.dominance.player).toBeNull();
  });

  it("resignation at tick zero is a recorded step that ends the match", () => {
    const s = createMatch(MICRO_RULES_V0_1, corridor(8, [0, 7]));
    stepMatch(s, [[{ type: "resign" }], []]);
    expect(s.result).toMatchObject({ winner: 1, reason: "resignation", tick: 1 });
    expect(s.tick).toBe(1);
  });

  it("simultaneous resignation is a draw, whatever the processing order", () => {
    const s = createMatch(MICRO_RULES_V0_1, corridor(8, [0, 7]));
    stepMatch(s, [[{ type: "resign" }], [{ type: "resign" }]]);
    expect(s.result).toMatchObject({ winner: null, reason: "resignation" });
  });

  it("no movement command is applied in the batch that resigns", () => {
    const s = createMatch(MICRO_RULES_V0_1, corridor(8, [0, 7]));
    const before = canonicalState(s);
    stepMatch(s, [[move(Dir.E), { type: "resign" }], [move(Dir.W)]]);
    expect(s.pieces.map((p) => p.heading)).toEqual([null, null]);
    expect(s.stats[0].commands + s.stats[1].commands).toBe(0);
    expect(canonicalState(s).split(";").slice(3, 8)).toEqual(before.split(";").slice(3, 8));
  });

  it("nothing changes after a result", () => {
    const s = createMatch(MICRO_RULES_V0_1, corridor(8, [0, 7]));
    run(s, T + 2, [[move(Dir.E)], [move(Dir.W)]]);
    stepMatch(s, [[], [{ type: "resign" }]]);
    const frozen = canonicalState(s);
    run(s, 50, [[move(Dir.W)], [move(Dir.E)]]);
    stepMatch(s, [[{ type: "resign" }], []]);
    expect(canonicalState(s)).toBe(frozen);
  });

  it("untimed matches keep running under sustained movement", () => {
    // 64 squares can never be held while the opponent stands on one, so dominance cannot end it.
    const rules = { ...MICRO_RULES_V0_1, durationTicks: null, dominanceCells: 64 };
    const s = createMatch(rules, generateBoard(1));
    const dirs = [Dir.N, Dir.E, Dir.S, Dir.W];
    for (let t = 0; t < 20000; t++) {
      const k = t % 37 === 0 ? (t / 37) % 4 : -1;
      stepMatch(s, k < 0 ? NONE : [[move(dirs[k]!)], [move(dirs[(k + 1) % 4]!)]]);
    }
    expect(s.result).toBeNull();
    expect(s.tick).toBe(20000);
    expect(s.stats[0].traversals + s.stats[1].traversals).toBeGreaterThan(1000);
  });

  it("a match can choose its own time limit without changing the ruleset", () => {
    const board = generateBoard(3);
    const short = createMatchStrict(MICRO_RULES_V0_1, board, { durationTicks: 50 });
    expect(short.rules).toBe(MICRO_RULES_V0_1);
    expect(remainingTicks(short)).toBe(50);
    run(short, 60);
    expect(short.result).toMatchObject({ reason: "time", tick: 50 });
    const untimed = createMatchStrict(MICRO_RULES_V0_1, board, { durationTicks: null });
    run(untimed, (MICRO_RULES_V0_1.durationTicks as number) + 10);
    expect(untimed.result).toBeNull();
    expect(remainingTicks(untimed)).toBeNull();
    expect(createMatchStrict(MICRO_RULES_V0_1, board).durationTicks).toBe(MICRO_RULES_V0_1.durationTicks);
  });

  it("the time limit is part of the canonical state, and the default leaves it unchanged", () => {
    const board = generateBoard(3);
    const base = canonicalState(createMatchStrict(MICRO_RULES_V0_1, board));
    expect(canonicalState(createMatchStrict(MICRO_RULES_V0_1, board, { durationTicks: 6000 }))).toBe(base);
    expect(canonicalState(createMatchStrict(MICRO_RULES_V0_1, board, { durationTicks: 9000 }))).not.toBe(base);
    expect(canonicalState(createMatchStrict(MICRO_RULES_V0_1, board, { durationTicks: null }))).not.toBe(base);
  });

  it("rejects invalid time limits", () => {
    const board = generateBoard(3);
    for (const d of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])
      expect(() => createMatchStrict(MICRO_RULES_V0_1, board, { durationTicks: d })).toThrow(RangeError);
  });

  it("rejects rulesets that do not fit the board", () => {
    expect(() => createMatchStrict(MICRO_RULES_V0_1, generateBoard(5, { width: 6, height: 6 }))).toThrow(/dominance/);
    expect(() => createMatchStrict({ ...MICRO_RULES_V0_1, dominanceCells: 32 }, generateBoard(5))).toThrow();
    expect(() => createMatchStrict({ ...MICRO_RULES_V0_1, traversalTicks: 0 }, generateBoard(5))).toThrow();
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
});

describe("experimental anti-snowball rules", () => {
  // Corridor 0..7: Blue at 0, Amber at 7. Blue claims 1..3 then steps back to 0; Amber raids westward.
  function setup(rules: ArcadeRules, waitTicks: number) {
    const s = createMatch({ ...rules, durationTicks: null }, corridor(8, [0, 7]));
    run(s, 3 * T, [[move(Dir.E)], []]); // Blue owns 0..3, standing on 3
    run(s, 3 * T, [[move(Dir.W)], []]); // back to 0
    run(s, waitTicks, NONE);
    return s;
  }

  it("fortified squares take two passes to steal; the owner repairs a breach", () => {
    const s = setup(MICRO_FORTIFY_RULES_V0_1, 120);
    expect(squareStatus(s, 1, 3)).toBe("fortified");
    run(s, 4 * T, [[], [move(Dir.W)]]); // Amber 7 -> 3: squares 6..4 neutral, 3 is fortified
    expect(s.owner[3]).toBe(0);
    expect(s.breach[3]).toBe(1);
    expect(squareStatus(s, 1, 3)).toBe("breached-by-me");
    run(s, T, [[], [move(Dir.E)]]); // step off to 4
    run(s, T, [[], [move(Dir.W)]]); // second pass flips it
    expect(s.owner[3]).toBe(1);
    expect(s.breach[3]).toBe(NEUTRAL);
    checkInvariants(s);
  });

  it("an owner passing through repairs a breached square", () => {
    const s = setup(MICRO_FORTIFY_RULES_V0_1, 120);
    run(s, 4 * T, [[], [move(Dir.W)]]); // Amber breaches 3 and stands on it
    run(s, T, [[], [move(Dir.E)]]); // Amber steps back to 4
    run(s, 3 * T, [[move(Dir.E)], []]); // Blue walks 0 -> 3
    expect(s.pieces[0]!.cell).toBe(3);
    expect(s.breach[3]).toBe(NEUTRAL);
    expect(s.owner[3]).toBe(0);
  });

  it("squares are not fortified before the holding time", () => {
    const s = setup(MICRO_FORTIFY_RULES_V0_1, 0);
    run(s, 4 * T, [[], [move(Dir.W)]]);
    expect(s.owner[3]).toBe(1);
  });

  it("fresh claims are shielded, then become stealable", () => {
    const s = createMatch({ ...MICRO_SHIELD_RULES_V0_1, durationTicks: null }, corridor(4, [0, 3]));
    run(s, T, [[move(Dir.E)], []]); // Blue claims 1 at tick T-1
    run(s, T, [[move(Dir.W)], [move(Dir.W)]]); // Amber claims 2, Blue back to 0
    run(s, T, [[], [move(Dir.W)]]); // Amber enters 1 within 1.5 s of Blue's claim
    expect(s.pieces[1]!.cell).toBe(1);
    expect(s.owner[1]).toBe(0);
    expect(squareStatus(s, 1, 1)).toBe("shielded");
    run(s, 80, NONE);
    expect(squareStatus(s, 1, 1)).toBe("enemy");
  });

  it("moving onto enemy ground is slower", () => {
    const s = createMatch({ ...MICRO_SLOWRAID_RULES_V0_1, durationTicks: null }, corridor(3, [0, 2]));
    s.owner[1] = 1;
    s.counts[1]++;
    run(s, T, [[move(Dir.E)], []]);
    expect(s.pieces[0]!.cell).toBe(0);
    run(s, MICRO_SLOWRAID_RULES_V0_1.enemyExtraTicks!, NONE);
    expect(s.pieces[0]!.cell).toBe(1);
    expect(s.owner[1]).toBe(0);
  });

  it("mirrored inputs give mirrored outcomes with all rules combined (property)", () => {
    const dirs = [Dir.N, Dir.E, Dir.S, Dir.W] as const;
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 100000 }),
        fc.array(fc.record({ at: fc.integer({ min: 0, max: 600 }), d: fc.constantFrom(...dirs) }), { maxLength: 60 }),
        (seed, plan) => {
          const s = createMatch(MICRO_ANTISNOWBALL_RULES_V0_1, generateBoard(seed));
          for (let t = 0; t < 600 && !s.result; t++) {
            const ds = plan.filter((p) => p.at === t).map((p) => p.d);
            stepMatch(s, [ds.map(move), ds.map((d) => move(rotate180(d)))]);
            if (s.counts[0] !== s.counts[1]) throw new Error(`asymmetric counts at tick ${t}`);
            checkInvariants(s);
          }
          for (let c = 0; c < 64; c++) {
            const b = s.breach[c]!;
            const rb = s.breach[rotateCell180(s.board, c)]!;
            if (b === NEUTRAL ? rb !== NEUTRAL : rb !== 1 - b) throw new Error("asymmetric breaches");
          }
        },
      ),
      { numRuns: 100 },
    );
  });
});

describe("experimental decision-density rules", () => {
  const GRACE = RULESETS["micro-grace@0.2.0"]!;
  const QUEUE2 = RULESETS["micro-queue2@0.1.0"]!;
  const G = GRACE.junctionGraceTicks!;

  it("holds a piece at a junction for the grace period, then takes the turn given during it", () => {
    const s = createMatch(GRACE, fullGrid(4, 4, [0, 15]));
    run(s, T, [[move(Dir.E)], []]); // arrives at the junction (1,0) on tick T
    expect(s.pieces[0]!).toMatchObject({ cell: 1, heading: null, grace: G });
    run(s, 3, NONE);
    stepMatch(s, [[move(Dir.S)], []]); // a quick decision is queued, not applied
    expect(s.pieces[0]!).toMatchObject({ cell: 1, heading: null, buffered: Dir.S });
    run(s, G - 5, NONE);
    expect(s.pieces[0]!.heading).toBeNull();
    stepMatch(s, NONE); // the hold ends: the turn lands now
    expect(s.pieces[0]!).toMatchObject({ heading: Dir.S, grace: 0, buffered: null });
  });

  it("makes every reaction faster than the hold equivalent", () => {
    const leaveTick = (reaction: number) => {
      const s = createMatch(GRACE, fullGrid(4, 4, [0, 15]));
      run(s, T, [[move(Dir.E)], []]);
      run(s, reaction, NONE);
      stepMatch(s, [[move(Dir.S)], []]);
      while (s.pieces[0]!.cell === 1) stepMatch(s, NONE);
      return s.tick;
    };
    expect(leaveTick(1)).toBe(leaveTick(G - 3));
    expect(leaveTick(G + 4)).toBeGreaterThan(leaveTick(1));
  });

  it("stop withdraws a turn given during the hold but does not shorten it", () => {
    const enterTick = (cmds: Command[][]) => {
      const s = createMatch(GRACE, fullGrid(4, 4, [0, 15]));
      run(s, T, [[move(Dir.E)], []]);
      for (const c of cmds) stepMatch(s, [c, []]);
      while (s.pieces[0]!.cell === 1) stepMatch(s, NONE);
      return s.tick;
    };
    const turnOnly = enterTick([[move(Dir.S)]]);
    expect(enterTick([[{ type: "stop" }], [move(Dir.S)]])).toBe(turnOnly);
    expect(enterTick([[move(Dir.S)], [{ type: "stop" }], [move(Dir.S)]])).toBe(turnOnly);
    const s = createMatch(GRACE, fullGrid(4, 4, [0, 15]));
    run(s, T, [[move(Dir.E)], []]);
    stepMatch(s, [[move(Dir.S)], []]);
    stepMatch(s, [[{ type: "stop" }], []]);
    expect(s.pieces[0]!).toMatchObject({ heading: null, buffered: null, grace: G - 2 });
  });

  it("delays a turn given on the first hold tick by exactly the hold length", () => {
    // Reference: the same decision under the standard rules, where a stopped piece moves at once.
    const enterTick = (rules: ArcadeRules) => {
      const s = createMatch(rules, fullGrid(4, 4, [0, 15]));
      run(s, T, [[move(Dir.E)], []]);
      expect(s.pieces[0]!).toMatchObject({ cell: 1, heading: null });
      stepMatch(s, [[move(Dir.S)], []]);
      while (s.pieces[0]!.cell === 1) stepMatch(s, NONE);
      return s.tick;
    };
    expect(enterTick(GRACE)).toBe(enterTick(MICRO_RULES_V0_1) + G);
  });

  it("becomes an ordinary stop when the hold ends with no turn", () => {
    const s = createMatch(GRACE, fullGrid(4, 4, [0, 15]));
    run(s, T + G + 2, [[move(Dir.E)], []]);
    expect(s.pieces[0]!).toMatchObject({ cell: 1, heading: null, grace: 0 });
    stepMatch(s, [[move(Dir.S)], []]);
    expect(s.pieces[0]!.heading).toBe(Dir.S); // immediate, as usual
  });

  it("queues turns for the next two junctions", () => {
    const s = createMatch(QUEUE2, fullGrid(4, 4, [0, 15]));
    stepMatch(s, [[move(Dir.E)], []]);
    stepMatch(s, [[move(Dir.S)], []]);
    stepMatch(s, [[move(Dir.E)], []]);
    expect(s.pieces[0]!).toMatchObject({ buffered: Dir.S, queued: Dir.E });
    run(s, 3 * T, NONE);
    expect(s.pieces[0]!.cell).toBe(6); // (1,0) south to (1,1), then east to (2,1)
  });

  it("keeps a single-slot buffer under the standard rules", () => {
    const s = createMatch(MICRO_RULES_V0_1, fullGrid(4, 4, [0, 15]));
    stepMatch(s, [[move(Dir.E)], []]);
    stepMatch(s, [[move(Dir.S)], []]);
    stepMatch(s, [[move(Dir.E)], []]);
    expect(s.pieces[0]!).toMatchObject({ buffered: Dir.E, queued: null });
  });

  it("chains turns for up to four junctions under turnQueue 4", () => {
    const CHAIN: ArcadeRules = {
      ...MICRO_RULES_V0_1,
      id: "test-chain",
      version: "0.0.0",
      traversalTicks: 50,
      turnQueue: 4,
    };
    const s = createMatch(CHAIN, fullGrid(5, 5, [0, 24]));
    for (const d of [Dir.E, Dir.S, Dir.E, Dir.S, Dir.E]) stepMatch(s, [[move(d)], []]);
    expect(s.pieces[0]!).toMatchObject({ buffered: Dir.S, queued: Dir.E, later: [Dir.S, Dir.E] });
    // Full: a fifth turn replaces the last one.
    stepMatch(s, [[move(Dir.S)], []]);
    expect(s.pieces[0]!.later).toEqual([Dir.S, Dir.S]);
    run(s, 600, NONE);
    // (0,0) east to (1,0), south to (1,1), east to (2,1), south to (2,2), south to (2,3), then stops for a decision.
    expect(s.pieces[0]!).toMatchObject({ cell: 17, heading: null, buffered: null, queued: null, later: [] });
  });

  it("clears the whole chain on stop and on reversal", () => {
    const CHAIN: ArcadeRules = {
      ...MICRO_RULES_V0_1,
      id: "test-chain",
      version: "0.0.0",
      traversalTicks: 50,
      turnQueue: 4,
    };
    const s = createMatch(CHAIN, fullGrid(5, 5, [0, 24]));
    const chainUp = () => {
      stepMatch(s, [[move(Dir.E)], []]);
      run(s, 20, NONE); // sliding east from the corner toward (1,0)
      for (const d of [Dir.S, Dir.E, Dir.S, Dir.E]) stepMatch(s, [[move(d)], []]);
      expect(s.pieces[0]!).toMatchObject({ heading: Dir.E, buffered: Dir.S, queued: Dir.E, later: [Dir.S, Dir.E] });
    };
    chainUp();
    stepMatch(s, [[{ type: "stop" }], []]);
    expect(s.pieces[0]!).toMatchObject({ heading: null, buffered: null, queued: null, later: [] });
    chainUp();
    stepMatch(s, [[move(Dir.W)], []]); // reversal (back into the corner, where it then stops)
    expect(s.pieces[0]!).toMatchObject({ buffered: null, queued: null, later: [] });
    expect(s.pieces[0]!.heading).not.toBe(Dir.E);
  });

  it("reports a skipped turn and an immediate reversal as events", () => {
    const s = createMatch(MICRO_RULES_V0_1, fullGrid(4, 4, [0, 15]));
    stepMatch(s, [[move(Dir.E)], []]);
    stepMatch(s, [[move(Dir.N)], []]); // (1,0) has no north exit
    let skipped = false;
    for (let t = 0; t < 2 * T && !skipped; t++) {
      stepMatch(s, [[], []]);
      skipped = s.events.some((e) => e.type === "skipped" && e.cell === 1 && e.dir === Dir.N && e.piece === 0);
    }
    expect(skipped).toBe(true);
    stepMatch(s, [[move(Dir.E)], []]);
    run(s, 2, NONE);
    stepMatch(s, [[move(Dir.W)], []]);
    expect(s.events).toContainEqual({ type: "reversed", piece: 0, cell: s.pieces[0]!.cell });
  });

  it("reports no skip when the queued turn is taken", () => {
    const s = createMatch(MICRO_RULES_V0_1, fullGrid(4, 4, [0, 15]));
    stepMatch(s, [[move(Dir.E)], []]);
    stepMatch(s, [[move(Dir.S)], []]);
    for (let t = 0; t < 3 * T; t++) {
      stepMatch(s, [[], []]);
      expect(s.events.some((e) => e.type === "skipped")).toBe(false);
    }
  });

  it("drops the queue when the first queued turn cannot be taken", () => {
    const s = createMatch(QUEUE2, fullGrid(4, 4, [0, 15]));
    stepMatch(s, [[move(Dir.E)], []]);
    stepMatch(s, [[move(Dir.N)], []]); // no north exit at (1,0)
    stepMatch(s, [[move(Dir.E)], []]);
    run(s, 2 * T, NONE);
    expect(s.pieces[0]!).toMatchObject({ cell: 1, heading: null, buffered: null, queued: null });
  });
});

describe("experimental speed ramp by plateau", () => {
  it("uses each plateau's speed for both pieces and never the standard speed", () => {
    const s = createMatch(MICRO_RAMP_RULES_V0_1, corridor(12, [0, 11]));
    expect(traversalTicksNow(s)).toBe(12);
    // A square takes 12 ticks in plateau I.
    run(s, 11, [[move(Dir.E)], [move(Dir.W)]]);
    expect(s.pieces[0]!.cell).toBe(0);
    run(s, 1);
    expect(s.pieces[0]!.cell).toBe(1);
    expect(s.pieces[1]!.cell).toBe(10);
    // Plateau VI (800 combined traversals) runs at 8 ticks for both pieces.
    s.stats[0].traversals = 400;
    s.stats[1].traversals = 400;
    expect(plateau(s)).toBe(5);
    expect(traversalTicksNow(s)).toBe(8);
    const [c0, c1] = [s.pieces[0]!.cell, s.pieces[1]!.cell];
    run(s, 8);
    expect(s.pieces[0]!.cell).toBe(c0 + 1);
    expect(s.pieces[1]!.cell).toBe(c1 - 1);
    expect(Math.min(...(MICRO_RAMP_RULES_V0_1.plateauTraversalTicks as number[]))).toBeGreaterThan(T);
  });

  it("rejects a ramp without one positive entry per plateau", () => {
    const board = generateBoard(5);
    expect(compatibilityProblems({ ...MICRO_RAMP_RULES_V0_1, plateauTraversalTicks: [12, 10] }, board)).toContain(
      "plateauTraversalTicks needs one positive integer per plateau",
    );
    const zero = [12, 12, 11, 10, 9, 8, 8, 0];
    expect(compatibilityProblems({ ...MICRO_RAMP_RULES_V0_1, plateauTraversalTicks: zero }, board)).not.toEqual([]);
  });

  it("leaves the canonical state of rulesets without a ramp unchanged", () => {
    expect(canonicalState(createMatch(MICRO_RULES_V0_1, generateBoard(5)))).not.toContain("ramp");
    expect(canonicalState(createMatch(MICRO_RAMP_RULES_V0_1, generateBoard(5)))).toContain("ramp12,12,11");
  });
});

describe("ten timed plateaus (decision 0022)", () => {
  const TIMED = RULESETS["micro-ramp@0.3.0"]!;

  it("splits a timed match into ten equal plateaus, each with its own speed", () => {
    const s = createMatchStrict(TIMED, generateBoard(5), { durationTicks: 3000 }); // one minute
    const at = (tick: number) => {
      s.tick = tick;
      return [plateau(s), traversalTicksNow(s)];
    };
    expect(at(0)).toEqual([0, 15]);
    expect(at(299)).toEqual([0, 15]);
    expect(at(300)).toEqual([1, 13]);
    expect(at(1500)).toEqual([5, 7]);
    expect(at(2700)).toEqual([9, 3]);
    expect(at(2999)).toEqual([9, 3]);
    // Traversals do not move a timed plateau.
    s.tick = 0;
    s.stats[0].traversals = 5000;
    expect(plateau(s)).toBe(0);
  });

  it("scales with the time limit and climbs every 6 min when untimed", () => {
    const five = createMatchStrict(TIMED, generateBoard(5), { durationTicks: 15000 });
    five.tick = 1499;
    expect(plateau(five)).toBe(0);
    five.tick = 1500;
    expect(plateau(five)).toBe(1);
    const untimed = createMatchStrict(TIMED, generateBoard(5), { durationTicks: null });
    untimed.tick = 17999;
    expect(plateau(untimed)).toBe(0);
    untimed.tick = 18000;
    expect(plateau(untimed)).toBe(1);
    untimed.tick = 1_000_000;
    expect(plateau(untimed)).toBe(9);
  });

  it("moves both pieces at the new speed once the plateau changes", () => {
    const s = createMatchStrict({ ...TIMED, dominanceCells: 10 }, corridor(12, [0, 11]), { durationTicks: 3000 });
    s.tick = 2700; // plateau X: 3 ticks per square
    run(s, 3, [[move(Dir.E)], [move(Dir.W)]]);
    expect(s.pieces[0]!.cell).toBe(1);
    expect(s.pieces[1]!.cell).toBe(10);
  });

  it("needs one speed per timed plateau and records the timing in the canonical state", () => {
    const board = generateBoard(5);
    expect(compatibilityProblems({ ...TIMED, plateauTraversalTicks: [15, 13, 11, 9, 8, 7, 6, 5] }, board)).toContain(
      "plateauTraversalTicks needs one positive integer per plateau",
    );
    expect(compatibilityProblems({ ...TIMED, timedPlateaus: { count: 11, untimedTicks: 600 } }, board)).not.toEqual([]);
    expect(compatibilityProblems(TIMED, board)).toEqual([]);
    expect(canonicalState(createMatch(TIMED, board))).toContain("timed10,18000");
    expect(canonicalState(createMatch(MICRO_RULES_V0_1, board))).not.toContain("timed");
  });
});

describe("terminal ordering (review addendum regression)", () => {
  it("dominance that qualifies on the final timed tick wins by dominance, not on time", () => {
    const rules = { ...MICRO_RULES_V0_1, dominanceCells: 5, dominanceTicks: 3 };
    const s = createMatchStrict(rules, corridor(8, [0, 7]), { durationTicks: 50 });
    // Blue owns five of eight squares and has held dominance for two ticks; the next tick is the last.
    for (let c = 0; c < 5; c++) s.owner[c] = 0;
    s.owner[7] = 1;
    s.counts = [5, 1];
    s.dominance = { player: 0, ticks: 2 };
    while (s.tick < 49) s.tick++;
    stepMatch(s, NONE);
    expect(s.tick).toBe(50);
    expect(s.result?.reason).toBe("dominance");
    expect(s.result?.winner).toBe(0);
  });
});

describe("directed simultaneous territory cases, mirrored every tick (review 3, M6)", () => {
  // 4x4 open grid, Blue home 0, Amber home 15 (cell c mirrors to 15 - c). Blue runs east to 2 then south through
  // 6, 10 into Amber's trail at 14; Amber does the mirror image into Blue's trail at 1, on the same tick.
  const board = fullGrid(4, 4, [0, 15]);
  const schedule = (first: Direction, second: Direction): Schedule => [
    ...Array.from({ length: 7 }, (_, at) => ({ at, cmd: move(first) })),
    ...Array.from({ length: 60 }, (_, i) => ({ at: 7 + i, cmd: move(second) })),
  ];
  const cyan = schedule(Dir.E, Dir.S);
  const amber = schedule(Dir.W, Dir.N);

  for (const key of [
    "micro-trail@0.1.0",
    "micro-trail-revert@0.1.0",
    "micro-trail-steal@0.1.0",
    "micro-supply-delay@0.1.0",
    "micro-supply@0.1.0",
    "micro-enclose-all@0.1.0",
  ]) {
    it(`${key}: crossing into each other's territory on the same tick stays mirror-exact`, () => {
      const rules = RULESETS[key]!;
      const a = playMirroredPair(rules, board, cyan, amber, 60);
      // Both pieces reached the other's side.
      expect(a.pieces[0]!.cell).toBe(14);
      expect(a.pieces[1]!.cell).toBe(1);
      // Under open trails both trails were cut on the same tick: Blue no longer holds square 2, nor Amber 13.
      if (key.startsWith("micro-trail")) expect([a.owner[2] === 0, a.owner[13] === 1]).toEqual([false, false]);
    });
  }
});
