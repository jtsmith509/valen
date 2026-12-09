import { ArcadeAi, aiProfile } from "@valen/ai";
import { type Command, Dir } from "@valen/engine";

const { N: NORTH, E: EAST, S: SOUTH, W: WEST } = Dir;

import { describe, expect, it } from "vitest";
import { BASICS, type BasicStep, needsInput, playTurn, startStep, stepStatus, tick } from "../src/basics.js";

const byId = (id: string): BasicStep => {
  const s = BASICS.find((b) => b.id === id);
  if (!s) throw new Error(`no step ${id}`);
  return s;
};
const move = (dir: number): Command => ({ type: "move", dir }) as Command;
void NORTH;

describe("Basics chapter", () => {
  it("has the six steps in teaching order, each one idea", () => {
    expect(BASICS.map((b) => b.id)).toEqual(["piece", "claim", "junction", "amber", "amber-moves", "win"]);
    for (const b of BASICS) {
      expect(b.say.length).toBeLessThan(160);
      expect(b.task.length).toBeLessThan(90);
      expect(b.say + b.task + b.done).not.toMatch(/\d+\s*(ticks|%)/);
      expect(stepStatus(startStep(b))).toBe("pending");
    }
  });

  it("1. one press slides the piece to the star", () => {
    const run = startStep(byId("piece"));
    expect(needsInput(run)).toBe(true);
    playTurn(run, move(EAST));
    expect(stepStatus(run)).toBe("met");
  });

  it("2. squares the piece enters turn cyan", () => {
    const run = startStep(byId("claim"));
    playTurn(run, move(EAST));
    expect(stepStatus(run)).toBe("met");
    expect(run.state.counts[0]).toBeGreaterThanOrEqual(8);
  });

  it("3. the piece stops at a junction and waits; the right turn reaches the star", () => {
    const run = startStep(byId("junction"));
    playTurn(run, move(EAST));
    expect(stepStatus(run)).toBe("pending");
    expect(needsInput(run)).toBe(true);
    playTurn(run, move(SOUTH));
    expect(stepStatus(run)).toBe("met");
  });

  it("3. a wrong turn is not a dead loss: come back and take the other way", () => {
    const run = startStep(byId("junction"));
    playTurn(run, move(EAST));
    playTurn(run, move(EAST));
    expect(stepStatus(run)).toBe("pending");
    playTurn(run, move(WEST));
    playTurn(run, move(SOUTH));
    expect(stepStatus(run)).toBe("met");
  });

  it("4. stepping onto Amber's squares takes them back; a still Amber never moves", () => {
    const run = startStep(byId("amber"));
    const amberCell = run.state.pieces[1]?.cell;
    playTurn(run, move(EAST));
    expect(stepStatus(run)).toBe("met");
    expect(run.retaken).toBeGreaterThanOrEqual(3);
    expect(run.state.pieces[1]?.cell).toBe(amberCell);
  });

  it("5. the game waits while your piece is stopped", () => {
    const run = startStep(byId("amber-moves"));
    const t = run.state.tick;
    expect(needsInput(run)).toBe(true);
    expect(t).toBe(0);
  });

  for (const id of ["amber-moves", "win"]) {
    it(`${id}: a decent player meets the goal`, () => {
      const run = startStep(byId(id));
      const me = new ArcadeAi(0, aiProfile("intermediate"), 7);
      // The AI plays in real time (the game keeps running while it thinks), which only helps Amber.
      for (let i = 0; i < 20000 && stepStatus(run) === "pending"; i++) tick(run, me.think(run.state));
      expect(stepStatus(run)).toBe("met");
    });
  }

  it("6. standing still never wins", () => {
    const run = startStep(byId("win"));
    playTurn(run, move(EAST));
    expect(stepStatus(run)).toBe("pending");
  });
});
