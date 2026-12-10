import { describe, expect, it } from "vitest";
import {
  type ArcadeRules,
  type ArcadeState,
  CONTROL_UNIT,
  type Command,
  canonicalState,
  cellCount,
  controlPassesToTake,
  controlStrength,
  createMatch,
  Dir,
  dominanceCellsFor,
  getRuleset,
  MICRO_RULES_V0_1,
  mirrorState,
  squareStatus,
  stepMatch,
} from "../src/index.js";
import { corridor, fullGrid } from "./helpers.js";

const NONE: [Command[], Command[]] = [[], []];
/** Standard 120 ms squares with time-weighted control, sized for a small test board. */
const rules = (control: ArcadeRules["control"], cells: number): ArcadeRules => ({
  ...MICRO_RULES_V0_1,
  id: "test-control",
  maturity: "experimental",
  dominanceCells: dominanceCellsFor(cells),
  control,
});
const PASS = { cap: 3, fadePerSecond: 0.2 } as const;

/** Give `cell` to `player` at `strength` passes. */
function own(s: ArcadeState, cell: number, player: 0 | 1, strength: number) {
  if (s.owner[cell] !== player) {
    if (s.owner[cell] !== -1) s.counts[s.owner[cell] as 0 | 1]--;
    s.owner[cell] = player;
    s.counts[player]++;
  }
  s.strength[cell] = Math.round(strength * CONTROL_UNIT);
}

/** Run until `player`'s piece has entered `cell` (at most `limit` ticks). */
function runUntilEnters(s: ArcadeState, player: 0 | 1, cell: number, limit = 200) {
  for (let i = 0; i < limit; i++) {
    stepMatch(s, NONE);
    if (s.pieces[player]?.cell === cell) return;
  }
  throw new Error("piece never arrived");
}

describe("time-weighted control (decision 0026)", () => {
  it("registers three experimental rulesets on the default speed curve", () => {
    for (const key of ["micro-control-pass@0.1.0", "micro-control-hold@0.1.0", "micro-control-presence@0.1.0"]) {
      const r = getRuleset(key) as ArcadeRules;
      expect(r.maturity).toBe("experimental");
      expect(r.control?.fadePerSecond).toBe(0.2);
      expect(r.plateauTraversalTicks).toEqual(getRuleset("micro-ramp@0.3.0")?.plateauTraversalTicks);
      expect(r.timedPlateaus).toEqual(getRuleset("micro-ramp@0.3.0")?.timedPlateaus);
    }
  });

  it("start squares begin at strength 1; neutral squares have none", () => {
    const s = createMatch(rules(PASS, 8), corridor(8, [0, 7]));
    expect(controlStrength(s, 0)).toBe(1);
    expect(controlStrength(s, 7)).toBe(1);
    expect(controlStrength(s, 3)).toBe(0);
  });

  it("one pass takes a neutral square or a strength-1 enemy square, as in the standard rules", () => {
    const s = createMatch(rules(PASS, 8), corridor(8, [0, 7]));
    own(s, 5, 0, 1);
    stepMatch(s, [[], [{ type: "move", dir: Dir.W }]]);
    runUntilEnters(s, 1, 6);
    expect(s.owner[6]).toBe(1);
    runUntilEnters(s, 1, 5);
    expect(s.owner[5]).toBe(1);
    expect(controlStrength(s, 5)).toBe(1);
  });

  it("a square locked two passes deep takes two opposing passes, and is breached by the first", () => {
    const s = createMatch(rules(PASS, 8), corridor(8, [0, 7]));
    own(s, 5, 0, 2.5);
    expect(controlPassesToTake(s, 1, 5)).toBe(3);
    own(s, 5, 0, 2);
    expect(controlPassesToTake(s, 1, 5)).toBe(2);
    stepMatch(s, [[], [{ type: "move", dir: Dir.W }]]);
    expect(squareStatus(s, 1, 5)).toBe("fortified");
    runUntilEnters(s, 1, 5);
    expect(s.owner[5]).toBe(0);
    expect(s.events).toContainEqual({ type: "breach", cell: 5, player: 1 });
    expect(squareStatus(s, 1, 5)).toBe("breached-by-me");
    expect(squareStatus(s, 0, 5)).toBe("breached-by-enemy");
    expect(controlPassesToTake(s, 1, 5)).toBe(1);
    runUntilEnters(s, 1, 4);
    stepMatch(s, [[], [{ type: "move", dir: Dir.E }]]);
    runUntilEnters(s, 1, 5);
    expect(s.owner[5]).toBe(1);
    expect(controlStrength(s, 5)).toBe(1);
  });

  it("passing your own square locks it deeper, up to the cap, and repairs damage", () => {
    const s = createMatch(rules(PASS, 8), corridor(8, [0, 7]));
    own(s, 1, 0, 0.5);
    stepMatch(s, [[{ type: "move", dir: Dir.E }], []]);
    runUntilEnters(s, 0, 1);
    expect(s.events).toContainEqual({ type: "repair", cell: 1, player: 0 });
    expect(controlStrength(s, 1)).toBeGreaterThan(1.4);
    own(s, 1, 0, 2.9);
    stepMatch(s, [[{ type: "move", dir: Dir.W }], []]);
    runUntilEnters(s, 0, 0);
    stepMatch(s, [[{ type: "move", dir: Dir.E }], []]);
    runUntilEnters(s, 0, 1);
    expect(controlStrength(s, 1)).toBeCloseTo(3, 1); // capped at 3, then this tick's fade
  });

  it("locks fade to 1 and damage heals to 1 at the fade rate; drift never changes an owner", () => {
    const s = createMatch(rules(PASS, 8), corridor(8, [0, 7]));
    own(s, 3, 0, 3);
    own(s, 4, 1, 0.5);
    for (let i = 0; i < 250; i++) stepMatch(s, NONE); // 5 s at 0.2 passes per second
    expect(controlStrength(s, 3)).toBeCloseTo(2, 5);
    expect(controlStrength(s, 4)).toBe(1);
    for (let i = 0; i < 1000; i++) stepMatch(s, NONE);
    expect(controlStrength(s, 3)).toBe(1);
    expect(s.owner[3]).toBe(0);
    expect(s.owner[4]).toBe(1);
  });

  it("forecasts the drift: a triple lock takes three passes now, two in 5 s, one in 10 s", () => {
    const s = createMatch(rules(PASS, 8), corridor(8, [0, 7]));
    own(s, 3, 0, 3);
    expect(controlPassesToTake(s, 1, 3)).toBe(3);
    expect(controlPassesToTake(s, 1, 3, s.tick + 250)).toBe(2);
    expect(controlPassesToTake(s, 1, 3, s.tick + 500)).toBe(1);
    expect(controlPassesToTake(s, 0, 3)).toBe(0);
    expect(controlPassesToTake(s, 1, 2)).toBe(1); // neutral
  });

  it("hold: owned squares build to the hold level by themselves", () => {
    const s = createMatch(rules({ ...PASS, holdPerSecond: 0.5, holdCap: 2 }, 8), corridor(8, [0, 7]));
    for (let i = 0; i < 100; i++) stepMatch(s, NONE); // 2 s at 0.5 passes per second
    expect(controlStrength(s, 0)).toBe(2);
    expect(controlPassesToTake(s, 1, 0)).toBe(2);
    own(s, 3, 0, 3);
    for (let i = 0; i < 250; i++) stepMatch(s, NONE);
    expect(controlStrength(s, 3)).toBeCloseTo(2, 5); // a lock above the hold level still fades to it
  });

  it("presence: your piece builds your own squares within its radius only", () => {
    const b = fullGrid(4, 4, [0, 15]);
    const s = createMatch(rules({ ...PASS, presencePerSecond: 1, presenceRadius: 1 }, cellCount(b)), b);
    own(s, 1, 0, 1);
    own(s, 2, 0, 1);
    for (let i = 0; i < 100; i++) stepMatch(s, NONE); // 2 s: +2 passes, minus the fade
    expect(controlStrength(s, 0)).toBeGreaterThan(2.5);
    expect(controlStrength(s, 1)).toBeGreaterThan(2.5);
    expect(controlStrength(s, 2)).toBe(1); // two steps away
    expect(controlStrength(s, 4)).toBe(0); // one step away but not owned
    expect(controlStrength(s, 15)).toBeGreaterThan(2.5); // Amber's piece builds its own squares
  });

  it("strength is part of the canonical state and mirrors with the board", () => {
    const b = fullGrid(4, 4, [0, 15]);
    const s = createMatch(rules(PASS, cellCount(b)), b);
    stepMatch(s, [[{ type: "move", dir: Dir.E }], [{ type: "move", dir: Dir.N }]]);
    for (let i = 0; i < 30; i++) stepMatch(s, NONE);
    own(s, 5, 0, 2.5);
    const before = canonicalState(s);
    s.strength[5] = (s.strength[5] as number) + 1;
    expect(canonicalState(s)).not.toBe(before);
    const m = mirrorState(s);
    expect(m.strength[10]).toBe(s.strength[5]);
    expect(m.owner[10]).toBe(1);
    expect(mirrorState(m).strength).toEqual(s.strength);
  });

  it("rejects malformed control and combinations with other ownership rules", () => {
    const b = corridor(8, [0, 7]);
    const bad =
      (control: ArcadeRules["control"], extra: Partial<ArcadeRules> = {}) =>
      () =>
        createMatch({ ...rules(control, 8), ...extra }, b);
    expect(bad({ cap: 0, fadePerSecond: 0.2 })).toThrow(/cap/);
    expect(bad({ cap: 3, fadePerSecond: 0 })).toThrow(/fadePerSecond/);
    expect(bad({ ...PASS, holdPerSecond: 1 })).toThrow(/holdCap/);
    expect(bad({ ...PASS, holdPerSecond: 1, holdCap: 4 })).toThrow(/holdCap/);
    expect(bad({ ...PASS, presencePerSecond: 1 })).toThrow(/presenceRadius/);
    expect(bad(PASS, { fortify: { afterTicks: 100 } })).toThrow(/combined/);
    expect(bad(PASS, { panels: 2 })).toThrow(/one panel/);
    expect(bad(PASS)).not.toThrow();
  });
});
