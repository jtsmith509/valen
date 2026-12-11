import { ArcadeAi, aiProfile, FieldAi, resolveAiProfileId } from "@valen/ai";
import {
  type ArcadeRules,
  type ArcadeState,
  type BoardComplexity,
  type Command,
  createMatch,
  deriveSeed,
  type GameEvent,
  generateMatchBoard,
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

/**
 * Two-panel mode (plan step 3.3, decision 0024): two boards side by side, one piece each per player, one hand per
 * piece. A prototype behind the Panels setting; one panel stays the default. Josh found half speed (duo@0.2.0)
 * "impossible" (2026-12-10): watching both sides back and forth was the hard part. So two-panel play now opens on
 * the easiest version, slower and with pieces that keep going straight at junctions, and the Rules menu offers the
 * steps up to half speed.
 */
export const TWO_PANEL_RULES = "duo-easy@0.1.0";
/** Two-panel Rules menu, easiest first. */
export const TWO_PANEL_MENU_RULES: readonly string[] = [
  TWO_PANEL_RULES,
  "duo-chain@0.1.0",
  "duo-straight@0.1.0",
  "duo-slow@0.1.0",
  "duo@0.2.0",
];
/** The most panels the web client can show. */
export const MAX_WEB_PANELS = 2;

/** A stopped piece of yours counts as waiting (pulse and lit panel edge, two-panel mode) after this long. */
export const WAITING_CUE_MS = 400;

export interface CellFx {
  cell: number;
  player: number;
  at: number;
}

/** A short word on the board for one of your pieces: a turn the junction could not take, or a reversal. */
export interface NoteFx {
  cell: number;
  kind: "skipped" | "reversed";
  at: number;
}
/** How long a note stays on the board, in ms. */
export const NOTE_LIFETIME_MS = 1400;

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
  const rules = found && (found.panels ?? 1) <= MAX_WEB_PANELS ? found : MICRO_RULES_V0_1;
  setup.rules = `${rules.id}@${rules.version}`;
  let lastError: unknown;
  for (let k = 0; k < 8; k++) {
    const seed = k === 0 ? setup.seed : deriveSeed(setup.seed, 0xfa11 + k);
    try {
      const board = generateMatchBoard(rules, seed, { complexity: setup.complexity });
      const durationTicks = setup.timeLimit === null ? null : Math.round((setup.timeLimit * 1000) / rules.tickMs);
      return { setup: { ...setup, seed }, rules, state: createMatch(rules, board, { durationTicks }) };
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError;
}

let matchCounter = 0;
/** Unique per match in this browser: a random id where available, else time plus a counter. */
function newMatchId(): string {
  matchCounter++;
  const c = globalThis.crypto;
  if (c && typeof c.randomUUID === "function") return c.randomUUID();
  return `${Date.now().toString(36)}-${matchCounter}-${Math.random().toString(36).slice(2)}`;
}

/**
 * Runs the deterministic fixed-timestep simulation in the browser. Human input is queued and
 * applied at the next tick boundary, exactly like AI input, so neither side gets processing priority.
 */
export class GameController {
  rules: ArcadeRules = MICRO_RULES_V0_1;
  state!: ArcadeState;
  setup!: MatchSetup;
  /** A fresh id for every match started, restarts included (practice ratings key on it, decision 0033). */
  matchId = "";
  private ai!: { think(s: ArcadeState): Command[] };
  /** Per piece id: the tick its piece last came to a stop, or null while it moves (the waiting cue). */
  private stoppedAt: (number | null)[] = [];
  private recorder!: MatchRecorder;
  private pending: Command[] = [];
  private accumulator = 0;
  /** Countdown before the first tick, in ms. */
  countdownMs = 0;
  paused = false;
  claims: CellFx[] = [];
  bumps: CellFx[] = [];
  /** Practice (the handoff drill): Amber's pieces stay where they are. Cleared by every restart. */
  practice = false;
  /** Move commands the player has given this match, per piece slot (the handoff drill's evidence of steering). */
  moves: number[] = [0, 0];
  /** Turn skipped / Reversed notes for Blue's pieces (the player's side is always player 0). */
  notes: NoteFx[] = [];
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
    this.matchId = newMatchId();
    this.rules = next.rules;
    this.state = next.state;
    const aiSeed = (next.setup.seed ^ 0x5bd1e995) >>> 0;
    const profile = aiProfile(next.setup.difficulty);
    // Two panels: one opponent with one focus between them (decision 0024), like the sims.
    this.ai = (next.rules.panels ?? 1) > 1 ? new FieldAi(1, profile, aiSeed) : new ArcadeAi(1, profile, aiSeed);
    this.stoppedAt = next.state.pieces.map((pc) => (pc.heading === null ? 0 : null));
    this.recorder = new MatchRecorder(next.rules, next.state.board, next.state.durationTicks);
    this.pending = [];
    this.accumulator = 0;
    this.lagMs = 0;
    this.countdownMs = COUNTDOWN_MS;
    this.paused = false;
    this.claims = [];
    this.bumps = [];
    this.notes = [];
    this.practice = false;
    this.moves = [0, 0];
    this.lastReplay = null;
  }

  /** Queue a movement command for the next tick. Ignored while paused, counting down or finished. */
  input(cmd: Command): void {
    if (cmd.type === "resign") {
      this.resign();
      return;
    }
    if (this.state.result || this.paused || this.countdownMs > 0) return;
    if (cmd.type === "move") this.moves[cmd.piece ?? 0] = (this.moves[cmd.piece ?? 0] ?? 0) + 1;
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
      const inputs: [Command[], Command[]] = [this.pending, this.practice ? [] : this.ai.think(this.state)];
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
    for (const pc of this.state.pieces) {
      if (pc.heading !== null) this.stoppedAt[pc.id] = null;
      else this.stoppedAt[pc.id] ??= this.state.tick;
    }
  }

  /** How long a piece has stood still, in ms of match time (0 while it moves). */
  stoppedMs(pieceId: number): number {
    const at = this.stoppedAt[pieceId];
    return at === null || at === undefined ? 0 : (this.state.tick - at) * this.rules.tickMs;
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
      // Piece id = slot * 2 + owner, so Blue's pieces have even ids.
      if ((e.type === "skipped" || e.type === "reversed") && (e.piece & 1) === 0)
        this.notes.push({ cell: e.cell, kind: e.type, at: this.clock });
    }
    this.notes = this.notes.filter((f) => f.at >= this.clock - NOTE_LIFETIME_MS);
    const cutoff = this.clock - FX_LIFETIME_MS;
    this.claims = this.claims.filter((f) => f.at >= cutoff);
    this.bumps = this.bumps.filter((f) => f.at >= cutoff);
  }
}
