import { ArcadeAi } from "@valen/ai";
import {
  type ArcadeState,
  type Command,
  cellCount,
  createMatch,
  dominanceCellsFor,
  getRuleset,
  stepMatch,
} from "@valen/engine";
import { lessonProfile } from "./lessons.js";
import { type Sketch, sketchBoard } from "./sketch.js";

/**
 * The Basics chapter: one idea per step, on a tiny hand-drawn board, with one thing to do and no numbers.
 * The game only moves while your piece is moving: when it stops (at a junction or the end of a path) everything
 * waits for you.
 */
export type BasicGoal =
  /** Enter a star square. */
  | { readonly kind: "reach" }
  /** Own at least this many squares. */
  | { readonly kind: "claim"; readonly count: number }
  /** Take back this many of Amber's squares. */
  | { readonly kind: "takeBack"; readonly count: number }
  /** Have more squares than Amber once this much play time has passed. */
  | { readonly kind: "lead"; readonly ticks: number }
  /** Win the (short, timed) game. */
  | { readonly kind: "win" };

export interface BasicStep {
  readonly id: string;
  readonly title: string;
  /** The one idea, in a sentence or two of plain words. */
  readonly say: string;
  /** The one thing to do. */
  readonly task: string;
  /** Said when the step is done: what just happened, in plain words. */
  readonly done: string;
  /** Said when the step fails (only steps that can fail). */
  readonly retry?: string;
  readonly sketch: readonly string[];
  /** Amber: "still" (never moves) or an AI profile id. */
  readonly amber: "still" | string;
  /** Play time for a timed game (the win step), in ticks. */
  readonly durationTicks?: number;
  readonly goal: BasicGoal;
}

/** Every step uses the slower pieces (240 ms per square). */
export const BASICS_RULES = "micro-slow@0.1.0";

export const BASICS: readonly BasicStep[] = [
  {
    id: "piece",
    title: "Your piece",
    say: "The glowing dot is your piece. It moves along the lines, which are paths.",
    task: "Press → (or swipe right) to move to the star.",
    done: "Your piece slides by itself until the path ends.",
    sketch: ["C-o-o-o-* x"],
    amber: "still",
    goal: { kind: "reach" },
  },
  {
    id: "claim",
    title: "Claim squares",
    say: "Every square your piece enters turns blue. That square is yours, even after you leave it.",
    task: "Make 8 squares blue.",
    done: "The more squares are blue, the better you are doing.",
    sketch: ["C-o-o-o x", "|     |  ", "o-o-o-o ."],
    amber: "still",
    goal: { kind: "claim", count: 8 },
  },
  {
    id: "junction",
    title: "Junctions",
    say: "Where paths split is a junction. Your piece stops there and waits for you to pick a way.",
    task: "Get to the star.",
    done: "At every junction, you choose. Choosing well is the whole game.",
    sketch: ["C-o-o-o-o", "    |    ", "x . o-o-*"],
    amber: "still",
    goal: { kind: "reach" },
  },
  {
    id: "amber",
    title: "Meet Amber",
    say: "This is Amber, the player you play against. The orange squares are Amber's.",
    task: "Take back 3 orange squares by moving onto them.",
    done: "Taking back a square counts double: Amber loses one and you gain one.",
    sketch: ["C-a-a-a-o", "        |", "A . . o-o"],
    amber: "still",
    goal: { kind: "takeBack", count: 3 },
  },
  {
    id: "amber-moves",
    title: "Amber moves too",
    say: "Amber claims squares and takes yours back, just like you. Amber only moves while you do.",
    task: "Have more squares than Amber when the time bar runs out.",
    done: "You stayed ahead. Fresh squares and Amber's squares both help.",
    retry: "Amber got ahead this time. Look for long paths of squares that are not yours yet.",
    sketch: ["C-o-o-o-o", "|   |   |", "o-o-o-o-o", "|   |   |", "o-o-o-o-A"],
    amber: "beginner",
    durationTicks: 750,
    goal: { kind: "lead", ticks: 750 },
  },
  {
    id: "win",
    title: "How to win",
    say: "When time runs out, whoever has more squares wins. Hold almost the whole board for 3 seconds and you win straight away.",
    task: "Win this short game.",
    done: "You won! You know the whole game now. Next: how to attack and defend.",
    retry: "Amber won this one. Keep moving: a piece that stands still claims nothing.",
    sketch: [
      "C-o-o-o-o",
      "|   |   |",
      "o-o-o-o-o",
      "|   |   |",
      "o-o-o-o-o",
      "|   |   |",
      "o-o-o-o-o",
      "|   |   |",
      "o-o-o-o-A",
    ],
    amber: "beginner",
    durationTicks: 1500,
    goal: { kind: "win" },
  },
];

export interface StepRun {
  readonly step: BasicStep;
  readonly sketch: Sketch;
  readonly state: ArcadeState;
  readonly amber: ArcadeAi | null;
  /** Amber's squares taken back so far. */
  retaken: number;
  /** A star square has been entered. */
  reached: boolean;
}

export function startStep(step: BasicStep, seed = 1): StepRun {
  const base = getRuleset(BASICS_RULES);
  if (!base) throw new Error(`unknown ruleset ${BASICS_RULES}`);
  const sketch = sketchBoard(step.sketch);
  const rules = { ...base, dominanceCells: dominanceCellsFor(cellCount(sketch.board)) };
  const state = createMatch(rules, sketch.board, { durationTicks: step.durationTicks ?? null });
  // Squares the sketch hands out before play (Amber's squares for the take-back step).
  for (const [cells, p] of [
    [sketch.marks.amber, 1],
    [sketch.marks.cyan, 0],
  ] as const) {
    for (const c of cells) {
      if (state.owner[c] === 0 || state.owner[c] === 1) state.counts[state.owner[c] as 0 | 1]--;
      state.owner[c] = p;
      state.counts[p]++;
    }
  }
  // A hidden Amber owns nothing on the board.
  if (sketch.amberHidden) {
    state.owner[sketch.board.starts[1]] = -1;
    state.counts[1] = 0;
  }
  const amber = step.amber === "still" ? null : new ArcadeAi(1, lessonProfile(step.amber), seed);
  return { step, sketch, state, amber, retaken: 0, reached: false };
}

/** One tick: Blue's commands, Amber by its AI (or still). */
export function tick(run: StepRun, commands: readonly Command[]): void {
  const s = run.state;
  if (s.result) return;
  const before = [...s.owner];
  stepMatch(s, [[...commands], run.amber ? run.amber.think(s) : []]);
  for (let c = 0; c < s.owner.length; c++) if (before[c] === 1 && s.owner[c] === 0) run.retaken++;
  if (run.sketch.marks.star.includes(s.pieces[0]?.cell ?? -1)) run.reached = true;
}

/** Whether the game is waiting for you: your piece is stopped (and the step is still open). */
export function needsInput(run: StepRun): boolean {
  return run.state.pieces[0]?.heading === null && stepStatus(run) === "pending";
}

/**
 * Plays one of your commands and runs the game until your piece stops again or the step ends. For tests and
 * for a turn-by-turn feel; the screen runs the same ticks at a watchable speed.
 */
export function playTurn(run: StepRun, cmd: Command, maxTicks = 3000): void {
  tick(run, [cmd]);
  for (let i = 0; i < maxTicks && !needsInput(run) && stepStatus(run) === "pending"; i++) tick(run, []);
}

export type StepStatus = "pending" | "met" | "failed";

export function stepStatus(run: StepRun): StepStatus {
  const g = run.step.goal;
  const s = run.state;
  switch (g.kind) {
    case "reach":
      return run.reached ? "met" : "pending";
    case "claim":
      return s.counts[0] >= g.count ? "met" : "pending";
    case "takeBack":
      return run.retaken >= g.count ? "met" : "pending";
    case "lead":
      if (s.tick < g.ticks && !s.result) return "pending";
      return s.counts[0] > s.counts[1] ? "met" : "failed";
    case "win":
      if (!s.result) return "pending";
      return s.result.winner === 0 ? "met" : "failed";
  }
}

/** Fraction of a timed step's play time used (0 for untimed steps). */
export function timeUsed(run: StepRun): number {
  const d = run.step.durationTicks;
  return d ? Math.min(1, run.state.tick / d) : 0;
}
