import { aiProfile, FieldAi } from "@valen/ai";
import { canonicalState, createMatch, generateMatchBoard, getRuleset, pieceInSlot, stepMatch } from "@valen/engine";
import { describe, expect, it } from "vitest";
import { GameController, TWO_PANEL_MENU_RULES, TWO_PANEL_RULES, WAITING_CUE_MS } from "../src/game/controller";
import { handoffSteps } from "../src/game/handoff";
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
  it("opens two-panel play on the easiest rules, and offers each step up to half speed", () => {
    expect(TWO_PANEL_RULES).toBe("duo-easy@0.1.0");
    expect(TWO_PANEL_MENU_RULES).toEqual(["duo-easy@0.1.0", "duo-chain@0.1.0", "duo-straight@0.1.0", "duo-slow@0.1.0", "duo@0.2.0"]);
    for (const key of TWO_PANEL_MENU_RULES) expect(getRuleset(key)?.panels).toBe(2);
  });

  it.each(TWO_PANEL_MENU_RULES)("plays %s on a two-panel field against an opponent with one focus", (rules) => {
    const g = new GameController({ ...setup, rules });
    expect(g.setup.rules).toBe(rules);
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

  it("notes a reversal of your piece on the board, and not the opponent's", () => {
    const g = new GameController(setup);
    run(g, 0);
    const left = pieceInSlot(g.state, 0, 0)!;
    const dir = (g.state.board.masks[left.cell] as number) & -(g.state.board.masks[left.cell] as number);
    g.input({ type: "move", dir: dir as 1 | 2 | 4 | 8, piece: 0 });
    g.advance(g.rules.tickMs);
    const back = ({ 1: 4, 4: 1, 2: 8, 8: 2 } as const)[dir as 1 | 2 | 4 | 8];
    g.input({ type: "move", dir: back, piece: 0 });
    g.advance(g.rules.tickMs);
    expect(g.notes.map((n) => n.kind)).toContain("reversed");
    expect(g.notes.every((n) => n.cell === left.cell || n.kind === "skipped")).toBe(true);
  });

  it("practice (the handoff drill) leaves Amber's pieces idle until the next restart", () => {
    const g = new GameController({ ...setup, rules: "duo-chain@0.1.0", difficulty: "expert" });
    g.practice = true;
    run(g, 200);
    expect(g.state.pieces.filter((pc) => pc.owner === 1).every((pc) => pc.heading === null)).toBe(true);
    expect(g.state.counts[1]).toBe(2); // only the start squares
    g.restart();
    expect(g.practice).toBe(false);
  });

  it("handoff drill steps after the first need a fresh move on the named board (Codex review)", () => {
    const rules = getRuleset("duo-chain@0.1.0")!;
    const s = createMatch(rules, generateMatchBoard(rules, 5));
    for (const slot of [0, 1]) {
      const pc = pieceInSlot(s, 0, slot)!;
      pc.heading = 1;
      pc.buffered = 2;
      pc.queued = 8;
      pc.later = [2];
    }
    const steps = handoffSteps("wasd");
    expect(steps[0]!.done(s, { left: false, right: false })).toBe(true);
    for (const i of [1, 2]) {
      expect(steps[i]!.done(s, { left: true, right: false })).toBe(false);
      expect(steps[i]!.done(s, { left: false, right: true })).toBe(true);
    }
    expect(steps[3]!.done(s, { left: false, right: true })).toBe(false);
    expect(steps[3]!.done(s, { left: true, right: false })).toBe(true);
  });

  it("counts the player's move commands per board", () => {
    const g = new GameController(setup);
    run(g, 0);
    g.input({ type: "move", dir: 1, piece: 1 });
    g.input({ type: "stop", piece: 0 });
    expect(g.moves).toEqual([0, 1]);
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
