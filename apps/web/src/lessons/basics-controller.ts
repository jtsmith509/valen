import { type BasicStep, needsInput, type StepRun, type StepStatus, startStep, stepStatus, tick } from "@valen/coach";
import type { ArcadeState, Command, GameEvent } from "@valen/engine";
import type { CellFx } from "../game/controller.js";

/** Basics pieces move at this fraction of real time: easy to follow by eye. */
export const BASICS_SPEED = 0.8;
const FX_LIFETIME_MS = 600;

/**
 * Runs one Basics step on screen. The game only moves while your piece is moving: when it stops, everything
 * waits for your next arrow or flick.
 */
export class BasicsController {
  run!: StepRun;
  pending: Command[] = [];
  accumulator = 0;
  readonly countdownMs = 0;
  readonly paused = false;
  status: StepStatus = "pending";
  claims: CellFx[] = [];
  bumps: CellFx[] = [];
  clock = 0;

  get state(): ArcadeState {
    return this.run.state;
  }

  get alpha(): number {
    return this.waiting ? 0 : Math.min(1, this.accumulator / this.state.rules.tickMs);
  }

  /** Waiting for you: your piece is stopped and nothing is queued. */
  get waiting(): boolean {
    return this.status === "pending" && this.pending.length === 0 && needsInput(this.run);
  }

  start(step: BasicStep): void {
    this.run = startStep(step);
    this.pending = [];
    this.accumulator = 0;
    this.status = "pending";
    this.claims = [];
    this.bumps = [];
  }

  restart(): void {
    this.start(this.run.step);
  }

  input(cmd: Command): void {
    if (this.status !== "pending" || cmd.type === "resign") return;
    this.pending.push(cmd);
  }

  advance(dtMs: number): void {
    this.clock += dtMs;
    if (this.status !== "pending") return;
    if (this.waiting) {
      this.accumulator = 0;
      return;
    }
    const tickMs = this.state.rules.tickMs;
    this.accumulator += Math.min(dtMs, 200) * BASICS_SPEED;
    while (this.accumulator >= tickMs) {
      this.accumulator -= tickMs;
      tick(this.run, this.pending);
      this.pending = [];
      this.collectFx(this.state.events);
      this.status = stepStatus(this.run);
      if (this.status !== "pending" || this.waiting) {
        this.accumulator = 0;
        return;
      }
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
