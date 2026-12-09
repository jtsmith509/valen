import { describe, expect, it } from "vitest";
import {
  type ArcadeRules,
  type Command,
  canonicalState,
  cellCount,
  createMatch,
  Dir,
  dominanceCellsFor,
  getRuleset,
  guardedCells,
  mirrorState,
  stepMatch,
} from "../src/index.js";
import { corridor } from "./helpers.js";

const NONE: [Command[], Command[]] = [[], []];
const fit = (key: string, cells: number) => {
  const r = getRuleset(key) as ArcadeRules;
  return { ...r, dominanceCells: dominanceCellsFor(cells) };
};

describe("stronger defence rules (search after decision 0014)", () => {
  it("registers guard3, guard-still, held and held-guard2", () => {
    expect(getRuleset("micro-guard3@0.1.0")?.guardRadius).toBe(3);
    expect(getRuleset("micro-guard-still@0.1.0")).toMatchObject({ guardRadius: 2, guardWhileStopped: true });
    expect(getRuleset("micro-held@0.1.0")?.scoring).toBe("held");
    expect(getRuleset("micro-held-guard2@0.1.0")).toMatchObject({ scoring: "held", guardRadius: 2 });
  });

  it("guard-still: a moving piece guards nothing, a stopped one guards its radius", () => {
    const b = corridor(8, [0, 5]);
    const s = createMatch(fit("micro-guard-still@0.1.0", cellCount(b)), b);
    expect(guardedCells(s, 1)).toEqual([3, 4, 5, 6, 7]);
    stepMatch(s, [[], [{ type: "move", dir: Dir.W }]]);
    expect(guardedCells(s, 1)).toEqual([]);
  });

  it("held scoring: the time result goes to the player with more square-ticks, not more squares at the end", () => {
    const b = corridor(8, [0, 7]);
    const s = createMatch(fit("micro-held@0.1.0", cellCount(b)), b, { durationTicks: 50 });
    s.owner[1] = 0;
    s.counts[0] = 2; // Blue holds 2 squares for most of the match
    for (let i = 0; i < 30; i++) stepMatch(s, NONE);
    expect(s.held).toEqual([60, 30]);
    // Amber now runs west and ends with more squares than Blue, but too late to catch up on held time.
    stepMatch(s, [[], [{ type: "move", dir: Dir.W }]]);
    while (!s.result) stepMatch(s, NONE);
    expect(s.counts[1]).toBeGreaterThan(s.counts[0]);
    expect(s.result.winner).toBe(0);
  });

  it("held scoring: held time is part of the canonical state and mirrors with the players", () => {
    const b = corridor(8, [0, 7]);
    const s = createMatch(fit("micro-held@0.1.0", cellCount(b)), b);
    stepMatch(s, [[{ type: "move", dir: Dir.E }], []]);
    for (let i = 0; i < 20; i++) stepMatch(s, NONE);
    expect(canonicalState(s)).toContain(`held${s.held[0]},${s.held[1]}`);
    expect(mirrorState(s).held).toEqual([s.held[1], s.held[0]]);
  });
});
