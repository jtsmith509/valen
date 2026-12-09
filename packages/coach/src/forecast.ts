import { type AiProfile, ArcadeAi, aiProfile } from "@valen/ai";
import {
  type ArcadeState,
  type Command,
  cloneState,
  type Direction,
  deriveSeed,
  directionBetween,
  distancesFrom,
  exits,
  NEUTRAL,
  opposite,
  type PlayerId,
  pieceOf,
  slidePath,
  stepMatch,
} from "@valen/engine";
import { isDecisionPoint, nextSite } from "./decision.js";
import { exposed } from "./reach.js";

export type Choice = Direction | "stop";

export interface OptionForecast {
  readonly choice: Choice;
  /** Neutral squares claimed. */
  readonly gained: number;
  /** Opponent squares retaken. */
  readonly retaken: number;
  /** Own squares the opponent took (or that were cut off). */
  readonly lost: number;
  /** Change in (own squares − opponent squares) over the horizon. */
  readonly margin: number;
  /** Own squares the opponent can reach first at the end of the horizon. */
  readonly exposedAfter: number;
  /** Average path steps between the two pieces over the horizon: low means marking the opponent's piece. */
  readonly meanGap: number;
}

export interface ForecastOptions {
  readonly horizonTicks: number;
  /** How the opponent is assumed to play. */
  readonly opponent: AiProfile;
  readonly seed: number;
  /** How `player` continues after the choice (default: the advanced profile). */
  readonly continuation?: AiProfile;
  /** The opponent's actual AI, when known (lessons): each play-out uses a clone, so forecasts match its play. */
  readonly opponentAi?: ArcadeAi;
}

const other = (p: PlayerId): PlayerId => (1 - p) as PlayerId;

/**
 * The choices open to `player` now: when stopped, each exit; when sliding, each onward exit of the junction ahead
 * (the turn to queue) and reversing. "stop" always: hold this square for the whole horizon (a wall).
 */
export function legalChoices(s: ArcadeState, player: PlayerId): Choice[] {
  if (s.result) return [];
  const me = pieceOf(s, player);
  if (me.heading === null) return [...exits(s.board, me.cell), "stop"];
  const path = slidePath(s.board, me.cell, me.heading);
  const site = path.at(-1) ?? me.cell;
  const prev = path.length >= 2 ? (path[path.length - 2] as number) : me.cell;
  const arriving = directionBetween(s.board, prev, site);
  const turns = exits(s.board, site).filter((d) => arriving === null || d !== opposite(arriving));
  const back = opposite(me.heading);
  return [...turns, ...(turns.includes(back) ? [] : [back]), "stop"];
}

/**
 * Plays each legal choice out on the real engine for `horizonTicks`: the choice is applied now, then `player` is
 * left alone until its next decision point and continued by the continuation AI from there (or, for "stop", holds
 * still throughout), while the opponent plays by `opponent`. Best margin first, then fewest exposed squares.
 */
export function forecastOptions(s: ArcadeState, player: PlayerId, o: ForecastOptions): OptionForecast[] {
  const out = legalChoices(s, player).map((choice) => playOut(s, player, choice, o));
  return out.sort((a, b) => b.margin - a.margin || a.exposedAfter - b.exposedAfter);
}

function playOut(s0: ArcadeState, player: PlayerId, choice: Choice, o: ForecastOptions): OptionForecast {
  const s = cloneState(s0);
  const mine = new ArcadeAi(player, o.continuation ?? aiProfile("advanced"), deriveSeed(o.seed, 1));
  const theirs = o.opponentAi?.clone() ?? new ArcadeAi(other(player), o.opponent, deriveSeed(o.seed, 2));
  return playChoiceOn(s, player, choice, o.horizonTicks, mine, theirs);
}

/**
 * Applies `choice` for `player` now and plays on for `ticks` (mutating `s`): `player` is left alone until its next
 * decision point and continued by `mine` from there (or, for "stop", holds still throughout); the opponent plays
 * by `theirs`. Returns what happened, counted from the engine's events.
 */
export function playChoiceOn(
  s: ArcadeState,
  player: PlayerId,
  choice: Choice,
  ticks: number,
  mine: ArcadeAi,
  theirs: ArcadeAi,
): OptionForecast & { readonly lostCells: readonly number[]; readonly retakenCells: readonly number[] } {
  const opp = other(player);
  const startMargin = s.counts[player] - s.counts[opp];
  let gained = 0;
  const retakenCells: number[] = [];
  const lostCells: number[] = [];
  let handedOver = false;
  let site = nextSite(s, player);
  const end = s.tick + ticks;
  let first: Command[] = choice === "stop" ? [{ type: "stop" }] : [{ type: "move", dir: choice }];
  let gapTotal = 0;
  let gapSamples = 0;
  while (!s.result && s.tick < end) {
    if ((end - s.tick) % 10 === 0) {
      gapTotal += distancesFrom(s.board, pieceOf(s, player).cell)[pieceOf(s, opp).cell] as number;
      gapSamples++;
    }
    if (!handedOver && choice !== "stop" && first.length === 0 && isDecisionPoint(s, site, player)) handedOver = true;
    site = nextSite(s, player);
    const own = handedOver ? mine.think(s) : first;
    first = [];
    const inputs: [Command[], Command[]] = player === 0 ? [own, theirs.think(s)] : [theirs.think(s), own];
    stepMatch(s, inputs);
    for (const e of s.events) {
      if (e.type === "claim" && e.player === player) {
        if (e.previous === NEUTRAL) gained++;
        else if (e.previous === opp) retakenCells.push(e.cell);
      } else if (e.type === "claim" && e.player === opp && e.previous === player) lostCells.push(e.cell);
      else if (e.type === "cut" && e.player === player) lostCells.push(e.cell);
    }
  }
  return {
    choice,
    gained,
    retaken: retakenCells.length,
    retakenCells,
    lost: lostCells.length,
    lostCells,
    margin: s.counts[player] - s.counts[opp] - startMargin,
    exposedAfter: exposed(s, player).length,
    meanGap: gapSamples ? Math.round((10 * gapTotal) / gapSamples) / 10 : 0,
  };
}
