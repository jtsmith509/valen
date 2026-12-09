import { describe, expect, it } from "vitest";
import {
  type ArcadeRules,
  type Command,
  cellCount,
  createMatch,
  Dir,
  dominanceCellsFor,
  getRuleset,
  guardedCells,
  stepMatch,
} from "../src/index.js";
import { corridor } from "./helpers.js";

const fit = (r: ArcadeRules, cells: number) => ({ ...r, dominanceCells: dominanceCellsFor(cells) });

describe("guard zone (micro-guard)", () => {
  it("is registered at radius 1 and 2", () => {
    expect(getRuleset("micro-guard@0.1.0")?.guardRadius).toBe(1);
    expect(getRuleset("micro-guard2@0.1.0")?.guardRadius).toBe(2);
  });

  it("guards the squares within the radius along paths, around the piece", () => {
    const b = corridor(8, [0, 5]);
    const s = createMatch(fit(getRuleset("micro-guard@0.1.0") as ArcadeRules, cellCount(b)), b);
    expect(guardedCells(s, 1)).toEqual([4, 5, 6]);
  });

  it("an opponent cannot take your squares next to your piece, but takes the rest", () => {
    const b = corridor(8, [0, 5]);
    const s = createMatch(fit(getRuleset("micro-guard@0.1.0") as ArcadeRules, cellCount(b)), b);
    for (const c of [3, 4, 6]) {
      s.owner[c] = 1;
      s.counts[1]++;
    }
    stepMatch(s, [[{ type: "move", dir: Dir.E }], []]);
    for (let i = 0; i < 40; i++) stepMatch(s, [[], []] as [Command[], Command[]]);
    expect(s.owner.slice(0, 7)).toEqual([0, 0, 0, 0, 1, 1, 1]);
    expect(s.pieces[0]?.cell).toBe(4); // it can enter the guarded square, just not take it
    expect(s.events.some((e) => e.type === "blocked") || s.pieces[0]?.heading === null).toBe(true);
  });

  it("neutral squares near the opposing piece can still be claimed", () => {
    const b = corridor(8, [0, 5]);
    const s = createMatch(fit(getRuleset("micro-guard@0.1.0") as ArcadeRules, cellCount(b)), b);
    stepMatch(s, [[{ type: "move", dir: Dir.E }], []]);
    for (let i = 0; i < 40; i++) stepMatch(s, [[], []] as [Command[], Command[]]);
    expect(s.owner[4]).toBe(0);
  });

  it("is judged from where the pieces were before the tick's moves, the same for both players", () => {
    const b = corridor(8, [2, 5]);
    const s = createMatch(fit(getRuleset("micro-guard@0.1.0") as ArcadeRules, cellCount(b)), b);
    s.owner[3] = 1;
    s.owner[4] = 0;
    s.counts[0]++;
    s.counts[1]++;
    // Cyan heads for 3 (Amber's, two steps from Amber), Amber for 4 (Cyan's, two steps from Cyan).
    stepMatch(s, [[{ type: "move", dir: Dir.E }], [{ type: "move", dir: Dir.W }]]);
    for (let i = 0; i < 5; i++) stepMatch(s, [[], []] as [Command[], Command[]]);
    expect(s.pieces[0]?.cell).toBe(3);
    expect(s.pieces[1]?.cell).toBe(4);
    // Before the move each target was two steps from its owner's piece: unguarded, so both are taken.
    expect(s.owner[3]).toBe(0);
    expect(s.owner[4]).toBe(1);
  });
});
