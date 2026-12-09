import { createMatch, Dir, generateBoard, MICRO_RULES_V0_1, rotateCell180, stepMatch } from "@valen/engine";
import { describe, expect, it } from "vitest";
import { corridor } from "../../engine/test/helpers.js";
import { exposed, reachMap, reachTicks, targets } from "../src/index.js";
import { smallMatch } from "./helpers.js";

describe("reachTicks", () => {
  it("counts whole squares from a stopped piece along a corridor", () => {
    const s = smallMatch(corridor(8, [0, 7]));
    expect(reachTicks(s, 0)).toEqual([0, 6, 12, 18, 24, 30, 36, 42]);
    expect(reachTicks(s, 1)).toEqual([42, 36, 30, 24, 18, 12, 6, 0]);
  });

  it("credits progress already made toward the square ahead", () => {
    const s = smallMatch(corridor(8, [0, 7]));
    stepMatch(s, [[{ type: "move", dir: Dir.E }], []]);
    stepMatch(s, [[], []]);
    stepMatch(s, [[], []]);
    expect(s.pieces[0]?.progress).toBe(3);
    expect(reachTicks(s, 0)[1]).toBe(3);
    expect(reachTicks(s, 0)[2]).toBe(9);
  });
});

describe("reachMap", () => {
  it("splits a corridor at the middle with contested squares", () => {
    const s = smallMatch(corridor(8, [0, 7]));
    const m = reachMap(s);
    expect(m.slice(0, 3)).toEqual([0, 0, 0]);
    expect(m.slice(5)).toEqual([1, 1, 1]);
    // cells 3 and 4: 18 vs 24 ticks differ by exactly one square, so not contested
    expect(m[3]).toBe(0);
    expect(m[4]).toBe(1);
  });

  it("is mirror-symmetric at the start of a symmetric board", () => {
    const b = generateBoard(42);
    const s = createMatch(MICRO_RULES_V0_1, b);
    const m = reachMap(s);
    m.forEach((o, c) => {
      const mo = m[rotateCell180(b, c)];
      expect(o === "contested" ? mo : 1 - (o as number)).toBe(o === "contested" ? "contested" : mo);
    });
  });
});

describe("exposed and targets", () => {
  it("lists own squares the opponent reaches first and opponent squares this player reaches first", () => {
    const s = smallMatch(corridor(8, [0, 7]));
    s.owner[6] = 0; // a Cyan square deep in Amber's side
    s.owner[1] = 1; // an Amber square deep in Cyan's side
    expect(exposed(s, 0)).toEqual([6]);
    expect(targets(s, 0)).toEqual([1]);
    expect(exposed(s, 1)).toEqual([1]);
  });
});
