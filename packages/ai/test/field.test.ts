import {
  type ArcadeState,
  type Command,
  canonicalState,
  createMatch,
  DUO_RULES_V0_1,
  generateBoard,
  generateField,
  MICRO_RAMP_RULES_V0_3,
  mirrorState,
  NEUTRAL,
  panelOf,
  pieceSlot,
  stepMatch,
} from "@valen/engine";
import { describe, expect, it } from "vitest";
import { ArcadeAi, type AttentionProfile, aiProfile, FieldAi } from "../src/index.js";

function play(s: ArcadeState, ais: readonly [FieldAi, FieldAi], each?: (inputs: [Command[], Command[]]) => void) {
  while (!s.result) {
    const inputs = [ais[0].think(s), ais[1].think(s)] as [Command[], Command[]];
    each?.(inputs);
    stepMatch(s, inputs);
  }
  return s;
}

describe("FieldAi (decision 0024)", () => {
  it("is exactly ArcadeAi on one panel", () => {
    const board = generateBoard(4);
    const a = createMatch(MICRO_RAMP_RULES_V0_3, board, { durationTicks: 1500 });
    const b = createMatch(MICRO_RAMP_RULES_V0_3, board, { durationTicks: 1500 });
    const fa = [new FieldAi(0, aiProfile("club"), 7), new FieldAi(1, aiProfile("advanced"), 8)] as const;
    const pa = [new ArcadeAi(0, aiProfile("club"), 7), new ArcadeAi(1, aiProfile("advanced"), 8)] as const;
    while (!a.result) {
      const x = [fa[0].think(a), fa[1].think(a)] as [Command[], Command[]];
      const y = [pa[0].think(b), pa[1].think(b)] as [Command[], Command[]];
      expect(x).toEqual(y);
      stepMatch(a, x);
      stepMatch(b, y);
    }
    expect(canonicalState(a)).toBe(canonicalState(b));
  });

  it.each(["focus", "parallel"] as const)(
    "steers both pieces with legal, slot-named commands and never mutates the state (%s)",
    (mode) => {
      const attention: AttentionProfile = { mode, switchTicks: 10 };
      for (const id of ["beginner", "club", "expert"]) {
        const s = createMatch(DUO_RULES_V0_1, generateField(21, 2), { durationTicks: 1500 });
        const ais = [new FieldAi(0, aiProfile(id), 1, attention), new FieldAi(1, aiProfile(id), 2, attention)] as const;
        const moved = [0, 0, 0, 0];
        while (!s.result) {
          const before = s.tick % 5 === 0 ? canonicalState(s) : null;
          const inputs = [ais[0].think(s), ais[1].think(s)] as [Command[], Command[]];
          if (before !== null) expect(canonicalState(s)).toBe(before);
          for (const cmds of inputs) {
            for (const c of cmds) expect(c.type === "resign" || c.piece === 0 || c.piece === 1).toBe(true);
            // One focus: at most one panel gets commands in a tick.
            if (mode === "focus")
              expect(new Set(cmds.map((c) => (c.type === "resign" ? -1 : c.piece))).size).toBeLessThanOrEqual(1);
          }
          const cells = s.pieces.map((p) => p.cell);
          stepMatch(s, inputs);
          s.pieces.forEach((p, i) => {
            if (p.cell !== cells[i]) moved[i] = (moved[i] as number) + 1;
          });
        }
        for (const m of moved) expect(m).toBeGreaterThan(10);
        if (mode === "focus") expect(ais[0].switches).toBeGreaterThan(5);
      }
    },
  );

  it("makes mirrored decisions in mirrored positions on a field", () => {
    for (const seed of [0, 1]) {
      const board = generateField(seed, 2);
      const x = createMatch(DUO_RULES_V0_1, board, { durationTicks: 1500 });
      const y = createMatch(DUO_RULES_V0_1, board, { durationTicks: 1500 });
      const [pa, pb] = [aiProfile("advanced"), aiProfile("novice")];
      const xa = [new FieldAi(0, pa, 100 + seed), new FieldAi(1, pb, 200 + seed)] as const;
      const ya = [new FieldAi(0, pb, 200 + seed), new FieldAi(1, pa, 100 + seed)] as const;
      while (!x.result) {
        stepMatch(x, [xa[0].think(x), xa[1].think(x)]);
        stepMatch(y, [ya[0].think(y), ya[1].think(y)]);
        if (x.tick % 25 === 0) expect(canonicalState(mirrorState(x))).toBe(canonicalState(y));
      }
      expect(canonicalState(mirrorState(x))).toBe(canonicalState(y));
    }
  });

  it("never steers a panel it does not watch, and gives that panel away", () => {
    const s = createMatch(DUO_RULES_V0_1, generateField(5, 2), { durationTicks: 3000 });
    const start = s.pieces[2]?.cell;
    const neglect = new FieldAi(0, aiProfile("club"), 1, { mode: "focus", switchTicks: 10, panels: [0] });
    play(s, [neglect, new FieldAi(1, aiProfile("club"), 2)], (inputs) => {
      for (const c of inputs[0]) if (c.type !== "resign") expect(c.piece).toBe(0);
    });
    expect(s.pieces[2]?.cell).toBe(start);
    expect(pieceSlot(s.pieces[2]!)).toBe(1);
    // Overall margin depends on how overloaded the watched panels are; the neglected panel itself is lost.
    const onPanel1 = [0, 0];
    s.owner.forEach((o, cell) => {
      if (o !== NEUTRAL && panelOf(s.board, cell) === 1) onPanel1[o] = (onPanel1[o] ?? 0) + 1;
    });
    expect(onPanel1[0]).toBeLessThanOrEqual(1);
    expect(onPanel1[1]).toBeGreaterThan(20);
  });

  it("still decides on both panels when a focus switch takes longer than the dwell limit (Codex review)", () => {
    const s = createMatch(DUO_RULES_V0_1, generateField(9, 2), { durationTicks: 1500 });
    const slow = new FieldAi(0, aiProfile("expert"), 1, { mode: "focus", switchTicks: 25 });
    const commanded = new Set<number>();
    play(s, [slow, new FieldAi(1, aiProfile("club"), 2)], (inputs) => {
      for (const c of inputs[0]) if (c.type !== "resign") commanded.add(c.piece ?? 0);
    });
    expect([...commanded].sort()).toEqual([0, 1]);
    expect(s.stats[0].commands).toBeGreaterThan(20);
  });

  it("loses decision time while focus moves", () => {
    const s = createMatch(DUO_RULES_V0_1, generateField(9, 2), { durationTicks: 1500 });
    const slow = new FieldAi(0, aiProfile("club"), 1, { mode: "focus", switchTicks: 25 });
    const fast = new FieldAi(1, aiProfile("club"), 2, { mode: "focus", switchTicks: 0 });
    play(s, [slow, fast]);
    const stopped = (ai: FieldAi) => ai.stoppedTicks.reduce((a, b) => a + b, 0);
    expect(stopped(slow)).toBeGreaterThan(stopped(fast));
  });
});
