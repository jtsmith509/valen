import { type AiProfile, ArcadeAi, aiProfile, styleProfile } from "@valen/ai";
import {
  type ArcadeState,
  type BoardComplexity,
  type Command,
  createMatch,
  generateBoard,
  getRuleset,
  type PlayerId,
  stepMatch,
} from "@valen/engine";
import { type Choice, playChoiceOn } from "./forecast.js";
import type { Demo } from "./lessons-data.js";

/**
 * What the player must achieve from the lesson position:
 * - gainMargin: improve (own − opponent squares) by at least `atLeast` within `ticks`;
 * - keepSquares: lose none of `cells` for `ticks`.
 */
export type Objective =
  | { readonly kind: "gainMargin"; readonly ticks: number; readonly atLeast: number }
  | { readonly kind: "keepSquares"; readonly cells: readonly number[]; readonly ticks: number };

/** A player in a lesson position, by AI profile (a menu id or a style id) and seed. */
export interface LessonPlayer {
  readonly profile: string;
  readonly seed: number;
}

export interface Lesson {
  readonly id: string;
  readonly title: string;
  /** The concept, one or two sentences. Fixed copy: never a claim about the live position. */
  readonly intro: string;
  /** What to do, in one sentence. */
  readonly task: string;
  readonly hint: string;
  readonly rules: string;
  readonly board: { readonly seed: number; readonly complexity: BoardComplexity };
  /**
   * The position is the real game these two AIs play on this board up to `startTick` (deterministic from the
   * seeds), so every lesson position is legal and reproducible. The player then takes over Blue; Amber's AI plays on.
   */
  readonly prelude: { readonly cyan: LessonPlayer; readonly amber: LessonPlayer; readonly startTick: number };
  readonly objective: Objective;
  /** Pinned digest of the starting position (tests fail loudly if a change moves it). */
  readonly positionHash: string;
}

export interface LessonRun {
  readonly lesson: Lesson;
  readonly state: ArcadeState;
  readonly opponent: ArcadeAi;
  /** Squares and owner at the start, for objectives. */
  readonly start: { readonly tick: number; readonly margin: number; readonly owner: readonly number[] };
}

/** Profile by id: style ids (defender, raider, balanced) or menu ids (beginner … expert). */
export function lessonProfile(id: string): AiProfile {
  // The raider that also marks the opposing piece (decision 0014's finding): the raider with chase 0.6.
  if (id === "raider-chase") return { ...styleProfile("raider"), id, label: "Raider + marking", chaseWeight: 0.6 };
  return ["defender", "raider", "balanced", "interceptor"].includes(id) ? styleProfile(id) : aiProfile(id);
}

/** Plays the prelude and returns the lesson position with Amber's AI ready to continue. */
/**
 * Lesson and demo positions are hand-picked fixed boards, not random ones, so they stay on the board standard they
 * were curated on (standard 1) and never move when the random-board standard changes (decision 0019).
 */
export const LESSON_BOARD_STANDARD = 1 as const;

export function startLesson(l: Lesson): LessonRun {
  const rules = getRuleset(l.rules);
  if (!rules) throw new Error(`unknown ruleset ${l.rules}`);
  const s = createMatch(
    rules,
    generateBoard(l.board.seed, { complexity: l.board.complexity, standard: LESSON_BOARD_STANDARD }),
    {
      durationTicks: null,
    },
  );
  const cyan = new ArcadeAi(0, lessonProfile(l.prelude.cyan.profile), l.prelude.cyan.seed);
  const amber = new ArcadeAi(1, lessonProfile(l.prelude.amber.profile), l.prelude.amber.seed);
  while (s.tick < l.prelude.startTick && !s.result) stepMatchWith(s, cyan.think(s), amber.think(s));
  return { lesson: l, state: s, opponent: amber, start: { tick: s.tick, margin: margin(s, 0), owner: [...s.owner] } };
}

function stepMatchWith(s: ArcadeState, a: Command[], b: Command[]) {
  stepMatch(s, [a, b]);
}

/** One tick of the lesson: the player's commands for Blue, Amber by its AI. */
export function stepLesson(run: LessonRun, commands: readonly Command[]): void {
  stepMatchWith(run.state, [...commands], run.opponent.think(run.state));
}

const margin = (s: ArcadeState, p: PlayerId) => s.counts[p] - s.counts[(1 - p) as PlayerId];

export type ObjectiveStatus = "pending" | "met" | "failed";

/** Whether the objective is met, failed, or still open at the current tick. */
export function checkObjective(run: LessonRun): ObjectiveStatus {
  const o = run.lesson.objective;
  const s = run.state;
  const elapsed = s.tick - run.start.tick;
  if (o.kind === "gainMargin") {
    // Judged when the time is up, so a lead that slips away before then does not count.
    if (elapsed < o.ticks && !s.result) return "pending";
    return margin(s, 0) - run.start.margin >= o.atLeast ? "met" : "failed";
  }
  if (o.cells.some((c) => s.owner[c] !== 0)) return "failed";
  return elapsed >= o.ticks || s.result ? "met" : "pending";
}

/** Margin gained since the lesson started. */
export const marginGained = (run: LessonRun) => margin(run.state, 0) - run.start.margin;

/**
 * Plays a choice from the lesson position for `ticks`, the player continued by the advanced AI and Amber by the
 * lesson's own opponent (mutates the run). For tests and the curator: what that choice really leads to.
 */
export function playLessonChoice(run: LessonRun, choice: Choice, ticks: number, seed = 1) {
  const mine = new ArcadeAi(0, aiProfile("advanced"), seed);
  return playChoiceOn(run.state, 0, choice, ticks, mine, run.opponent);
}

/** Starts a demo: both sides AI. */
export function startDemo(d: Demo): { state: ArcadeState; cyan: ArcadeAi; amber: ArcadeAi } {
  const rules = getRuleset(d.rules);
  if (!rules) throw new Error(`unknown ruleset ${d.rules}`);
  const state = createMatch(
    rules,
    generateBoard(d.board.seed, { complexity: d.board.complexity, standard: LESSON_BOARD_STANDARD }),
    {
      durationTicks: d.ticks,
    },
  );
  return {
    state,
    cyan: new ArcadeAi(0, lessonProfile(d.cyan.profile), d.cyan.seed),
    amber: new ArcadeAi(1, lessonProfile(d.amber.profile), d.amber.seed),
  };
}
