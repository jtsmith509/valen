import { type ArcadeState, type Command, createMatch, type PlayerId, stateHash, stepMatch } from "./arcade.js";
import type { Board } from "./board.js";
import { type ArcadeRules, RULESETS } from "./rules.js";

export interface InputRecord {
  readonly tick: number;
  readonly player: PlayerId;
  readonly command: Command;
}

/**
 * A deterministic replay (spec 33): ruleset version, exact board topology (not only the seed),
 * every input with its tick, and the authoritative outcome for verification.
 */
export interface Replay {
  readonly format: 1;
  readonly rulesKey: string;
  readonly board: Board;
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
  ) {}

  record(tick: number, inputs: readonly [readonly Command[], readonly Command[]]): void {
    for (const p of [0, 1] as const) for (const command of inputs[p]) this.inputs.push({ tick, player: p, command });
  }

  finish(final: ArcadeState): Replay {
    return {
      format: 1,
      rulesKey: `${this.rules.id}@${this.rules.version}`,
      board: this.board,
      inputs: [...this.inputs],
      finalTick: final.tick,
      finalHash: stateHash(final),
    };
  }
}

/** Re-simulate a replay from scratch, optionally stopping early at `untilTick`. */
export function runReplay(replay: Replay, untilTick = replay.finalTick): ArcadeState {
  const rules = RULESETS[replay.rulesKey];
  if (!rules) throw new Error(`unknown ruleset ${replay.rulesKey}; old replays need their original rules`);
  const state = createMatch(rules, replay.board);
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
