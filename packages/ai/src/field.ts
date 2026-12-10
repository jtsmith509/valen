import {
  type ArcadeState,
  type Command,
  deriveSeed,
  directionBetween,
  exits,
  opposite,
  type PlayerId,
  panelCount,
  slidePath,
} from "@valen/engine";
import { type AiProfile, ArcadeAi } from "./index.js";

/**
 * How a player spreads attention over several panels (decision 0024, plan step 3.2).
 *
 * "focus": one focus, like a person. Only the panel in focus is thought about; a piece on the other panel keeps
 *   sliding by the rules but nobody decides for it, so it stops at its next junction unless a turn was queued
 *   before focus left. Moving focus to the other panel costs `switchTicks` during which nothing is decided. Each
 *   decision's reaction time starts when focus reaches it.
 * "parallel": every piece has its own independent decider: no attention limit. An upper bound, not a human model.
 */
export interface AttentionProfile {
  readonly mode: "focus" | "parallel";
  /** Ticks lost each time focus moves to another panel ("focus" only). */
  readonly switchTicks: number;
  /**
   * Longest time focus stays on a panel that still needs it while another panel also needs it (default: three
   * reaction times plus 10 ticks). Stops a stuck piece from holding focus forever.
   */
  readonly dwellTicks?: number;
  /** Panels this player steers (default all). A panel left out is never steered: the "neglect a panel" check. */
  readonly panels?: readonly number[];
}

/** A human-like default: one focus, 200 ms to move it. A placeholder until calibrated from real two-panel play. */
export const DEFAULT_ATTENTION: AttentionProfile = { mode: "focus", switchTicks: 10 };

/**
 * Opponent AI for any number of panels. On one panel it is exactly `ArcadeAi` (same seed, same commands). On a
 * field it runs one `ArcadeAi` per panel, each seeing its panel's pieces as "the" pieces, and decides which of them
 * gets attention. It only ever issues commands a human could, each naming its piece's slot.
 */
export class FieldAi {
  private readonly subs: ArcadeAi[] = [];
  private slots = 0;
  /** Squares each of this player's pieces has entered (per-piece traversals, for decision bookkeeping). */
  private moves: number[] = [];
  private lastCell: number[] = [];
  private focus = 0;
  private focusSince = 0;
  private switchUntil = 0;
  /** Telemetry: ticks each of this player's pieces spent stopped, and how many times focus moved. */
  stoppedTicks: number[] = [];
  switches = 0;

  constructor(
    readonly player: PlayerId,
    readonly profile: AiProfile,
    private readonly seed: number,
    readonly attention: AttentionProfile = DEFAULT_ATTENTION,
  ) {}

  private setup(s: ArcadeState): void {
    this.slots = panelCount(s.board);
    for (let k = 0; k < this.slots; k++) {
      // Slot 0 uses the seed itself, so on one panel this is the plain ArcadeAi.
      this.subs.push(new ArcadeAi(this.player, this.profile, k === 0 ? this.seed : deriveSeed(this.seed, 0x51 + k)));
      this.moves.push(0);
      this.lastCell.push(this.pieceAt(s, k).cell);
      this.stoppedTicks.push(0);
    }
    this.focus = this.watched()[0] ?? 0;
  }

  private pieceAt(s: ArcadeState, slot: number) {
    return s.pieces[slot * 2 + this.player] as ArcadeState["pieces"][number];
  }

  private watched(): number[] {
    const all = Array.from({ length: this.slots }, (_, k) => k);
    return this.attention.panels ? all.filter((k) => this.attention.panels?.includes(k)) : all;
  }

  /** The state as panel `slot`'s decider sees it: that panel's two pieces first, its own move count as traversals. */
  private view(s: ArcadeState, slot: number): ArcadeState {
    const mine = s.pieces[slot * 2] as ArcadeState["pieces"][number];
    const theirs = s.pieces[slot * 2 + 1] as ArcadeState["pieces"][number];
    const stats: ArcadeState["stats"] = [s.stats[0], s.stats[1]];
    stats[this.player] = { ...s.stats[this.player], traversals: this.moves[slot] as number };
    return {
      ...s,
      pieces: [mine, theirs, ...s.pieces.filter((p) => p !== mine && p !== theirs)],
      stats,
    };
  }

  /**
   * How much panel `slot`'s piece needs a decision: 3 stopped; 2 sliding toward a junction with no turn queued;
   * 1 a turn queued but the second slot of a two-turn queue still free; 0 nothing to decide.
   */
  private urgency(s: ArcadeState, slot: number): number {
    const pc = this.pieceAt(s, slot);
    if (pc.heading === null)
      return !(pc.grace > 0 && pc.buffered !== null) && exits(s.board, pc.cell).length > 0 ? 3 : 0;
    if (!this.profile.buffersTurns) return 0;
    if (pc.buffered !== null) return (s.rules.turnQueue ?? 1) >= 2 && pc.queued === null ? 1 : 0;
    const path = slidePath(s.board, pc.cell, pc.heading);
    const end = path[path.length - 1];
    if (end === undefined) return 0;
    const prev = path.length >= 2 ? (path[path.length - 2] as number) : pc.cell;
    const arriving = directionBetween(s.board, prev, end);
    if (arriving === null) return 0;
    return exits(s.board, end).filter((d) => d !== opposite(arriving)).length >= 2 ? 2 : 0; // a junction ahead
  }

  private withSlot(cmds: Command[], slot: number): Command[] {
    if (this.slots === 1) return cmds;
    return cmds.map((c) => (c.type === "resign" ? c : { ...c, piece: slot }));
  }

  /** Commands for the coming tick. Never mutates `s`. Call once per tick. */
  think(s: ArcadeState): Command[] {
    if (this.slots === 0) this.setup(s);
    if (this.slots === 1) {
      const out = (this.subs[0] as ArcadeAi).think(s);
      if (this.pieceAt(s, 0).heading === null) this.stoppedTicks[0] = (this.stoppedTicks[0] as number) + 1;
      return out;
    }
    for (let k = 0; k < this.slots; k++) {
      const pc = this.pieceAt(s, k);
      if (pc.cell !== this.lastCell[k]) {
        this.moves[k] = (this.moves[k] as number) + 1;
        this.lastCell[k] = pc.cell;
      }
      if (pc.heading === null) this.stoppedTicks[k] = (this.stoppedTicks[k] as number) + 1;
    }
    if (s.result) return [];
    const watched = this.watched();
    if (this.attention.mode === "parallel")
      return watched.flatMap((k) => this.withSlot((this.subs[k] as ArcadeAi).think(this.view(s, k)), k));

    if (s.tick < this.switchUntil) return []; // moving focus
    if (!watched.includes(this.focus)) return [];
    const dwell = this.attention.dwellTicks ?? 3 * this.profile.reactionTicks + 10;
    const here = this.urgency(s, this.focus);
    // The most urgent other panel (ties go to the next panel in slot order after this one).
    const at = watched.indexOf(this.focus);
    let other = -1;
    let otherUrgency = 0;
    for (let i = 1; i < watched.length; i++) {
      const k = watched[(at + i) % watched.length] as number;
      const u = this.urgency(s, k);
      if (u > otherUrgency) {
        other = k;
        otherUrgency = u;
      }
    }
    // Focus stays to finish a junction decision (urgency 2 or 3) unless it has stalled past the dwell limit; it
    // moves when this panel needs nothing, or only an optional second queued turn while the other needs more.
    const move = here === 0 || (here === 1 && otherUrgency >= 2) || s.tick - this.focusSince > dwell;
    if (otherUrgency > 0 && move) {
      (this.subs[this.focus] as ArcadeAi).interrupt();
      this.focus = other;
      // Dwell is counted from when attention arrives, after the switch.
      this.focusSince = s.tick + this.attention.switchTicks;
      this.switches++;
      if (this.attention.switchTicks > 0) {
        this.switchUntil = s.tick + this.attention.switchTicks;
        return [];
      }
    }
    return this.withSlot((this.subs[this.focus] as ArcadeAi).think(this.view(s, this.focus)), this.focus);
  }
}
