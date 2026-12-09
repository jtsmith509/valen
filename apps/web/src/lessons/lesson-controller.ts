import type { ArcadeAi } from "@valen/ai";
import {
  checkObjective,
  type Demo,
  exposed,
  forecastOptions,
  isDecisionPoint,
  type Lesson,
  type LessonRun,
  lessonProfile,
  nextSite,
  type ObjectiveStatus,
  type OptionForecast,
  type ReachOwner,
  reachMap,
  startDemo,
  startLesson,
  stepLesson,
  targets,
} from "@valen/coach";
import { type ArcadeState, type Command, type GameEvent, stepMatch } from "@valen/engine";
import type { CellFx } from "../game/controller.js";

/** What the coach shows at a pause, computed once per pause from the real engine. */
export interface CoachView {
  readonly forecasts: readonly OptionForecast[];
  readonly reach: readonly ReachOwner[];
  readonly exposed: readonly number[];
  readonly targets: readonly number[];
}

const FX_LIFETIME_MS = 800;
/** Lessons and demos run at half speed between pauses, so there is time to watch. */
const LESSON_SPEED = 0.5;
/** A "stop" at a pause holds the piece this long before asking again. */
const HOLD_TICKS = 50;
export const FORECAST_TICKS = 150;

/**
 * Drives a lesson (Blue is the player, paused at each of Blue's decision points) or a demo (both sides AI).
 * Exposes the same fields the board renderer reads from a match controller.
 */
export class LessonController {
  state!: ArcadeState;
  lesson: Lesson | null = null;
  demo: Demo | null = null;
  private run: LessonRun | null = null;
  private demoAis: { cyan: ArcadeAi; amber: ArcadeAi } | null = null;
  private pending: Command[] = [];
  private accumulator = 0;
  private previousSite = -1;
  private holdUntil = -1;
  /** The tick after a choice: the site change the choice itself causes is not a new question. */
  private justChose = false;
  /** Waiting for the player's choice (turn-based). */
  waiting = false;
  /** Turn-based (false) or real time at lesson speed (true). */
  live = false;
  paused = false;
  readonly countdownMs = 0;
  status: ObjectiveStatus = "pending";
  coach: CoachView | null = null;
  showHint = false;
  claims: CellFx[] = [];
  bumps: CellFx[] = [];
  clock = 0;

  get alpha(): number {
    return this.waiting || this.paused ? 0 : Math.min(1, this.accumulator / this.state.rules.tickMs);
  }

  startLesson(l: Lesson): void {
    this.reset();
    this.lesson = l;
    this.run = startLesson(l);
    this.state = this.run.state;
    this.previousSite = nextSite(this.state, 0);
    this.pauseForChoice();
  }

  startDemo(d: Demo): void {
    this.reset();
    this.demo = d;
    const x = startDemo(d);
    this.state = x.state;
    this.demoAis = { cyan: x.cyan, amber: x.amber };
  }

  restart(): void {
    if (this.lesson) this.startLesson(this.lesson);
    else if (this.demo) this.startDemo(this.demo);
  }

  private reset(): void {
    this.lesson = null;
    this.demo = null;
    this.run = null;
    this.demoAis = null;
    this.pending = [];
    this.accumulator = 0;
    this.holdUntil = -1;
    this.waiting = false;
    this.live = false;
    this.paused = false;
    this.status = "pending";
    this.coach = null;
    this.showHint = false;
    this.claims = [];
    this.bumps = [];
  }

  /** The player's choice (or, live, any command). A stop at a pause holds the piece for a second. */
  input(cmd: Command): void {
    if (!this.run || this.status !== "pending" || cmd.type === "resign") return;
    if (this.waiting) {
      this.waiting = false;
      this.coach = null;
      this.justChose = true;
      if (cmd.type === "stop") this.holdUntil = this.state.tick + HOLD_TICKS;
    }
    this.pending.push(cmd);
  }

  setLive(live: boolean): void {
    this.live = live;
    if (live && this.waiting) {
      this.waiting = false;
      this.coach = null;
    } else if (!live && this.run && this.status === "pending") this.pauseForChoice();
  }

  togglePause(): void {
    this.paused = !this.paused;
  }

  private pauseForChoice(): void {
    if (!this.run || this.live) return;
    this.waiting = true;
    const s = this.state;
    this.coach = {
      forecasts: forecastOptions(s, 0, {
        horizonTicks: FORECAST_TICKS,
        opponent: lessonProfile(this.run.lesson.prelude.amber.profile),
        opponentAi: this.run.opponent,
        seed: s.tick,
      }),
      reach: reachMap(s),
      exposed: exposed(s, 0),
      targets: targets(s, 0),
    };
  }

  advance(dtMs: number): void {
    this.clock += dtMs;
    if (this.paused || this.waiting || this.state.result || this.status !== "pending") return;
    const tickMs = this.state.rules.tickMs;
    this.accumulator += Math.min(dtMs, 200) * LESSON_SPEED;
    while (this.accumulator >= tickMs) {
      this.accumulator -= tickMs;
      if (this.run) {
        stepLesson(this.run, this.pending);
        this.pending = [];
        this.collectFx(this.state.events);
        this.status = checkObjective(this.run);
        if (this.status !== "pending") return;
        const decide =
          !this.justChose && isDecisionPoint(this.state, this.previousSite, 0) && this.state.tick >= this.holdUntil;
        this.justChose = false;
        this.previousSite = nextSite(this.state, 0);
        if (decide && !this.live) {
          this.accumulator = 0;
          this.pauseForChoice();
          return;
        }
      } else if (this.demoAis) {
        const s = this.state;
        stepMatch(s, [this.demoAis.cyan.think(s), this.demoAis.amber.think(s)]);
        this.collectFx(s.events);
        if (s.result) return;
      }
    }
  }

  private collectFx(events: readonly GameEvent[]): void {
    for (const e of events) {
      if (e.type === "claim") this.claims.push({ cell: e.cell, player: e.player, at: this.clock });
      if (e.type === "blocked") this.bumps.push({ cell: e.target, player: e.piece, at: this.clock });
    }
    const cutoff = this.clock - FX_LIFETIME_MS;
    this.claims = this.claims.filter((f) => f.at >= cutoff);
    this.bumps = this.bumps.filter((f) => f.at >= cutoff);
  }

  /** Margin gained since the lesson began. */
  get marginGained(): number {
    if (!this.run) return 0;
    return this.state.counts[0] - this.state.counts[1] - this.run.start.margin;
  }

  /** Ticks left before the objective is judged. */
  get ticksLeft(): number {
    if (!this.run) return 0;
    return Math.max(0, this.run.lesson.objective.ticks - (this.state.tick - this.run.start.tick));
  }
}
