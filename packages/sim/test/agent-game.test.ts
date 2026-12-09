import { canonicalState, createRng, Dir, exits, opposite, pieceOf, slidePath } from "@valen/engine";
import { describe, expect, it } from "vitest";
import {
  type AgentGame,
  act,
  currentState,
  describe as describeGame,
  isDecisionPoint,
  newAgentGame,
  replayAgentGame,
} from "../src/index.js";

/** A simple scripted agent: at each decision point, a random legal direction (or a short wait now and then). */
function playOut(g0: AgentGame, seed: number, maxActions = 400): AgentGame {
  const rng = createRng(seed);
  let g = g0;
  for (let i = 0; i < maxActions; i++) {
    const s = replayAgentGame(g);
    if (s.result) return g;
    const me = pieceOf(s, 0);
    const options = exits(s.board, me.cell);
    g =
      rng.next() < 0.1
        ? act(g, { kind: "wait", ticks: 25 })
        : act(g, { kind: "move", dir: options[rng.int(options.length)] ?? Dir.N });
  }
  return g;
}

describe("agent play", () => {
  it("plays a whole match to a result through decision points and replays it identically", () => {
    for (const rules of ["micro@0.1.0", "micro-trail@0.1.0", "micro-supply@0.1.0", "micro-enclose-all@0.1.0"]) {
      const g = playOut(newAgentGame({ rules, seed: 3, opponent: "novice", durationTicks: 600 }), 9);
      const a = replayAgentGame(g);
      expect(a.result).not.toBeNull();
      const roundTrip = JSON.parse(JSON.stringify(g)) as AgentGame;
      expect(canonicalState(replayAgentGame(roundTrip))).toBe(canonicalState(a));
      expect(describeGame(g, a)).toContain("MATCH OVER");
    }
  });

  it("starts at a decision point with the agent's piece stopped at home", () => {
    const g = newAgentGame({ seed: 5 });
    const s = replayAgentGame(g);
    expect(s.tick).toBe(0);
    expect(pieceOf(s, 0).cell).toBe(s.board.starts[0]);
    expect(describeGame(g, s)).toContain("Your move");
  });

  it("refuses moves after the match is over and unknown rulesets", () => {
    const g = act(newAgentGame({ seed: 5 }), { kind: "resign" });
    expect(replayAgentGame(g).result?.reason).toBe("resignation");
    expect(() => act(g, { kind: "stop" })).toThrow(/over/);
    expect(() => newAgentGame({ rules: "nope@1" })).toThrow(/unknown ruleset/);
  });
});

describe("agent input moments (review 3, H1)", () => {
  const firstMove = (g: AgentGame) => {
    const s = replayAgentGame(g);
    return act(g, { kind: "move", dir: exits(s.board, s.board.starts[0])[0]! });
  };

  it("pauses while sliding toward a junction, so a turn can be queued before it arrives", () => {
    const g = firstMove(newAgentGame({ rules: "micro@0.1.0", seed: 7 }));
    const s = replayAgentGame(g);
    const me = pieceOf(s, 0);
    expect(me.heading).not.toBeNull(); // asked while still sliding, not at the stop
    expect(isDecisionPoint(s, -1)).toBe(true);
    // The turn for the junction ahead is accepted and queued.
    const end = slidePath(s.board, me.cell, me.heading!).at(-1)!;
    const turn = exits(s.board, end).find((d) => d !== me.heading && d !== opposite(me.heading!));
    expect(turn).toBeDefined();
    const queued = replayAgentGame(act(g, { kind: "move", dir: turn! }), s.tick + 1);
    expect(pieceOf(queued, 0).buffered).toBe(turn);
  });

  it("pauses at the start of a grace hold, and a turn given then is taken when the hold ends", () => {
    const rules = "micro-grace@0.2.0";
    let g = firstMove(newAgentGame({ rules, seed: 7 }));
    // Wait through sliding input moments until the piece starts a grace hold.
    let s = replayAgentGame(g);
    for (let i = 0; i < 40 && !(pieceOf(s, 0).heading === null && pieceOf(s, 0).grace > 0); i++) {
      g = act(g, { kind: "wait", ticks: 1 });
      s = replayAgentGame(g);
    }
    const me = pieceOf(s, 0);
    expect(me.heading).toBeNull();
    expect(me.grace).toBe(s.rules.junctionGraceTicks);
    const turn = exits(s.board, me.cell)[0]!;
    const after = replayAgentGame(act(g, { kind: "move", dir: turn }), s.tick + (s.rules.junctionGraceTicks ?? 0) + 1);
    expect(pieceOf(after, 0).heading).toBe(turn);
  });
});

describe("live agent play", () => {
  it("lands actions at the tick the slowed clock shows and replays them exactly", () => {
    const start = 1_000_000;
    let g = newAgentGame({ seed: 4, live: { slowdown: 10, startedAtMs: start }, durationTicks: 600 });
    expect(currentState(g, start).tick).toBe(0);
    // 2 s of wall time at 10x slower = 0.2 s of game = 10 ticks.
    g = act(
      g,
      { kind: "move", dir: exits(currentState(g, start).board, currentState(g, start).board.starts[0])[0]! },
      start + 2000,
    );
    expect(g.actions[0]?.tick).toBe(10);
    expect(currentState(g, start + 4000).tick).toBe(20);
    expect(act(g, { kind: "wait", ticks: 5 }, start + 5000)).toBe(g); // time passes by itself
    // After the time limit the match is over and refuses moves.
    const late = start + 600 * 20 * 10 + 1000;
    expect(currentState(g, late).result?.reason).toBe("time");
    expect(() => act(g, { kind: "stop" }, late)).toThrow(/over/);
    const again = JSON.parse(JSON.stringify(g)) as AgentGame;
    expect(canonicalState(currentState(again, late))).toBe(canonicalState(currentState(g, late)));
  });
});
