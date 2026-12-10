/**
 * Practice ratings in the browser (decision 0033): one-panel matches on the default rules against an AI level are
 * rated in the "arcade-practice" pool and saved in this browser only. The AI levels have fixed ratings.
 *
 * Leaving a rated match once play has started (a new match, a reload, closing the tab) counts as a loss, so the
 * rating cannot be protected by restarting a losing game. The match is written down as pending, under the tab
 * playing it, when play starts. It is settled as a loss when that tab moves on to another match (a reload keeps the
 * tab id), or when another tab finds it has had no heartbeat for STALE_MS (the tab was closed). Two tabs never
 * forfeit each other's live matches.
 */
import {
  AI_LEVEL_RATINGS,
  type Applied,
  applyGame,
  newRecord,
  PRACTICE_POOL,
  parseRecord,
  type RatingRecord,
  type Score,
} from "@valen/rating";

/** The part of browser storage this uses (so tests can pass a plain object). */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const RECORD_KEY = `valen.rating.${PRACTICE_POOL}`;
export const PENDING_KEY = `valen.rating.${PRACTICE_POOL}.pending`;

/** What the ratings need to know about the match on screen. */
export interface MatchView {
  /** Unique per match started (a restart of the same board is a new match). */
  readonly id: string;
  /** AI level id. */
  readonly opponent: string;
  /** Ruleset key. Only the default rules are rated. */
  readonly rules: string;
  /** Play has begun (the countdown is over and at least one tick has run). */
  readonly started: boolean;
  /** Blue's result once the match is over: 1 win, 0.5 draw, 0 loss. */
  readonly score: Score | null;
  readonly reason?: string;
}

interface Pending {
  readonly id: string;
  readonly opponent: string;
  readonly opponentRating: number;
  readonly at: string;
  /** Last sign of life from the tab playing it (ms since the epoch). */
  readonly beat: number;
}

/** Pending matches by the tab playing them, so one tab never forfeits another tab's live match (Codex review). */
type PendingByTab = Record<string, Pending>;

/** How often a tab with a pending match says it is still there, and when another tab may count it as left. */
export const HEARTBEAT_MS = 20_000;
export const STALE_MS = 180_000;

/** Why a match is not rated, or null when it is. */
export function unratedReason(match: Pick<MatchView, "opponent" | "rules">, ratedRules: string): string | null {
  if (match.rules !== ratedRules) return "Unrated: only the default rules are rated";
  if (AI_LEVEL_RATINGS[match.opponent] === undefined) return "Unrated: this opponent has no rating";
  return null;
}

export class PracticeRatings {
  private cached: RatingRecord;
  /** The last rated result, by match id, for the result screen. */
  private outcomes = new Map<string, Applied>();
  /** Matches a reset happened during or after: never rated (Codex review). */
  private ignored = new Set<string>();
  /** The match last passed to observe. */
  private lastSeen: string | null = null;
  /** Forfeits settled since the page loaded that the player has not been told about. */
  forfeit: Applied | null = null;

  constructor(
    private store: KeyValueStore,
    private readonly ratedRules: string,
    private readonly now: () => Date = () => new Date(),
    /** This tab. Keep it across reloads of the same tab (sessionStorage) so a reload forfeits at once. */
    private readonly tab: string = Math.random().toString(36).slice(2),
  ) {
    this.cached = this.load();
  }

  get record(): RatingRecord {
    return this.cached;
  }

  /** The rating change this match produced, once it has been rated. */
  outcome(matchId: string): Applied | null {
    return this.outcomes.get(matchId) ?? null;
  }

  /**
   * Call with the match on screen, as often as you like (every frame is fine). Settles an abandoned earlier match as
   * a loss, marks this one pending once play starts, and rates it once when it ends.
   */
  observe(match: MatchView): void {
    this.lastSeen = match.id;
    const all = this.readPending();
    const nowMs = this.now().getTime();
    let changed = false;
    for (const [tab, p] of Object.entries(all)) {
      // This tab moved on from its match, or another tab has been silent too long (closed): a left match.
      const left = tab === this.tab ? p.id !== match.id : nowMs - p.beat > STALE_MS;
      if (left) {
        delete all[tab];
        changed = true;
        if (!this.ignored.has(p.id)) this.forfeit = this.apply({ ...p, score: 0, reason: "abandoned" });
      }
    }
    const mine = all[this.tab];
    if (unratedReason(match, this.ratedRules) !== null || this.outcomes.has(match.id) || this.ignored.has(match.id)) {
      if (changed) this.writePending(all);
      return;
    }
    const opponentRating = AI_LEVEL_RATINGS[match.opponent]!;
    if (match.score !== null) {
      this.outcomes.set(
        match.id,
        this.apply({
          id: match.id,
          opponent: match.opponent,
          opponentRating,
          score: match.score,
          at: mine?.id === match.id ? mine.at : this.now().toISOString(),
          ...(match.reason !== undefined && { reason: match.reason }),
        }),
      );
      delete all[this.tab];
      this.writePending(all);
      return;
    }
    if (match.started && (mine?.id !== match.id || nowMs - mine.beat >= HEARTBEAT_MS)) {
      all[this.tab] = {
        id: match.id,
        opponent: match.opponent,
        opponentRating,
        at: mine?.id === match.id ? mine.at : this.now().toISOString(),
        beat: nowMs,
      };
      changed = true;
    }
    if (changed) this.writePending(all);
  }

  /** Keep this tab's pending match alive while the page is hidden (timers still run when frames do not). */
  heartbeat(): void {
    const all = this.readPending();
    const mine = all[this.tab];
    if (!mine) return;
    all[this.tab] = { ...mine, beat: this.now().getTime() };
    this.writePending(all);
  }

  /**
   * Start the practice record afresh. The match on screen (finished or not) and any pending match are left out of the
   * new record, so a result from before the reset is never counted after it.
   */
  reset(): void {
    this.cached = newRecord(PRACTICE_POOL);
    if (this.lastSeen !== null) this.ignored.add(this.lastSeen);
    for (const id of this.outcomes.keys()) this.ignored.add(id);
    this.outcomes.clear();
    this.forfeit = null;
    const all = this.readPending();
    delete all[this.tab];
    this.writePending(all);
    this.save();
  }

  private apply(game: Omit<Pending, "beat"> & { score: Score; reason?: string }): Applied {
    // Re-read first, so another tab's games are not overwritten.
    this.cached = this.load();
    const applied = applyGame(this.cached, {
      id: game.id,
      opponent: game.opponent,
      opponentRating: game.opponentRating,
      score: game.score,
      at: game.at,
      ...(game.reason !== undefined && { reason: game.reason }),
    });
    this.cached = applied.record;
    this.save();
    return applied;
  }

  private load(): RatingRecord {
    try {
      const raw = this.store.getItem(RECORD_KEY);
      return (raw && parseRecord(JSON.parse(raw), PRACTICE_POOL)) || newRecord(PRACTICE_POOL);
    } catch {
      return newRecord(PRACTICE_POOL);
    }
  }

  private save(): void {
    this.write(RECORD_KEY, JSON.stringify(this.cached));
  }

  private readPending(): PendingByTab {
    const out: PendingByTab = {};
    try {
      const raw = this.store.getItem(PENDING_KEY);
      const v = raw ? (JSON.parse(raw) as unknown) : null;
      if (typeof v !== "object" || v === null || Array.isArray(v)) return out;
      for (const [tab, p] of Object.entries(v as Record<string, Partial<Pending>>)) {
        if (
          typeof p?.id === "string" &&
          typeof p.opponent === "string" &&
          typeof p.opponentRating === "number" &&
          typeof p.at === "string" &&
          typeof p.beat === "number"
        )
          out[tab] = p as Pending;
      }
    } catch {
      // unreadable: treat as none
    }
    return out;
  }

  private writePending(all: PendingByTab): void {
    if (Object.keys(all).length === 0) {
      try {
        this.store.removeItem(PENDING_KEY);
      } catch {
        // ignore
      }
    } else this.write(PENDING_KEY, JSON.stringify(all));
  }

  private write(key: string, value: string): void {
    try {
      this.store.setItem(key, value);
    } catch {
      // A full or refusing store (Codex review): keep playing from memory for the rest of the visit, carrying over
      // what the old store still holds, so results keep adding up instead of being reloaded from a stale save.
      const old = this.store;
      const mem = memoryStore();
      for (const k of [RECORD_KEY, PENDING_KEY]) {
        try {
          const v = old.getItem(k);
          if (v !== null) mem.setItem(k, v);
        } catch {
          // unreadable too: nothing to carry over
        }
      }
      mem.setItem(RECORD_KEY, JSON.stringify(this.cached));
      mem.setItem(key, value);
      this.store = mem;
    }
  }
}

/** A store that keeps nothing, for when the browser refuses storage. */
export const memoryStore = (): KeyValueStore => {
  const m = new Map<string, string>();
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
    removeItem: (k) => void m.delete(k),
  };
};

/** Blue's score from a match result's winner. */
export function scoreOf(winner: 0 | 1 | null): Score {
  return winner === null ? 0.5 : winner === 0 ? 1 : 0;
}
