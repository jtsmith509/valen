import { aiProfile, FieldAi } from "@valen/ai";
import { canonicalState, createMatch, generateMatchBoard, getRuleset, pieceInSlot, stepMatch } from "@valen/engine";
import { describe, expect, it } from "vitest";
import { GameController, TWO_PANEL_RULES, WAITING_CUE_MS } from "../src/game/controller";
import { turnPreviews, turnPreviewsFor } from "../src/game/turn-preview";

const setup = {
  seed: 7,
  complexity: "advanced" as const,
  difficulty: "club",
  rules: TWO_PANEL_RULES,
  timeLimit: 60,
  rulesChosen: true,
};
/** Run the controller's clock past the countdown and a number of ticks. */
function run(g: GameController, ticks: number) {
  g.advance(3000);
  for (let i = 0; i < ticks; i++) g.advance(g.rules.tickMs);
}

describe("two-panel web mode (plan step 3.3)", () => {
  it("plays duo@0.2.0 on a two-panel field against an opponent with one focus", () => {
    const g = new GameController(setup);
    expect(g.setup.rules).toBe("duo@0.2.0");
    expect(g.rules.panels).toBe(2);
    expect(g.state.pieces).toHaveLength(4);
    expect(g.state.board.panelWidth).toBe(8);
    expect(g.state.board.width).toBe(16);
    // The same match, steered only by the same FieldAi, comes out identical: the client uses one focus, as the sims do.
    run(g, 400);
    const s = createMatch(g.rules, generateMatchBoard(g.rules, 7, { complexity: "advanced" }), { durationTicks: 3000 });
    const ai = new FieldAi(1, aiProfile("club"), (7 ^ 0x5bd1e995) >>> 0);
    while (s.tick < g.state.tick) stepMatch(s, [[], ai.think(s)]);
    expect(canonicalState(s)).toBe(canonicalState(g.state));
  });

  it("routes a slotted command to that panel's piece only", () => {
    const g = new GameController(setup);
    run(g, 0);
    const right = pieceInSlot(g.state, 0, 1)!;
    const left = pieceInSlot(g.state, 0, 0)!;
    const dir = (g.state.board.masks[right.cell] as number) & -(g.state.board.masks[right.cell] as number);
    g.input({ type: "move", dir: dir as 1 | 2 | 4 | 8, piece: 1 });
    g.advance(g.rules.tickMs);
    expect(right.heading).toBe(dir);
    expect(left.heading).toBeNull();
  });

  it("times how long each of your pieces has stood still (the waiting cue)", () => {
    const g = new GameController(setup);
    run(g, 0);
    const left = pieceInSlot(g.state, 0, 0)!;
    run(g, Math.ceil(WAITING_CUE_MS / g.rules.tickMs) + 1);
    expect(g.stoppedMs(left.id)).toBeGreaterThanOrEqual(WAITING_CUE_MS);
    const dir = (g.state.board.masks[left.cell] as number) & -(g.state.board.masks[left.cell] as number);
    g.input({ type: "move", dir: dir as 1 | 2 | 4 | 8, piece: 0 });
    g.advance(g.rules.tickMs);
    expect(g.stoppedMs(left.id)).toBe(0);
  });

  it("previews each piece's own queued turn", () => {
    const rules = getRuleset(TWO_PANEL_RULES)!;
    const s = createMatch(rules, generateMatchBoard(rules, 3));
    for (const slot of [0, 1]) {
      const pc = pieceInSlot(s, 0, slot)!;
      expect(turnPreviewsFor(s, pc)).toEqual([]);
    }
    expect(turnPreviews(s, 0)).toEqual(turnPreviewsFor(s, pieceInSlot(s, 0, 0)!));
  });

  it("keeps one-panel matches on one panel", () => {
    const g = new GameController({ ...setup, rules: "micro-ramp-fortify@0.1.0" });
    expect(g.rules.panels ?? 1).toBe(1);
    expect(g.state.pieces).toHaveLength(2);
  });
});
