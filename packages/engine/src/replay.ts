import {
  type ArcadeState,
  type Command,
  createMatch,
  isValidDuration,
  type PlayerId,
  stateHash,
  stepMatch,
} from "./arcade.js";
import type { Board } from "./board.js";
import { isUint32 } from "./generator.js";
import { type ArcadeRules, getRuleset, rulesKey, WITHDRAWN_RULESETS } from "./rules.js";

export interface InputRecord {
  readonly tick: number;
  readonly player: PlayerId;
  readonly command: Command;
}

/**
 * Replay format. Bump it whenever engine behaviour or the state digest changes in a way that would make an
 * older recording re-simulate differently under the same ruleset key (decision 0009).
 * Format 1 (before 2026-12-08): resignation applied without consuming a tick, and a narrower state hash.
 * Format 2: resignation is a terminal phase that consumes a tick; `finalHash` is `STATE_DIGEST`.
 */
export const REPLAY_FORMAT = 2;
/** Identifies how `finalHash` is computed: tick plus FNV-1a 64 over `canonicalState` v2. */
export const STATE_DIGEST = "fnv1a64-canonical-v2";

/**
 * A deterministic replay (spec 33): ruleset version, exact board topology (not only the seed),
 * every input with its tick, and the authoritative outcome for verification.
 */
export interface Replay {
  readonly format: typeof REPLAY_FORMAT;
  readonly digest: typeof STATE_DIGEST;
  readonly rulesKey: string;
  readonly board: Board;
  /**
   * The match time limit in ticks, or null for untimed. Absent in recordings made before per-match time limits
   * (they used the ruleset's default, which is what absence means).
   */
  readonly durationTicks?: number | null;
  readonly inputs: readonly InputRecord[];
  readonly finalTick: number;
  readonly finalHash: string;
}

/** Records inputs as a match is played so it can be replayed exactly. */
export class MatchRecorder {
  readonly inputs: InputRecord[] = [];
  constructor(
    readonly rules: ArcadeRules,
    readonly board: Board,
    readonly durationTicks: number | null = rules.durationTicks,
  ) {}

  record(tick: number, inputs: readonly [readonly Command[], readonly Command[]]): void {
    for (const p of [0, 1] as const) for (const command of inputs[p]) this.inputs.push({ tick, player: p, command });
  }

  finish(final: ArcadeState): Replay {
    return {
      format: REPLAY_FORMAT,
      digest: STATE_DIGEST,
      rulesKey: rulesKey(this.rules),
      board: this.board,
      durationTicks: this.durationTicks,
      inputs: [...this.inputs],
      finalTick: final.tick,
      finalHash: stateHash(final),
    };
  }
}

/** Re-simulate a replay from scratch, optionally stopping early at `untilTick`. */
export function runReplay(replay: Replay, untilTick = replay.finalTick): ArcadeState {
  const r = replay as { format?: unknown; digest?: unknown };
  if (r.format !== REPLAY_FORMAT || r.digest !== STATE_DIGEST)
    throw new Error(
      `unsupported replay format ${String(r.format)} (digest ${String(r.digest)}); this engine replays format ` +
        `${REPLAY_FORMAT} (${STATE_DIGEST}) only`,
    );
  const withdrawn = Object.hasOwn(WITHDRAWN_RULESETS, replay.rulesKey) ? WITHDRAWN_RULESETS[replay.rulesKey] : null;
  if (withdrawn) throw new Error(`ruleset ${replay.rulesKey} ${withdrawn}`);
  const rules = getRuleset(replay.rulesKey);
  if (!rules) throw new Error(`unknown ruleset ${replay.rulesKey}; old replays need their original rules`);
  if (!isUint32(replay.board.seed)) throw new Error(`replay board seed ${replay.board.seed} is not a uint32`);
  if (replay.durationTicks !== undefined && !isValidDuration(replay.durationTicks))
    throw new Error(`replay time limit ${String(replay.durationTicks)} is not a positive integer or null`);
  for (const rec of replay.inputs)
    if (!Number.isInteger(rec.tick) || rec.tick < 0 || (rec.player !== 0 && rec.player !== 1))
      throw new Error("replay contains a malformed input record");
  for (let i = 1; i < replay.inputs.length; i++)
    if ((replay.inputs[i] as InputRecord).tick < (replay.inputs[i - 1] as InputRecord).tick)
      throw new Error("replay inputs are not in tick order");
  const state = createMatch(rules, replay.board, { durationTicks: replay.durationTicks });
  let idx = 0;
  while (state.tick < untilTick && !state.result) {
    const tickInputs: [Command[], Command[]] = [[], []];
    while (idx < replay.inputs.length && (replay.inputs[idx] as InputRecord).tick === state.tick) {
      const rec = replay.inputs[idx] as InputRecord;
      tickInputs[rec.player].push(rec.command);
      idx++;
    }
    stepMatch(state, tickInputs);
  }
  return state;
}

export function verifyReplay(replay: Replay): boolean {
  return stateHash(runReplay(replay)) === replay.finalHash;
}
