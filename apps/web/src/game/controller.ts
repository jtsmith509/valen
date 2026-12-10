import { ArcadeAi, aiProfile, resolveAiProfileId } from "@valen/ai";
import {
  type ArcadeRules,
  type ArcadeState,
  type BoardComplexity,
  type Command,
  createMatch,
  deriveSeed,
  type GameEvent,
  generateBoard,
  getRuleset,
  MatchRecorder,
  MICRO_RULES_V0_1,
  type Replay,
  stepMatch,
} from "@valen/engine";

export interface MatchSetup {
  seed: number;
  complexity: BoardComplexity;
  difficulty: string;
  /** Ruleset key (`id@version`) from RULESETS; `micro@0.1.0` is the stable one, the rest are experiments. */
  rules: string;
  /** Match time limit in seconds, or null for no limit. A match option: the ruleset is unchanged. */
  timeLimit: number | null;
  /** Whether the player picked the rules (menu or URL). If not, the rules follow the opponent's default. */
  rulesChosen: boolean;
}

/**
 * Time-limit presets offered in the menu, in seconds. The longest game is 60 minutes (Josh, decision 0022), so
 * the menu has no "No limit"; an old `time=none` link opens a 60-minute game.
 */
export const MAX_TIME_LIMIT = 3600;
export const TIME_LIMITS: readonly (number | null)[] = [60, 120, 180, 300, MAX_TIME_LIMIT];
export const DEFAULT_TIME_LIMIT = 60;

/** Reads a time limit from a URL value: a preset number of seconds, or "none" (now the 60-minute maximum). Anything else: null. */
export function parseTimeLimit(text: string | null): { value: number | null } | null {
  if (text === "none") return { value: MAX_TIME_LIMIT };
  const n = text !== null && /^\d{1,4}$/.test(text) ? Number(text) : Number.NaN;
  return TIME_LIMITS.includes(n) ? { value: n } : null;
}

export const timeLimitParam = (t: number | null): string => (t === null ? "none" : String(t));

/**
 * Default rules: ten timed plateaus, each faster than the last, the same against every opponent (Josh,
 * 2026-12-09: "the experience of speed should be the same in every game, but the skill and accuracy of your
 * opponent varies"; decisions 0018 and 0022). Difficulty comes only from the opponent. Fortified squares were the
 * default for a day (decision 0021) and are off again (Josh, 2026-12-10: "Fortress mode does not work in practice.
 * Turn it off in the live game."); `micro-ramp-fortify@0.1.0` still opens from a link.
 */
export const DEFAULT_RULES = "micro-ramp@0.3.0";
export function defaultRulesFor(_difficulty: string): string {
  return DEFAULT_RULES;
}

/**
 * Rulesets offered in the Rules menu (decision 0018). Every other ruleset stays registered for links, replays and
 * simulations, and a link to one still opens it, but the menu does not offer it.
 */
export const MENU_RULES: readonly string[] = [DEFAULT_RULES, "micro@0.1.0", "micro-slow@0.1.0"];

export interface CellFx {
  cell: number;
  player: number;
  at: number;
}

const COUNTDOWN_MS = 2400;
const FX_LIFETIME_MS = 800;
const MAX_STEPS_PER_FRAME = 12;

/** Board seeds are unsigned 32-bit integers everywhere: generator, URLs and replays. */
export const MAX_SEED = 0xffffffff;

export function parseSeed(text: string | null): number | null {
  if (text === null || !/^\d{1,10}$/.test(text)) return null;
  const n = Number(text);
  return n <= MAX_SEED ? n : null;
}

export function randomSeed(): number {
  const buf = new Uint32Array(1);
  globalThis.crypto?.getRandomValues?.(buf);
  return buf[0] || Math.floor(Math.random() * (MAX_SEED + 1));
}

/**
 * Generate the board and match for a setup. If the generator cannot produce a valid board for the seed
 * (possible by contract, never observed in a 200,000-board sweep), fall back to derived seeds so the
 * player always gets a playable board; the returned setup names the board actually used.
 */
function buildMatch(requested: MatchSetup): { setup: MatchSetup; rules: ArcadeRules; state: ArcadeState } {
  const setup = { ...requested, difficulty: resolveAiProfileId(requested.difficulty) };
  const found = getRuleset(setup.rules);
  // Only one-panel rules are playable here until the two-panel client exists (decision 0024).
  const rules = found && (found.panels ?? 1) === 1 ? found : MICRO_RULES_V0_1;
  setup.rules = `${rules.id}@${rules.version}`;
  let lastError: unknown;
  for (let k = 0; k < 8; k++) {
    const seed = k === 0 ? setup.seed : deriveSeed(setup.seed, 0xfa11 + k);
    try {
      const board = generateBoard(seed, { complexity: setup.complexity });
      const durationTicks = setup.timeLimit === null ? null : Math.round((setup.timeLimit * 1000) / rules.tickMs);
      return { setup: { ...setup, seed }, rules, state: createMatch(rules, board, { durationTicks }) };
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError;
}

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
    // Build the whole replacement match before touching the current one, so a failure leaves the
    // running game intact.
    const next = buildMatch(setup);
    this.setup = next.setup;
    this.rules = next.rules;
    this.state = next.state;
    this.ai = new ArcadeAi(1, aiProfile(next.setup.difficulty), (next.setup.seed ^ 0x5bd1e995) >>> 0);
    this.recorder = new MatchRecorder(next.rules, next.state.board, next.state.durationTicks);
    this.pending = [];
    this.accumulator = 0;
    this.lagMs = 0;
    this.countdownMs = COUNTDOWN_MS;
    this.paused = false;
    this.claims = [];
    this.bumps = [];
    this.lastReplay = null;
  }

  /** Queue a movement command for the next tick. Ignored while paused, counting down or finished. */
  input(cmd: Command): void {
    if (cmd.type === "resign") {
      this.resign();
      return;
    }
    if (this.state.result || this.paused || this.countdownMs > 0) return;
    this.pending.push(cmd);
  }

  /**
   * Resignation is always available while the match is live, including while paused or counting
   * down. It is applied as a recorded tick of its own, so replays reproduce it.
   */
  resign(): void {
    if (this.state.result) return;
    this.pending = [];
    this.step([[{ type: "resign" }], []]);
    this.finishIfOver();
  }

  togglePause(): void {
    if (this.state.result) return;
    this.paused = !this.paused;
    this.pending = [];
  }

  /** Pause when the page is hidden (tab switch, phone lock), rather than silently losing time. */
  pauseForBackground(): void {
    if (!this.state.result && !this.paused) {
      this.paused = true;
      this.pending = [];
    }
  }

  /** Fraction of the way through the current tick, for interpolation (always within 0..1). */
  get alpha(): number {
    return Math.min(1, Math.max(0, this.accumulator / this.rules.tickMs));
  }

  /** Simulation time this device could not keep up with and dropped, in ms (0 on healthy devices). */
  lagMs = 0;

  advance(dtMs: number): void {
    this.clock += dtMs;
    if (this.paused || this.state.result) return;
    if (this.countdownMs > 0) {
      this.countdownMs = Math.max(0, this.countdownMs - dtMs);
      return;
    }
    // Bound the work per frame. Frames longer than this (e.g. a stalled device) are not caught up:
    // the dropped time is measured in lagMs instead of silently skewing the clock.
    const budget = MAX_STEPS_PER_FRAME * this.rules.tickMs;
    if (dtMs > budget) this.lagMs += dtMs - budget;
    this.accumulator += Math.min(dtMs, budget);
    let steps = 0;
    while (this.accumulator >= this.rules.tickMs && steps < MAX_STEPS_PER_FRAME && !this.state.result) {
      this.accumulator -= this.rules.tickMs;
      steps++;
      const inputs: [Command[], Command[]] = [this.pending, this.ai.think(this.state)];
      this.pending = [];
      this.step(inputs);
    }
    if (this.accumulator >= this.rules.tickMs) {
      // Debt beyond one tick is dropped and reported, keeping interpolation meaningful.
      const excess = this.accumulator - (this.accumulator % this.rules.tickMs);
      this.lagMs += excess;
      this.accumulator -= excess;
    }
    this.finishIfOver();
  }

  private step(inputs: [Command[], Command[]]): void {
    this.recorder.record(this.state.tick, inputs);
    stepMatch(this.state, inputs);
    this.collectFx(this.state.events);
  }

  private finishIfOver(): void {
    if (this.state.result && !this.lastReplay) {
      this.accumulator = 0;
      this.lastReplay = this.recorder.finish(this.state);
    }
  }

  private collectFx(events: readonly GameEvent[]): void {
    for (const e of events) {
      if (e.type === "claim") this.claims.push({ cell: e.cell, player: e.player, at: this.clock });
      if (e.type === "blocked") this.bumps.push({ cell: e.target, player: e.piece, at: this.clock });
      if (e.type === "enclosed") this.claims.push({ cell: e.cell, player: e.player, at: this.clock });
      if (e.type === "cut") this.bumps.push({ cell: e.cell, player: e.player, at: this.clock });
    }
    const cutoff = this.clock - FX_LIFETIME_MS;
    this.claims = this.claims.filter((f) => f.at >= cutoff);
    this.bumps = this.bumps.filter((f) => f.at >= cutoff);
  }
}
