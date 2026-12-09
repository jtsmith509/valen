import { canonicalState, createRng, Dir, exits, pieceOf } from "@valen/engine";
import { describe, expect, it } from "vitest";
import {
  type AgentGame,
  act,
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
    expect(isDecisionPoint(s)).toBe(true);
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
      const g = playOut(newAgentGame({ rules, seed: 3, opponent: "novice", durationTicks: 1500 }), 9);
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
