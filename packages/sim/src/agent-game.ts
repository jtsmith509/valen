import { ArcadeAi, aiProfile, resolveAiProfileId } from "@valen/ai";
import {
  type ArcadeState,
  type BoardComplexity,
  type Command,
  createMatch,
  Dir,
  type Direction,
  deriveSeed,
  exits,
  generateBoard,
  getRuleset,
  isUint32,
  isValidDuration,
  MatchRecorder,
  NEUTRAL,
  PLATEAU_NAMES,
  pieceOf,
  plateau,
  type Replay,
  remainingTicks,
  slidePath,
  stepMatch,
} from "@valen/engine";

/**
 * A turn-by-turn way for an outside agent (a person at a terminal, Codex, another model) to play one match against
 * the built-in AI. The game pauses at each of the agent's decision points, so the agent has unlimited thinking time:
 * this measures judgement under a ruleset, not reflexes. The game file stores only the setup and the agent's
 * actions with their ticks; everything else is re-simulated deterministically.
 */

export const AGENT_GAME_FORMAT = 1;

export type AgentAction =
  | { readonly tick: number; readonly kind: "move"; readonly dir: Direction }
  | { readonly tick: number; readonly kind: "stop" }
  | { readonly tick: number; readonly kind: "resign" }
  | { readonly tick: number; readonly kind: "wait"; readonly ticks: number };

/** An action as the agent gives it; the tick is filled in from the current decision point. */
export type AgentActionInput =
  | { readonly kind: "move"; readonly dir: Direction }
  | { readonly kind: "stop" }
  | { readonly kind: "resign" }
  | { readonly kind: "wait"; readonly ticks: number };

export interface AgentGame {
  readonly format: typeof AGENT_GAME_FORMAT;
  readonly rules: string;
  readonly seed: number;
  readonly complexity: BoardComplexity;
  readonly opponent: string;
  readonly durationTicks: number | null;
  /**
   * Live mode: the game clock runs while the agent thinks, `slowdown` times slower than real time, from
   * `startedAtMs` (wall clock). Actions land at the tick the clock shows when they are given. Omitted: the game
   * pauses at every decision point instead.
   */
  readonly live?: { readonly slowdown: number; readonly startedAtMs: number };
  /** The agent always plays Cyan (player 0); the built-in AI plays Amber. */
  readonly actions: readonly AgentAction[];
}

export function newAgentGame(opts: {
  rules?: string;
  seed?: number;
  complexity?: BoardComplexity;
  opponent?: string;
  durationTicks?: number | null;
  /** Live mode: how many times slower than real time the clock runs, and the wall-clock start. */
  live?: { slowdown: number; startedAtMs: number };
}): AgentGame {
  const rules = getRuleset(opts.rules ?? "micro@0.1.0");
  if (!rules) throw new Error(`unknown ruleset ${opts.rules}`);
  return {
    format: AGENT_GAME_FORMAT,
    rules: `${rules.id}@${rules.version}`,
    seed: opts.seed ?? 1,
    complexity: opts.complexity ?? "advanced",
    opponent: resolveAiProfileId(opts.opponent ?? "novice"),
    durationTicks: opts.durationTicks === undefined ? rules.durationTicks : opts.durationTicks,
    ...(opts.live ? { live: opts.live } : {}),
    actions: [],
  };
}

/** Live mode: the game tick the clock shows at wall-clock time `nowMs`. */
export function liveTick(g: AgentGame, nowMs: number): number {
  if (!g.live) throw new Error("not a live game");
  const rules = getRuleset(g.rules);
  const tickMs = rules?.tickMs ?? 20;
  return Math.max(0, Math.floor((nowMs - g.live.startedAtMs) / (tickMs * g.live.slowdown)));
}

/**
 * Where the agent's piece will next have to decide: the junction or stop ahead while sliding (-1 when stopped).
 * A change in it while sliding is a fresh input moment: the agent can give the turn for that junction in advance.
 */
function nextSite(s: ArcadeState): number {
  const me = pieceOf(s, 0);
  if (me.heading === null) return -1;
  return slidePath(s.board, me.cell, me.heading).at(-1) ?? me.cell;
}

/**
 * Whether the agent should be asked for a decision now, given where its piece was heading on the tick before:
 * - it is stopped (no grace hold), or a grace hold has just begun (a turn given now is taken when it ends);
 * - it is sliding toward a junction or stop it was not heading for a tick ago: just after starting from a stop,
 *   passing a junction, or taking a turn. This is the earliest tick a turn for that junction can be given.
 */
export function isDecisionPoint(s: ArcadeState, previousSite?: number): boolean {
  if (s.result) return true;
  const me = pieceOf(s, 0);
  if (me.heading === null) return me.grace === 0 || me.grace === (s.rules.junctionGraceTicks ?? 0);
  return previousSite !== undefined && nextSite(s) !== previousSite;
}

const toCommand = (a: AgentAction): Command | null =>
  a.kind === "move"
    ? { type: "move", dir: a.dir }
    : a.kind === "stop"
      ? { type: "stop" }
      : a.kind === "resign"
        ? { type: "resign" }
        : null;

/**
 * Re-simulates the game: every recorded action at its tick, the AI thinking every tick, then on to the agent's next
 * decision point (at least one tick, or the action's wait, after the last action).
 */
export function replayAgentGame(g: AgentGame, untilTick?: number, recorder?: MatchRecorder): ArcadeState {
  const rules = getRuleset(g.rules);
  if (!rules) throw new Error(`unknown ruleset ${g.rules}`);
  const s = createMatch(rules, generateBoard(g.seed, { complexity: g.complexity }), { durationTicks: g.durationTicks });
  const ai = new ArcadeAi(1, aiProfile(g.opponent), deriveSeed(g.seed, 0xa6e7));
  const byTick = new Map<number, AgentAction[]>();
  for (const a of g.actions) byTick.set(a.tick, [...(byTick.get(a.tick) ?? []), a]);
  const last = g.actions[g.actions.length - 1];
  const resumeAt = last ? last.tick + (last.kind === "wait" ? Math.max(1, last.ticks) : 1) : 0;
  const hardStop = untilTick ?? resumeAt + 60_000;
  let previousSite: number | undefined;
  while (!s.result && s.tick < hardStop) {
    if (untilTick === undefined && s.tick >= resumeAt && isDecisionPoint(s, previousSite)) break;
    const mine = (byTick.get(s.tick) ?? []).map(toCommand).filter((c): c is Command => c !== null);
    previousSite = nextSite(s);
    const inputs: [Command[], Command[]] = [mine, ai.think(s)];
    recorder?.record(s.tick, inputs);
    stepMatch(s, inputs);
  }
  return s;
}

/**
 * The game as an engine replay: exact board topology and both players' commands with their ticks, so a finished
 * playtest can be verified (`verifyReplay`) even after the built-in AI changes.
 */
export function agentReplay(g: AgentGame, untilTick?: number): Replay {
  const rules = getRuleset(g.rules);
  if (!rules) throw new Error(`unknown ruleset ${g.rules}`);
  const board = generateBoard(g.seed, { complexity: g.complexity });
  const recorder = new MatchRecorder(rules, board, g.durationTicks);
  const s = replayAgentGame(g, untilTick, recorder);
  return recorder.finish(s);
}

const COMPLEXITIES: ReadonlySet<unknown> = new Set(["beginner", "advanced", "expert"]);
const DIRECTION_VALUES: ReadonlySet<unknown> = new Set([Dir.N, Dir.E, Dir.S, Dir.W]);

/** Validates a parsed game file and returns it as an AgentGame. Throws with the first problem found. */
export function parseAgentGame(data: unknown): AgentGame {
  const g = data as Partial<AgentGame> & Record<string, unknown>;
  const fail = (what: string): never => {
    throw new Error(`invalid agent game file: ${what}`);
  };
  if (typeof g !== "object" || g === null) fail("not an object");
  if (g.format !== AGENT_GAME_FORMAT) fail(`format ${String(g.format)} (this build reads format ${AGENT_GAME_FORMAT})`);
  if (typeof g.rules !== "string" || !getRuleset(g.rules)) fail(`unknown ruleset ${String(g.rules)}`);
  if (!isUint32(g.seed as number)) fail("seed is not a uint32");
  if (!COMPLEXITIES.has(g.complexity)) fail(`unknown board complexity ${String(g.complexity)}`);
  if (typeof g.opponent !== "string" || resolveAiProfileId(g.opponent) !== g.opponent)
    fail(`unknown opponent ${String(g.opponent)}`);
  if (g.durationTicks === undefined || !isValidDuration(g.durationTicks))
    fail("durationTicks is not a positive integer or null");
  if (g.live !== undefined) {
    const l = g.live as { slowdown?: unknown; startedAtMs?: unknown };
    if (typeof l.slowdown !== "number" || !(l.slowdown >= 1) || typeof l.startedAtMs !== "number")
      fail("live needs slowdown >= 1 and startedAtMs");
  }
  if (!Array.isArray(g.actions)) fail("actions is not a list");
  let last = 0;
  for (const a of g.actions as AgentAction[]) {
    if (!Number.isInteger(a?.tick) || a.tick < last) fail("actions must have non-decreasing integer ticks");
    last = a.tick;
    const ok =
      (a.kind === "move" && DIRECTION_VALUES.has(a.dir)) ||
      a.kind === "stop" ||
      a.kind === "resign" ||
      (a.kind === "wait" && Number.isInteger(a.ticks) && a.ticks >= 1);
    if (!ok) fail(`malformed action at tick ${a.tick}`);
  }
  return g as AgentGame;
}

/** Records the agent's action at the current decision point and returns the updated game. */
export function act(g: AgentGame, action: AgentActionInput, nowMs?: number): AgentGame {
  if (g.live) {
    // Live: the action lands when the clock says, never before an earlier action.
    const lastTick = g.actions[g.actions.length - 1]?.tick ?? 0;
    const tick = Math.max(lastTick, liveTick(g, nowMs ?? Date.now()));
    if (replayAgentGame(g, tick).result) throw new Error("the match is over");
    if (action.kind === "wait") return g; // time passes by itself in a live game
    return { ...g, actions: [...g.actions, { ...action, tick } as AgentAction] };
  }
  const s = replayAgentGame(g);
  if (s.result) throw new Error("the match is over");
  return { ...g, actions: [...g.actions, { ...action, tick: s.tick } as AgentAction] };
}

/** The position to show now: the next decision point, or in a live game the tick the clock shows. */
export function currentState(g: AgentGame, nowMs?: number): ArcadeState {
  if (!g.live) return replayAgentGame(g);
  const lastTick = g.actions[g.actions.length - 1]?.tick ?? 0;
  return replayAgentGame(g, Math.max(lastTick, liveTick(g, nowMs ?? Date.now())));
}

const DIR_NAMES: Record<number, string> = { [Dir.N]: "north", [Dir.E]: "east", [Dir.S]: "south", [Dir.W]: "west" };
export const DIR_BY_LETTER: Record<string, Direction> = { n: Dir.N, e: Dir.E, s: Dir.S, w: Dir.W };

const at = (s: ArcadeState, c: number) => `(${c % s.board.width},${Math.floor(c / s.board.width)})`;

/** What each territory rule means, in plain words for the agent. */
function ruleText(g: AgentGame, s: ArcadeState): string[] {
  const t = s.rules.territory;
  const lines = [
    "Rules: pieces slide along paths and claim every square they enter. They stop at junctions unless you gave a",
    "turn in advance. Hold the dominance threshold of squares for 3 s to win outright; otherwise most squares at",
    "time wins. A move command while sliding is the turn to take at the next junction; the opposite of your",
    "heading reverses at once.",
  ];
  if (s.rules.traversalTicks !== 6 || s.rules.plateauTraversalTicks)
    lines.push(`Speed: ${s.rules.traversalTicks * s.rules.tickMs} ms per square at the start.`);
  if (t?.kind === "supply")
    lines.push(
      `Supply lines: your squares count only while a path of your own squares links them to your home ${at(s, s.board.starts[0])}` +
        (t.anchor === "home+piece" ? " or to your piece" : "") +
        `. Cut-off squares turn neutral${t.delayTicks ? ` after ${(t.delayTicks * s.rules.tickMs) / 1000} s unless relinked` : " at once"}. Home squares cannot be taken.`,
    );
  if (t?.kind === "trail")
    lines.push(
      "Open trails: squares you claim away from your banked squares are provisional (+) until your piece returns to a " +
        `banked square of yours. If the opponent's piece enters your provisional trail, you lose all of it (${
          t.lost === "neutral"
            ? "to neutral"
            : t.lost === "cutter"
              ? "to the opponent"
              : "back to their previous owners"
        }). The same applies to the opponent's trail (~).`,
    );
  if (t?.kind === "enclosure")
    lines.push(
      `Enclosure: a group of at most ${t.maxCells} connected ${t.takesEnemy ? "" : "neutral "}squares that you wall off with ` +
        "your own squares (opponent's piece not inside) becomes yours at once. The same applies to the opponent.",
    );
  lines.push(`Rules key: ${g.rules}. Opponent AI: ${g.opponent}.`);
  return lines;
}

/** A text view of the position for the agent. */
export function describe(g: AgentGame, s: ArcadeState): string {
  const { width: w, height: h } = s.board;
  const me = pieceOf(s, 0);
  const opp = pieceOf(s, 1);
  const out: string[] = [];
  const left = remainingTicks(s);
  out.push(
    `Tick ${s.tick} (${((s.tick * s.rules.tickMs) / 1000).toFixed(1)} s)` +
      (left === null ? ", no time limit" : `, ${((left * s.rules.tickMs) / 1000).toFixed(1)} s left`) +
      `, plateau ${PLATEAU_NAMES[plateau(s)]}.`,
  );
  out.push(
    `Squares: you (Cyan) ${s.counts[0]}, opponent (Amber) ${s.counts[1]}, neutral ${s.owner.length - s.counts[0] - s.counts[1]}; ` +
      `dominance needs ${s.rules.dominanceCells}.`,
  );
  if (s.result) {
    const r = s.result;
    out.push(`MATCH OVER: ${r.winner === null ? "draw" : r.winner === 0 ? "you win" : "you lose"} by ${r.reason}.`);
  }
  const ahead = (p: typeof me) => {
    if (p.heading === null) return "stopped";
    const path = slidePath(s.board, p.cell, p.heading);
    const end = path[path.length - 1];
    return (
      `moving ${DIR_NAMES[p.heading]}${end === undefined ? "" : `, next stop or junction ${at(s, end)}`}` +
      (p.buffered ? `, turn ${DIR_NAMES[p.buffered]} queued` : "")
    );
  };
  out.push(
    `Your piece @ at ${at(s, me.cell)}, ${ahead(me)}. Exits here: ${exits(s.board, me.cell)
      .map((d) => DIR_NAMES[d])
      .join(", ")}.`,
  );
  out.push(`Opponent piece % at ${at(s, opp.cell)}, ${ahead(opp)}.`);
  out.push("");
  out.push("Board: c = yours, a = opponent's, . = neutral, + = your provisional trail, ~ = opponent's trail,");
  out.push("! = cut off (will be lost), @ = your piece, % = opponent's piece. - and | are paths. (x,y) from top left.");
  out.push(`    ${Array.from({ length: w }, (_, x) => String(x)).join("   ")}`);
  for (let y = 0; y < h; y++) {
    let row = `${y}   `;
    let below = "    ";
    for (let x = 0; x < w; x++) {
      const c = y * w + x;
      const o = s.owner[c] as number;
      let ch = o === NEUTRAL ? "." : o === 0 ? "c" : "a";
      if (s.provisional[c] === 0) ch = "+";
      if (s.provisional[c] === 1) ch = "~";
      if ((s.cutAt[c] ?? -1) >= 0) ch = "!";
      if (c === me.cell) ch = "@";
      if (c === opp.cell) ch = "%";
      row += ch;
      if (x < w - 1) row += exits(s.board, c).includes(Dir.E) ? "---" : "   ";
      below += exits(s.board, c).includes(Dir.S) ? "|   " : "    ";
    }
    out.push(row);
    if (y < h - 1) out.push(below.trimEnd());
  }
  out.push("");
  out.push(...ruleText(g, s));
  if (g.live && !s.result)
    out.push(
      "",
      `LIVE: the game clock keeps running while you think, ${g.live.slowdown}x slower than real time ` +
        `(${g.live.slowdown} s of yours = 1 s of game). Your command lands when you send it, not at this tick.`,
    );
  if (!s.result)
    out.push(
      "",
      "Your move: n, e, s or w (a turn for the next junction while sliding; a start or reversal when stopped or",
      "reversing), stop, wait [ticks] (let time pass; 50 ticks = 1 s), or resign.",
    );
  return out.join("\n");
}
