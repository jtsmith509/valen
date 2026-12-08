import { ArcadeAi, aiProfile } from "@valen/ai";
import {
  type ArcadeRules,
  type ArcadeState,
  type BoardComplexity,
  type Command,
  createMatch,
  type GameEvent,
  generateBoard,
  MatchRecorder,
  MICRO_RULES_V0_1,
  MICRO_STRAIGHT_RULES_V0_1,
  type Replay,
  stepMatch,
} from "@valen/engine";

export interface MatchSetup {
  seed: number;
  complexity: BoardComplexity;
  difficulty: string;
  /** Junction rule: "stop" is the stable ruleset; "straight" is the experimental one. */
  junctions: "stop" | "straight";
}

export interface CellFx {
  cell: number;
  player: number;
  at: number;
}

const COUNTDOWN_MS = 2400;
const FX_LIFETIME_MS = 800;

/**
 * Runs the deterministic fixed-timestep simulation in the browser. Human input is queued and
 * applied at the next tick boundary, exactly like AI input, so neither side gets processing priority.
 */
export class GameController {
  rules: ArcadeRules = MICRO_RULES_V0_1;
  state!: ArcadeState;
  setup!: MatchSetup;
  private ai!: ArcadeAi;
  private recorder!: MatchRecorder;
  private pending: Command[] = [];
  private accumulator = 0;
  /** Countdown before the first tick, in ms. */
  countdownMs = 0;
  paused = false;
  claims: CellFx[] = [];
  bumps: CellFx[] = [];
  lastReplay: Replay | null = null;
  /** Monotonic presentation clock in ms. */
  clock = 0;

  constructor(setup: MatchSetup) {
    this.restart(setup);
  }

  restart(setup: MatchSetup = this.setup): void {
    this.setup = setup;
    this.rules = setup.junctions === "straight" ? MICRO_STRAIGHT_RULES_V0_1 : MICRO_RULES_V0_1;
    const board = generateBoard(setup.seed, { complexity: setup.complexity });
    this.state = createMatch(this.rules, board);
    this.ai = new ArcadeAi(1, aiProfile(setup.difficulty), (setup.seed ^ 0x5bd1e995) >>> 0);
    this.recorder = new MatchRecorder(this.rules, board);
    this.pending = [];
    this.accumulator = 0;
    this.countdownMs = COUNTDOWN_MS;
    this.paused = false;
    this.claims = [];
    this.bumps = [];
    this.lastReplay = null;
  }

  input(cmd: Command): void {
    if (this.state.result || this.paused || this.countdownMs > 0) return;
    this.pending.push(cmd);
  }

  togglePause(): void {
    if (this.state.result) return;
    this.paused = !this.paused;
    this.pending = [];
  }

  /** Fraction of the way through the current tick, for interpolation. */
  get alpha(): number {
    return this.accumulator / this.rules.tickMs;
  }

  advance(dtMs: number): void {
    this.clock += dtMs;
    if (this.paused || this.state.result) return;
    if (this.countdownMs > 0) {
      this.countdownMs = Math.max(0, this.countdownMs - dtMs);
      return;
    }
    // Clamp long frames (tab switches) so the simulation never spirals.
    this.accumulator += Math.min(dtMs, 250);
    let steps = 0;
    while (this.accumulator >= this.rules.tickMs && steps < 12 && !this.state.result) {
      this.accumulator -= this.rules.tickMs;
      steps++;
      const inputs: [Command[], Command[]] = [this.pending, this.ai.think(this.state)];
      this.pending = [];
      this.recorder.record(this.state.tick, inputs);
      stepMatch(this.state, inputs);
      this.collectFx(this.state.events);
    }
    if (this.state.result) {
      this.accumulator = 0;
      this.lastReplay = this.recorder.finish(this.state);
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
}
