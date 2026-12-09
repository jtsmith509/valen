/// <reference types="node" />
/**
 * Lesson curator (decision 0014): plays AI games on candidate boards and, at Blue's decision points, plays every
 * choice out for real (Amber by the lesson opponent, Blue continued by the advanced AI). It prints positions where
 * one kind of choice clearly beats the others, for each lesson theme. A person picks from the list; the chosen
 * position is frozen in packages/coach/src/lessons-data.ts.
 *
 * Run: pnpm exec tsx packages/sim/src/curate-lessons.ts [firstSeed] [count] [complexity]
 */
import { ArcadeAi } from "@valen/ai";
import {
  isDecisionPoint,
  LESSON_BOARD_STANDARD,
  type Lesson,
  legalChoices,
  lessonProfile,
  nextSite,
  playLessonChoice,
  startLesson,
} from "@valen/coach";
import { type BoardComplexity, createMatch, generateBoard, getRuleset, stepMatch } from "@valen/engine";

const RULES = "micro-slow@0.1.0";
const HORIZON = 150;

function lessonAt(seed: number, complexity: BoardComplexity, startTick: number): Lesson {
  return {
    id: "candidate",
    title: "",
    intro: "",
    task: "",
    hint: "",
    rules: RULES,
    board: { seed, complexity },
    prelude: {
      cyan: { profile: "intermediate", seed: seed + 1 },
      amber: { profile: "novice", seed: seed + 2 },
      startTick,
    },
    objective: { kind: "gainMargin", ticks: HORIZON, atLeast: 0 },
    positionHash: "",
  };
}

const first = Number(process.argv[2] ?? 100);
const count = Number(process.argv[3] ?? 20);
const complexity = (process.argv[4] ?? "advanced") as BoardComplexity;
for (let seed = first; seed < first + count; seed++) {
  // Find Blue's decision points in the prelude game itself.
  const l0 = lessonAt(seed, complexity, 0);
  const s = createMatch(
    getRuleset(RULES) as never,
    generateBoard(seed, { complexity, standard: LESSON_BOARD_STANDARD }),
    { durationTicks: null },
  );
  const cyan = new ArcadeAi(0, lessonProfile(l0.prelude.cyan.profile), l0.prelude.cyan.seed);
  const amber = new ArcadeAi(1, lessonProfile(l0.prelude.amber.profile), l0.prelude.amber.seed);
  let site = -1;
  const points: number[] = [];
  const takenFromCyan = new Map<number, number>(); // cell -> tick Amber took it from Blue
  const recent = new Map<number, Set<number>>();
  while (s.tick < 1500 && !s.result) {
    if (s.tick >= 300 && isDecisionPoint(s, site, 0) && legalChoices(s, 0).length >= 3) {
      points.push(s.tick);
      recent.set(
        s.tick,
        new Set([...takenFromCyan].filter(([c, t]) => s.tick - t <= 250 && s.owner[c] === 1).map(([c]) => c)),
      );
    }
    site = nextSite(s, 0);
    stepMatch(s, [cyan.think(s), amber.think(s)]);
    for (const e of s.events)
      if (e.type === "claim" && e.player === 1 && e.previous === 0) takenFromCyan.set(e.cell, s.tick);
  }
  for (const tick of points.filter((_, i) => i % 3 === 0)) {
    const lesson = lessonAt(seed, complexity, tick);
    const choices = legalChoices(startLesson(lesson).state, 0);
    const outs = choices.map((c) => playLessonChoice(startLesson(lesson), c, HORIZON));
    outs.sort((a, b) => b.margin - a.margin);
    const best = outs[0];
    const rest = outs.slice(1);
    if (!best || rest.length === 0) continue;
    const gap = best.margin - Math.max(...rest.map((o) => o.margin));
    const stop = outs.find((o) => o.choice === "stop");
    const tags: string[] = [];
    const neutralBest = outs.filter((o) => o.retaken === 0 && o.gained >= 3).sort((a, b) => b.margin - a.margin)[0];
    if (best.retaken >= 5 && neutralBest && best.margin - neutralBest.margin >= 5) tags.push("swing");
    if (best.retaken === 0 && best.gained >= 4 && gap >= 3) tags.push("reach");
    const mover = outs.filter((o) => o.choice !== "stop").sort((a, b) => b.margin - a.margin)[0];
    if (stop && mover && mover.lost >= 3 && stop.lost === 0) tags.push("walls");
    if (stop && best.choice !== "stop" && best.retaken >= 2 && best.margin - stop.margin >= 5)
      tags.push("raid-or-guard");
    // Doing both: the best choice wins back squares Amber took from Blue in the last 5 s.
    const lostRecently = recent.get(tick) ?? new Set<number>();
    const won = best.retakenCells.filter((c) => lostRecently.has(c)).length;
    if (won >= 3 && gap >= 3) tags.push(`both(${won})`);
    // Marking: the best choice stays closest to Amber's piece, and a choice that runs off to claim more does worse.
    const closest = Math.min(...outs.map((o) => o.meanGap));
    const runner = rest.find(
      (o) => o.gained + o.retaken > best.gained + best.retaken && o.meanGap > best.meanGap + 1.5,
    );
    if (best.meanGap === closest && best.meanGap <= 3 && runner && best.margin - runner.margin >= 3) tags.push("mark");
    if (tags.includes("mark") && best.retaken >= 3) tags.push("raid-mark");
    if (tags.length === 0) continue;
    const fmt = (o: (typeof outs)[number]) =>
      `${o.choice}: +${o.gained}n +${o.retaken}r -${o.lost} m${o.margin >= 0 ? "+" : ""}${o.margin} g${o.meanGap}`;
    console.log(`${tags.join(",")}\tseed ${seed} tick ${tick}\t${outs.map(fmt).join(" | ")}`);
  }
}
