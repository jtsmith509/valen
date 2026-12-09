import { stateHash, stepMatch } from "@valen/engine";
import { describe, expect, it } from "vitest";
import { checkObjective, DEMOS, type Demo, LESSONS, playLessonChoice, startDemo, startLesson } from "../src/index.js";

/** Per lesson: a choice that meets the objective and one that does not (from the curator's real play-outs). */
const ANSWERS: Record<string, { good: number | "stop"; bad: number | "stop" }> = {
  swing: { good: 8, bad: 4 },
  reach: { good: 8, bad: 4 },
  walls: { good: "stop", bad: 2 },
  "raid-or-guard": { good: 8, bad: "stop" },
  both: { good: 1, bad: 4 },
};

describe("lessons", () => {
  it("has the five lessons in order", () => {
    expect(LESSONS.map((l) => l.id)).toEqual(["swing", "reach", "walls", "raid-or-guard", "both"]);
  });

  it.each(LESSONS.map((l) => [l.id, l] as const))("%s: the position reproduces exactly", (_, l) => {
    expect(stateHash(startLesson(l).state)).toBe(l.positionHash);
  });

  it.each(LESSONS.map((l) => [l.id, l] as const))("%s: the intended choice meets the objective", (id, l) => {
    const run = startLesson(l);
    playLessonChoice(run, ANSWERS[id]?.good as never, l.objective.ticks);
    expect(checkObjective(run)).toBe("met");
  });

  it.each(LESSONS.map((l) => [l.id, l] as const))("%s: a clearly worse choice does not", (id, l) => {
    const run = startLesson(l);
    playLessonChoice(run, ANSWERS[id]?.bad as never, l.objective.ticks);
    expect(checkObjective(run)).toBe("failed");
  });
});

describe("demos", () => {
  it("the defender beats the beginner and loses to the raider on the demo board", () => {
    const outcome = (i: number) => {
      const d = startDemo(DEMOS[i] as Demo);
      while (!d.state.result) stepMatch(d.state, [d.cyan.think(d.state), d.amber.think(d.state)]);
      return d.state.result.winner;
    };
    expect(outcome(0)).toBe(0);
    expect(outcome(1)).toBe(1);
  });
});
