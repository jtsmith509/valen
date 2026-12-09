import { describe, expect, it } from "vitest";
import {
  type ArcadeRules,
  type ArcadeState,
  type Board,
  type Command,
  cellCount,
  createMatch as createMatchStrict,
  Dir,
  type Direction,
  dominanceCellsFor,
  enclosedCells,
  MICRO_ENCLOSE_ALL_RULES_V0_1,
  MICRO_ENCLOSE_RULES_V0_1,
  MICRO_SUPPLY_DELAY_RULES_V0_1,
  MICRO_SUPPLY_PIECE_RULES_V0_1,
  MICRO_SUPPLY_RULES_V0_1,
  MICRO_TRAIL_REVERT_RULES_V0_1,
  MICRO_TRAIL_RULES_V0_1,
  MICRO_TRAIL_STEAL_RULES_V0_1,
  NEUTRAL,
  stepMatch,
  unsuppliedCells,
} from "../src/index.js";
import { makeBoard } from "./helpers.js";

const N = NEUTRAL;
const move = (dir: Direction): Command => ({ type: "move", dir });

function createMatch(rules: ArcadeRules, board: Board): ArcadeState {
  return createMatchStrict({ ...rules, dominanceCells: dominanceCellsFor(cellCount(board)) }, board);
}

/**
 * 7x2 test board: a corridor along row 1 (cells 7..13) with a one-square spur up from cell 10 to cell 3.
 * Cyan starts at 7 (west end). Amber starts at `amber`.
 */
function tBoard(amber: number): Board {
  const edges: Array<[number, number, Direction]> = [[3, 0, Dir.S]];
  for (let x = 0; x < 6; x++) edges.push([x, 1, Dir.E]);
  return makeBoard(7, 2, edges, [7, amber]);
}

/** Hold a direction for one player for `ticks` ticks (re-sent each tick so it carries through junctions). */
function hold(s: ArcadeState, player: 0 | 1, dir: Direction, ticks: number) {
  for (let t = 0; t < ticks && !s.result; t++) {
    const inputs: [Command[], Command[]] = [[], []];
    inputs[player].push(move(dir));
    stepMatch(s, inputs);
  }
}

/** Cyan runs east from home to the far end (cells 8..13), then Amber steps down from the spur into cell 10. */
function cutScenario(rules: ArcadeRules, setup?: (s: ArcadeState) => void): ArcadeState {
  const s = createMatch(rules, tBoard(3));
  setup?.(s);
  hold(s, 0, Dir.E, 6 * 6 + 4);
  expect(s.pieces[0]!.cell).toBe(13);
  hold(s, 1, Dir.S, 6 + 2);
  expect(s.pieces[1]!.cell).toBe(10);
  return s;
}

const owners = (s: ArcadeState, cells: number[]) => cells.map((c) => s.owner[c]);
function consistent(s: ArcadeState) {
  const tally = [0, 0];
  for (const o of s.owner) if (o !== N) tally[o]!++;
  expect(tally).toEqual(s.counts);
}

describe("supply lines", () => {
  it("squares cut off from home turn neutral", () => {
    const s = cutScenario(MICRO_SUPPLY_RULES_V0_1);
    expect(owners(s, [7, 8, 9])).toEqual([0, 0, 0]);
    expect(s.owner[10]).toBe(1);
    expect(owners(s, [11, 12, 13])).toEqual([N, N, N]);
    consistent(s);
  });

  it("with the piece as an anchor, squares linked to the piece survive", () => {
    const s = cutScenario(MICRO_SUPPLY_PIECE_RULES_V0_1);
    expect(owners(s, [11, 12, 13])).toEqual([0, 0, 0]);
    consistent(s);
  });

  it("with a delay, cut squares last until the delay runs out", () => {
    const s = cutScenario(MICRO_SUPPLY_DELAY_RULES_V0_1);
    expect(owners(s, [11, 12, 13])).toEqual([0, 0, 0]);
    for (let t = 0; t < 50; t++) stepMatch(s, [[], []]);
    expect(owners(s, [11, 12, 13])).toEqual([N, N, N]);
    consistent(s);
  });

  it("home squares cannot be taken", () => {
    const s = cutScenario(MICRO_SUPPLY_RULES_V0_1);
    hold(s, 1, Dir.W, 6 * 3 + 2); // Amber runs on to Cyan's empty home square
    expect(s.pieces[1]!.cell).toBe(7);
    expect(owners(s, [7, 8, 9])).toEqual([0, 1, 1]);
    consistent(s);
  });

  it("unsuppliedCells finds owned squares with no own path to an anchor", () => {
    const b = tBoard(3);
    const owner = new Array<number>(14).fill(N);
    for (const c of [7, 8, 9, 11, 12]) owner[c] = 0;
    expect(unsuppliedCells(b, owner, 0, [7])).toEqual([11, 12]);
    expect(unsuppliedCells(b, owner, 0, [7, 12])).toEqual([]);
  });
});

describe("open trails", () => {
  it("a cut trail is lost to neutral", () => {
    const s = cutScenario(MICRO_TRAIL_RULES_V0_1);
    expect(owners(s, [7, 8, 9, 11, 12, 13])).toEqual([0, N, N, N, N, N]);
    expect(s.owner[10]).toBe(1);
    consistent(s);
  });

  it("the cutter takes the trail", () => {
    const s = cutScenario(MICRO_TRAIL_STEAL_RULES_V0_1);
    expect(owners(s, [7, 8, 9, 10, 11, 12, 13])).toEqual([0, 1, 1, 1, 1, 1, 1]);
    consistent(s);
  });

  it("a reverted trail gives squares back to their previous owner", () => {
    const s = cutScenario(MICRO_TRAIL_REVERT_RULES_V0_1, (st) => {
      st.owner[12] = 1; // an Amber square on Cyan's route
      st.counts[1]++;
    });
    expect(owners(s, [8, 9, 11, 12, 13])).toEqual([N, N, N, 1, N]);
    consistent(s);
  });

  it("returning to a banked square of your own makes the trail safe", () => {
    const s = createMatch(MICRO_TRAIL_RULES_V0_1, tBoard(3));
    hold(s, 0, Dir.E, 6 * 3 + 2); // out to 10 (stops at the junction)
    hold(s, 0, Dir.W, 6 * 3 + 2); // back home
    expect(s.pieces[0]!.cell).toBe(7);
    expect(s.provisional.every((p) => p === N)).toBe(true);
    hold(s, 1, Dir.S, 8); // Amber enters 10: no longer a trail, only that square changes hands
    expect(owners(s, [8, 9, 10])).toEqual([0, 0, 1]);
    consistent(s);
  });
});

describe("enclosure", () => {
  it("walling off a neutral square claims it", () => {
    const s = createMatch(MICRO_ENCLOSE_RULES_V0_1, tBoard(13));
    hold(s, 0, Dir.E, 6 * 3 + 2);
    expect(s.pieces[0]!.cell).toBe(10);
    expect(s.owner[3]).toBe(0); // the spur behind cell 10
    expect(s.owner[11]).toBe(N); // open to Amber's side
    consistent(s);
  });

  it("takes enemy squares only when the variant allows it", () => {
    for (const [rules, expected] of [
      [MICRO_ENCLOSE_RULES_V0_1, 1],
      [MICRO_ENCLOSE_ALL_RULES_V0_1, 0],
    ] as const) {
      const s = createMatch(rules, tBoard(13));
      s.owner[3] = 1;
      s.counts[1]++;
      hold(s, 0, Dir.E, 6 * 3 + 2);
      expect(s.owner[3]).toBe(expected);
      consistent(s);
    }
  });

  it("never encloses a group holding the opposing piece", () => {
    const b = tBoard(3);
    const owner = new Array<number>(14).fill(N);
    owner[10] = 0;
    owner[3] = 1;
    const rule = { maxCells: 12, takesEnemy: true };
    expect(enclosedCells(b, owner, 0, rule, [3])).not.toContain(3);
    expect(enclosedCells(b, owner, 0, rule, [13])).toContain(3);
  });
});
