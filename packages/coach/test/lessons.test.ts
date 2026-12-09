import { type Command, stateHash, stepMatch } from "@valen/engine";
import { describe, expect, it } from "vitest";
import {
  checkObjective,
  DEMOS,
  type Demo,
  forecastOptions,
  isDecisionPoint,
  LESSONS,
  type Lesson,
  lessonProfile,
  nextSite,
  playLessonChoice,
  startDemo,
  startLesson,
  stepLesson,
} from "../src/index.js";

/** Per lesson: a choice that meets the objective and one that does not (from the curator's real play-outs). */
const ANSWERS: Record<string, { good: number | "stop"; bad: number | "stop" }> = {
  swing: { good: 8, bad: 4 },
  reach: { good: 8, bad: 4 },
  walls: { good: "stop", bad: 2 },
  "raid-or-guard": { good: 8, bad: "stop" },
  mark: { good: 1, bad: 8 },
  both: { good: 8, bad: 1 },
};

describe("lessons", () => {
  it("has the six lessons in order", () => {
    expect(LESSONS.map((l) => l.id)).toEqual(["swing", "reach", "walls", "raid-or-guard", "mark", "both"]);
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
    expect(outcome(2)).toBe(0); // the raider that marks beats the pure raider
  });
});

/** Plays a lesson turn by turn as the lessons screen does, always taking the coach's top option. */
function followCoach(l: Lesson): string {
  const run = startLesson(l);
  let prev = nextSite(run.state, 0);
  let holdUntil = -1;
  let pending: Command[] = [];
  let justChose = false;
  let ask = true;
  while (checkObjective(run) === "pending") {
    if (ask) {
      const top = forecastOptions(run.state, 0, {
        horizonTicks: 150,
        opponent: lessonProfile(l.prelude.amber.profile),
        opponentAi: run.opponent,
        seed: run.state.tick,
      })[0];
      if (!top) break;
      pending = top.choice === "stop" ? [{ type: "stop" }] : [{ type: "move", dir: top.choice }];
      if (top.choice === "stop") holdUntil = run.state.tick + 50;
      justChose = true;
    }
    stepLesson(run, pending);
    pending = [];
    ask = !justChose && isDecisionPoint(run.state, prev, 0) && run.state.tick >= holdUntil;
    justChose = false;
    prev = nextSite(run.state, 0);
  }
  return checkObjective(run);
}

describe("following the coach", () => {
  it.each(LESSONS.map((l) => [l.id, l] as const))(
    "%s: taking the top option at every pause meets the objective",
    (_, l) => {
      expect(followCoach(l)).toBe("met");
    },
  );
});
