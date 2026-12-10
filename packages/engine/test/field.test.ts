import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  type ArcadeState,
  type Board,
  type Command,
  combinePanels,
  compatibilityProblems,
  createMatch,
  createRng,
  Dir,
  type Direction,
  DUO_RULES_V0_1,
  DUO_RULES_V0_2,
  deriveSeed,
  fieldProblems,
  generateBoard,
  generateField,
  generateMatchBoard,
  MatchRecorder,
  MICRO_RULES_V0_1,
  panelCount,
  panelOf,
  pieceInSlot,
  pieceSlot,
  piecesOf,
  rotateCell180,
  stepMatch,
  verifyReplay,
} from "../src/index.js";
import { fullGrid } from "./helpers.js";

const DIRS: readonly Direction[] = [Dir.N, Dir.E, Dir.S, Dir.W];

describe("multi-panel fields (decision 0024)", () => {
  it("generates a reproducible field of independent legal panels with no path across the seam", () => {
    const f = generateField(42, 2);
    expect(generateField(42, 2)).toEqual(f);
    expect(f.width).toBe(16);
    expect(f.height).toBe(8);
    expect(panelCount(f)).toBe(2);
    expect(fieldProblems(f)).toEqual([]);
    // Each panel is exactly the single-panel board drawn from its derived seed.
    for (const i of [0, 1]) {
      const panel = generateBoard(deriveSeed(42, 0x70616e00 + i));
      for (let c = 0; c < 64; c++) {
        const field = Math.floor(c / 8) * 16 + i * 8 + (c % 8);
        expect(f.masks[field]).toBe(panel.masks[c]);
      }
      expect(f.panelStarts?.[i]).toEqual(panel.starts.map((c) => Math.floor(c / 8) * 16 + i * 8 + (c % 8)));
    }
    expect(f.starts).toEqual(f.panelStarts?.[0]);
  });

  it("rotates each panel in place: an involution that keeps every cell on its panel and maps starts onto each other", () => {
    const f = generateField(7, 2);
    for (let c = 0; c < f.masks.length; c++) {
      const r = rotateCell180(f, c);
      expect(rotateCell180(f, r)).toBe(c);
      expect(panelOf(f, r)).toBe(panelOf(f, c));
    }
    for (const [a, b] of f.panelStarts ?? []) expect(rotateCell180(f, a)).toBe(b);
  });

  it("flags malformed fields and ruleset/board mismatches", () => {
    const f = generateField(3, 2);
    expect(compatibilityProblems(DUO_RULES_V0_1, f)).toEqual([]);
    expect(compatibilityProblems(DUO_RULES_V0_1, generateBoard(3)).join()).toMatch(/2 panel/);
    expect(compatibilityProblems(MICRO_RULES_V0_1, f).join()).toMatch(/1 panel/);
    // A path across the seam.
    const masks = [...f.masks];
    masks[7] = (masks[7] as number) | Dir.E;
    masks[8] = (masks[8] as number) | Dir.W;
    expect(fieldProblems({ ...f, masks }).join()).toMatch(/seam/);
    // A start pair on the wrong panel, a missing pair, starts that are not panel 0's.
    const ps = f.panelStarts ?? [];
    expect(fieldProblems({ ...f, panelStarts: [ps[1]!, ps[0]!], starts: ps[1]! }).join()).toMatch(/not on panel/);
    expect(fieldProblems({ ...f, panelStarts: [ps[0]!] }).join()).toMatch(/needs 2 start pairs/);
    expect(fieldProblems({ ...f, starts: [ps[0]![0], ps[1]![1]] }).join()).toMatch(/panel 0/);
    expect(fieldProblems({ ...f, panelWidth: 5 }).join()).toMatch(/whole panels/);
    // Both starts of a panel on one square (Codex review): rejected before a match can start there.
    const c = ps[1]![0];
    expect(fieldProblems({ ...f, panelStarts: [ps[0]!, [c, c]] }).join()).toMatch(/both start squares/);
    expect(compatibilityProblems(DUO_RULES_V0_1, { ...f, panelStarts: [ps[0]!, [c, c]] }).length).toBeGreaterThan(0);
  });

  it("starts with one piece per player on each panel", () => {
    const f = generateField(9, 2);
    const s = createMatch(DUO_RULES_V0_1, f);
    expect(s.pieces.map((p) => [p.id, p.owner, pieceSlot(p)])).toEqual([
      [0, 0, 0],
      [1, 1, 0],
      [2, 0, 1],
      [3, 1, 1],
    ]);
    for (const p of s.pieces) expect(p.cell).toBe(f.panelStarts?.[pieceSlot(p)]?.[p.owner]);
    expect(s.counts).toEqual([2, 2]);
    expect(piecesOf(s, 1).map((p) => p.id)).toEqual([1, 3]);
    expect(pieceInSlot(s, 0, 2)).toBeUndefined();
  });

  it("steers only the piece in the command's slot; no slot means slot 0; a missing slot is ignored", () => {
    const open = fullGrid(8, 8, [0, 63]);
    const f = combinePanels([open, open], 0, "test");
    const rules = { ...DUO_RULES_V0_1, version: "test" };
    const s = createMatch(rules, f);
    stepMatch(s, [[{ type: "move", dir: Dir.E, piece: 1 }], []]);
    expect(s.pieces[2]?.heading).toBe(Dir.E);
    expect(s.pieces[0]?.heading).toBeNull();
    stepMatch(s, [[{ type: "move", dir: Dir.S }], [{ type: "move", dir: Dir.N, piece: 5 }]]);
    expect(s.pieces[0]?.heading).toBe(Dir.S);
    expect(s.pieces[1]?.heading).toBeNull();
    expect(s.pieces[3]?.heading).toBeNull();
    stepMatch(s, [[{ type: "stop", piece: 1 }], []]);
    expect(s.pieces[2]?.heading).toBeNull();
    expect(s.pieces[0]?.heading).toBe(Dir.S);
  });

  it("random play keeps every piece on its own panel and ownership consistent (property)", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 100000 }), fc.integer({ min: 0, max: 1000 }), (seed, inputSeed) => {
        const s = createMatch(DUO_RULES_V0_1, generateField(seed, 2), { durationTicks: 1200 });
        const rng = createRng(inputSeed);
        while (!s.result) {
          const inputs: [Command[], Command[]] = [[], []];
          for (const p of [0, 1] as const)
            if (rng.next() < 0.1) inputs[p].push({ type: "move", dir: DIRS[rng.int(4)]!, piece: rng.int(2) });
          stepMatch(s, inputs);
          for (const pc of s.pieces) if (panelOf(s.board, pc.cell) !== pieceSlot(pc)) throw new Error("left its panel");
          const tally = [0, 0];
          for (const o of s.owner) if (o >= 0) tally[o]!++;
          if (tally[0] !== s.counts[0] || tally[1] !== s.counts[1]) throw new Error("counts out of sync");
        }
      }),
      { numRuns: 30 },
    );
  });

  it("swapping the two panels and the two piece slots gives the same match (property)", () => {
    // Field (A, B) with commands for slots (0, 1) against field (B, A) with the slots swapped.
    const swapCell = (b: Board, c: number) => {
      const x = c % b.width;
      const pw = b.panelWidth as number;
      return c - x + ((x + pw) % b.width);
    };
    const expectSwapped = (x: ArcadeState, y: ArcadeState) => {
      expect(y.tick).toBe(x.tick);
      expect(y.counts).toEqual(x.counts);
      expect(y.owner).toEqual(y.owner.map((_, c) => x.owner[swapCell(x.board, c)]));
      expect(y.pieces.map((p) => [p.cell, p.heading, p.progress])).toEqual(
        y.pieces.map((_, i) => {
          const p = x.pieces[i ^ 2]!;
          return [swapCell(x.board, p.cell), p.heading, p.progress];
        }),
      );
      expect(y.stats).toEqual(x.stats);
      expect(y.result).toEqual(x.result);
    };
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 100000 }), fc.integer({ min: 0, max: 1000 }), (seed, inputSeed) => {
        const a = generateBoard(seed);
        const b = generateBoard(deriveSeed(seed, 1));
        const x = createMatch(DUO_RULES_V0_1, combinePanels([a, b], 0, "test"), { durationTicks: 900 });
        const y = createMatch(DUO_RULES_V0_1, combinePanels([b, a], 0, "test"), { durationTicks: 900 });
        const rng = createRng(inputSeed);
        while (!x.result) {
          const ix: [Command[], Command[]] = [[], []];
          const iy: [Command[], Command[]] = [[], []];
          for (const p of [0, 1] as const) {
            const r = rng.next();
            const slot = rng.int(2);
            if (r < 0.12) {
              const dir = DIRS[rng.int(4)]!;
              ix[p].push({ type: "move", dir, piece: slot });
              iy[p].push({ type: "move", dir, piece: 1 - slot });
            } else if (r < 0.13) {
              ix[p].push({ type: "stop", piece: slot });
              iy[p].push({ type: "stop", piece: 1 - slot });
            }
          }
          stepMatch(x, ix);
          stepMatch(y, iy);
        }
        expectSwapped(x, y);
      }),
      { numRuns: 30 },
    );
  });

  it("keeps Micro's dominance share (116 of 128) and replays matches with piece slots", () => {
    expect(DUO_RULES_V0_1.dominanceCells).toBe(116);
    const board = generateMatchBoard(DUO_RULES_V0_1, 5);
    const s = createMatch(DUO_RULES_V0_1, board, { durationTicks: 600 });
    const rec = new MatchRecorder(DUO_RULES_V0_1, board, 600);
    const rng = createRng(5);
    while (!s.result) {
      const inputs: [Command[], Command[]] = [[], []];
      for (const p of [0, 1] as const)
        if (rng.next() < 0.1) inputs[p].push({ type: "move", dir: DIRS[rng.int(4)]!, piece: rng.int(2) });
      rec.record(s.tick, inputs);
      stepMatch(s, inputs);
    }
    const replay = rec.finish(s);
    expect(verifyReplay(replay)).toBe(true);
    const bad = { ...replay, inputs: [{ tick: 0, player: 0 as const, command: { type: "stop", piece: 0.5 } }] };
    expect(() => verifyReplay(bad as typeof replay)).toThrow(/unknown command/);
  });

  it("duo@0.2.0 is duo@0.1.0 at half speed without fortify (the two-panel prototype, step 3.3)", () => {
    const { plateauTraversalTicks, traversalTicks, version, name, ...rest } = DUO_RULES_V0_2;
    const old = DUO_RULES_V0_1;
    expect(plateauTraversalTicks).toEqual(old.plateauTraversalTicks?.map((t) => t * 2));
    expect(traversalTicks).toBe(old.traversalTicks * 2);
    expect(version).toBe("0.2.0");
    // No fortify (Josh turned fortress mode off in the live game, 2026-12-10); everything else as duo@0.1.0.
    expect(rest.fortify).toBeUndefined();
    const { plateauTraversalTicks: _a, traversalTicks: _b, version: _c, name: _d, fortify: _e, ...oldRest } = old;
    expect(rest).toEqual(oldRest);
  });
});
