/**
 * A player's record in one rating pool, and applying rated games to it. Pure: the caller supplies game ids and
 * timestamps and stores the record wherever it likes.
 */
import { kFactor, RATING_SYSTEMS, type RatingSystem, ratingDelta, type Score, VALEN_ELO_V1 } from "./elo.js";
import { newAwards, type TitleAward } from "./titles.js";

export interface RatingEntry {
  /** The game's id: a game is applied at most once. */
  readonly id: string;
  readonly opponent: string;
  readonly opponentRating: number;
  readonly score: Score;
  readonly before: number;
  readonly after: number;
  readonly k: number;
  /** How the game ended, e.g. "time", "dominance", "resignation", "abandoned". */
  readonly reason?: string;
  /** When it was played (ISO 8601), if the caller knows. */
  readonly at?: string;
}

export interface RatingRecord {
  /** Pool name, e.g. "arcade-practice". Pools never mix (spec §23). */
  readonly pool: string;
  /** Rating system id; a record is only ever updated by the system it started with. */
  readonly system: string;
  readonly rating: number;
  readonly peak: number;
  readonly games: number;
  readonly wins: number;
  readonly draws: number;
  readonly losses: number;
  /** Newest last, capped at HISTORY_LIMIT. */
  readonly history: readonly RatingEntry[];
  /** Ids of every applied game still remembered (capped at ID_MEMORY), to refuse duplicates. */
  readonly appliedIds: readonly string[];
  readonly titles: readonly TitleAward[];
}

export const HISTORY_LIMIT = 200;
export const ID_MEMORY = 1000;

export function newRecord(pool: string, system: RatingSystem = VALEN_ELO_V1): RatingRecord {
  return {
    pool,
    system: system.id,
    rating: system.start,
    peak: system.start,
    games: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    history: [],
    appliedIds: [],
    titles: [],
  };
}

export function systemOf(record: RatingRecord): RatingSystem {
  const sys = RATING_SYSTEMS[record.system];
  if (!sys) throw new Error(`unknown rating system ${record.system}`);
  return sys;
}

/** Still in the provisional period. */
export function isProvisional(record: RatingRecord): boolean {
  return record.games < systemOf(record).provisionalGames;
}

export interface RatedGame {
  readonly id: string;
  readonly opponent: string;
  readonly opponentRating: number;
  readonly score: Score;
  readonly reason?: string;
  readonly at?: string;
}

export interface Applied {
  readonly record: RatingRecord;
  /** Null when the game was a duplicate and nothing changed. */
  readonly entry: RatingEntry | null;
  /** Titles or degrees this game earned. */
  readonly awards: readonly TitleAward[];
}

/** Apply one rated game. A game id seen before changes nothing (spec: prevent duplicate rating updates). */
export function applyGame(record: RatingRecord, game: RatedGame): Applied {
  if (record.appliedIds.includes(game.id)) return { record, entry: null, awards: [] };
  const system = systemOf(record);
  const k = kFactor(record.games, record.peak, system);
  const after = record.rating + ratingDelta(record.rating, game.opponentRating, game.score, k, system);
  const entry: RatingEntry = {
    id: game.id,
    opponent: game.opponent,
    opponentRating: game.opponentRating,
    score: game.score,
    before: record.rating,
    after,
    k,
    ...(game.reason !== undefined && { reason: game.reason }),
    ...(game.at !== undefined && { at: game.at }),
  };
  const games = record.games + 1;
  const established = games >= system.provisionalGames;
  const awards = newAwards({ rating: after, games, established }, record.titles);
  const next: RatingRecord = {
    ...record,
    rating: after,
    peak: Math.max(record.peak, after),
    games,
    wins: record.wins + (game.score === 1 ? 1 : 0),
    draws: record.draws + (game.score === 0.5 ? 1 : 0),
    losses: record.losses + (game.score === 0 ? 1 : 0),
    history: [...record.history, entry].slice(-HISTORY_LIMIT),
    appliedIds: [...record.appliedIds, game.id].slice(-ID_MEMORY),
    titles: [...record.titles, ...awards],
  };
  return { record: next, entry, awards };
}

/**
 * Check a stored record (e.g. parsed from browser storage) has the right shape. Returns null if it does not, so the
 * caller can start afresh rather than crash on a corrupted save.
 */
export function parseRecord(value: unknown, pool: string): RatingRecord | null {
  if (typeof value !== "object" || value === null) return null;
  const r = value as Partial<RatingRecord>;
  const finite = (n: unknown) => typeof n === "number" && Number.isFinite(n);
  if (r.pool !== pool || typeof r.system !== "string" || !RATING_SYSTEMS[r.system]) return null;
  if (![r.rating, r.peak, r.games, r.wins, r.draws, r.losses].every(finite)) return null;
  if (!Array.isArray(r.history) || !Array.isArray(r.appliedIds) || !Array.isArray(r.titles)) return null;
  return r as RatingRecord;
}
