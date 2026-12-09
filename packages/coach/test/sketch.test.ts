import { connected } from "@valen/engine";
import { describe, expect, it } from "vitest";
import { sketchBoard } from "../src/sketch.js";

describe("sketchBoard", () => {
  it("reads squares, links and marks", () => {
    const { board, marks, amberHidden } = sketchBoard(["C-o-*", "|    ", "a . x"]);
    expect([board.width, board.height]).toEqual([3, 2]);
    expect(board.starts).toEqual([0, 5]);
    expect(amberHidden).toBe(true);
    expect(marks.star).toEqual([2]);
    expect(marks.amber).toEqual([3]);
    expect(connected(board, 0, 2)).toBe(true); // C east
    expect(connected(board, 1, 8)).toBe(true); // reciprocal
    expect(connected(board, 0, 4)).toBe(true); // C south
    expect(connected(board, 3, 1)).toBe(true);
    expect(connected(board, 1, 4)).toBe(false);
    expect(board.masks[5]).toBe(0); // hidden Amber has no paths
  });

  it("rejects a sketch without both starts", () => {
    expect(() => sketchBoard(["o-o"])).toThrow(/C and an A/);
  });
});
