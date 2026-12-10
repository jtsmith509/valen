import {
  type ArcadeState,
  CONTROL_UNIT,
  Dir,
  type Direction,
  degree,
  delta,
  exits,
  NEUTRAL,
  type Piece,
  panelCount,
  panelOf,
  shieldTicksLeft,
  squareStatus,
  step,
  ticksToEnter,
  xy,
} from "@valen/engine";
import { THEME } from "../theme.js";
import { type GameController, NOTE_LIFETIME_MS } from "./controller.js";
import { turnPreviewsFor } from "./turn-preview.js";

export interface RenderOptions {
  reducedMotion: boolean;
  /** Coach overlay (lessons): who reaches each square first, threatened and target squares, marked squares. */
  overlay?: BoardOverlay;
  /** Pieces not drawn (a lesson step without an opponent). */
  hidePieces?: readonly number[];
  /**
   * Your pieces that have stood still long enough to need you (two-panel mode): the piece pulses and its panel's
   * edge lights up, so a piece left stopped on the panel you are not watching is easy to spot.
   */
  waiting?: readonly number[];
  /** The panel a gamepad in "switch boards" mode is steering: drawn with a bright frame. */
  selectedPanel?: number;
}

/** Space between two panels, in squares. */
const PANEL_GAP = 0.7;

/** Height of the status line under each panel (two or more panels), in squares. */
const STATUS_ROWS = 0.7;

/** Width over height of the drawn board: 1 for one panel, about 1.9 for two side by side with their status line. */
export function boardAspect(board: { width: number; height: number; panelWidth?: number }): number {
  const panels = panelCount(board);
  return (board.width + PANEL_GAP * (panels - 1)) / (board.height + (panels > 1 ? STATUS_ROWS : 0));
}

export interface BoardOverlay {
  /** Per cell: 0 or 1 = that player's piece gets there first, "contested" = within one square's time. */
  readonly reach?: readonly (0 | 1 | "contested")[];
  /** Your squares Amber can reach first. */
  readonly exposed?: readonly number[];
  /** Amber's squares you can reach first. */
  readonly targets?: readonly number[];
  /** Goal squares (lessons): a star. */
  readonly stars?: readonly number[];
  /** Squares a lesson asks about. */
  readonly marked?: readonly number[];
}

/** What the renderer reads: a match controller or a lesson controller. */
export type BoardSource = Pick<
  GameController,
  "state" | "alpha" | "claims" | "bumps" | "clock" | "countdownMs" | "paused"
> &
  Partial<Pick<GameController, "notes">>;

/**
 * Conventional 2D renderer. It only reads authoritative state; it never decides rules.
 */
export function renderBoard(
  ctx: CanvasRenderingContext2D,
  game: BoardSource,
  size: number | { readonly w: number; readonly h: number },
  opts: RenderOptions,
): void {
  const s = game.state;
  const { width, height } = s.board;
  const W = typeof size === "number" ? size : size.w;
  const H = typeof size === "number" ? size : size.h;
  const panels = panelCount(s.board);
  const panelW = s.board.panelWidth ?? width;
  const cols = width + PANEL_GAP * (panels - 1);
  const pad = Math.min(W, H) * 0.035;
  const rows = height + (panels > 1 ? STATUS_ROWS : 0);
  const cell = Math.min((W - pad * 2) / cols, (H - pad * 2) / rows);
  const ox = pad + (W - pad * 2 - cell * cols) / 2;
  const oy = pad + (H - pad * 2 - cell * rows) / 2;
  /** Left edge of column x: panels sit side by side with a gap between them. */
  const colX = (x: number) => ox + (x + Math.floor(x / panelW) * PANEL_GAP) * cell;
  const center = (c: number) => {
    const p = xy(s.board, c);
    return { x: colX(p.x) + 0.5 * cell, y: oy + (p.y + 0.5) * cell };
  };

  ctx.clearRect(0, 0, W, H);

  // Panel surfaces. A panel whose piece of yours is waiting gets a lit edge in your colour.
  const waitingPanels = new Set((opts.waiting ?? []).map((id) => panelOf(s.board, s.pieces[id]?.cell ?? 0)));
  for (let p = 0; p < panels; p++) {
    roundRect(
      ctx,
      colX(p * panelW) - pad * 0.6,
      oy - pad * 0.6,
      cell * panelW + pad * 1.2,
      cell * height + pad * 1.2,
      pad,
    );
    ctx.fillStyle = THEME.panel;
    ctx.fill();
    const lit = waitingPanels.has(p);
    ctx.strokeStyle = lit ? THEME.player[0] : THEME.panelEdge;
    ctx.lineWidth = lit ? Math.max(2, cell * 0.08) : 1;
    ctx.stroke();
    if (opts.selectedPanel === p) {
      // Switch-boards gamepad mode: a white frame just outside the panel marks the board the sticks steer.
      roundRect(
        ctx,
        colX(p * panelW) - pad * 0.95,
        oy - pad * 0.95,
        cell * panelW + pad * 1.9,
        cell * height + pad * 1.9,
        pad * 1.2,
      );
      ctx.save();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = Math.max(2, cell * 0.06);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Territory tiles.
  const inset = cell * 0.06;
  // A square with no paths (only on hand-drawn lesson boards) is left out entirely.
  const pathless = (c: number) => s.board.masks[c] === 0 && s.owner[c] === NEUTRAL;
  for (let c = 0; c < s.owner.length; c++) {
    if (pathless(c)) continue;
    const { x, y } = xy(s.board, c);
    const o = s.owner[c] as number;
    roundRect(ctx, colX(x) + inset, oy + y * cell + inset, cell - inset * 2, cell - inset * 2, cell * 0.12);
    ctx.fillStyle = o === NEUTRAL ? THEME.cellNeutral : THEME.playerSoft[o as 0 | 1];
    ctx.fill();
    if (o !== NEUTRAL) drawSquareState(ctx, s, c, o as 0 | 1, colX(x) + inset, oy + y * cell + inset, cell - inset * 2);
    if (s.rules.territory?.kind === "supply" && (c === s.board.starts[0] || c === s.board.starts[1])) {
      // Supply lines: home squares (the anchors) are ringed in their owner's colour.
      const home = c === s.board.starts[0] ? 0 : 1;
      ctx.save();
      ctx.strokeStyle = THEME.player[home];
      ctx.lineWidth = Math.max(1.5, cell * 0.06);
      roundRect(ctx, colX(x) + inset * 2, oy + y * cell + inset * 2, cell - inset * 4, cell - inset * 4, cell * 0.12);
      ctx.stroke();
      ctx.restore();
    }
  }

  if (opts.overlay) drawOverlay(ctx, opts.overlay, s.board.width, ox, oy, cell);

  // Claim ripples.
  if (!opts.reducedMotion) {
    for (const f of game.claims) {
      const t = (game.clock - f.at) / 450;
      if (t < 0 || t > 1) continue;
      const p = center(f.cell);
      ctx.beginPath();
      ctx.arc(p.x, p.y, cell * (0.2 + 0.45 * t), 0, Math.PI * 2);
      ctx.strokeStyle = THEME.player[f.player as 0 | 1];
      ctx.globalAlpha = (1 - t) * 0.7;
      ctx.lineWidth = Math.max(1, cell * 0.05 * (1 - t));
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  // Path network: each connection drawn once, coloured when both ends share an owner.
  ctx.lineCap = "round";
  const pathW = Math.max(2, cell * 0.13);
  for (let c = 0; c < s.owner.length; c++) {
    const a = center(c);
    for (const d of [Dir.E, Dir.S] as const) {
      const n = step(s.board, c, d);
      if (n < 0) continue;
      const b = center(n);
      const oa = s.owner[c] as number;
      const ob = s.owner[n] as number;
      ctx.strokeStyle = oa !== NEUTRAL && oa === ob ? THEME.playerPath[oa as 0 | 1] : THEME.path;
      ctx.lineWidth = pathW;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
  }
  // Nodes: junctions are emphasized because they are where decisions happen.
  for (let c = 0; c < s.owner.length; c++) {
    if (pathless(c)) continue;
    const p = center(c);
    const o = s.owner[c] as number;
    const junction = degree(s.board, c) >= 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, junction ? pathW * 0.95 : pathW * 0.5, 0, Math.PI * 2);
    ctx.fillStyle = o === NEUTRAL ? (junction ? THEME.pathJunction : THEME.path) : THEME.player[o as 0 | 1];
    ctx.fill();
  }

  // Collision flashes (left out under reduced effects; piece movement stays interpolated so play reads the same).
  for (const f of opts.reducedMotion ? [] : game.bumps) {
    const t = (game.clock - f.at) / 300;
    if (t < 0 || t > 1) continue;
    const p = center(f.cell);
    ctx.beginPath();
    ctx.arc(p.x, p.y, cell * 0.3, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${0.35 * (1 - t)})`;
    ctx.fill();
  }

  // Pieces, interpolated between squares.
  for (const pc of s.pieces) {
    if (opts.hidePieces?.includes(pc.id)) continue;
    let p = center(pc.cell);
    if (pc.heading !== null && step(s.board, pc.cell, pc.heading) >= 0 && !s.result) {
      const need = ticksToEnter(s, pc.owner, step(s.board, pc.cell, pc.heading));
      const frac = Math.min(1, (pc.progress + (game.paused ? 0 : game.alpha)) / need);
      const { dx, dy } = delta(pc.heading);
      p = { x: p.x + dx * cell * frac, y: p.y + dy * cell * frac };
    }
    const color = THEME.player[pc.owner];
    const r = cell * 0.27;
    if (!opts.reducedMotion) {
      ctx.shadowColor = color;
      ctx.shadowBlur = cell * 0.45;
    }
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r * 0.42, 0, Math.PI * 2);
    ctx.fillStyle = "#f4fbff";
    ctx.fill();
    if (pc.heading !== null) drawChevron(ctx, p.x, p.y, pc.heading, r * 1.45, r * 0.42, color, 1);
    const hold = s.rules.junctionGraceTicks ?? 0;
    if (pc.grace > 0 && hold > 0) {
      // Grace hold: a ring that empties as the hold runs out.
      ctx.beginPath();
      ctx.arc(p.x, p.y, r * 1.6, -Math.PI / 2, -Math.PI / 2 + (2 * Math.PI * pc.grace) / hold);
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.7;
      ctx.lineWidth = Math.max(1.5, r * 0.18);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  // Your queued turns, drawn on the junction where each will be tried: a bright exit arrow, or a red crossed arrow
  // when that junction has no path that way (the piece will stop there).
  const mine = s.pieces.filter((pc) => pc.owner === 0 && !opts.hidePieces?.includes(pc.id));
  if (game.countdownMs === 0)
    for (const pc of mine) {
      const previews = turnPreviewsFor(s, pc);
      previews.forEach((t, i) => {
        const at = center(t.site);
        const alpha = i === 0 ? 1 : Math.max(0.3, 0.6 - 0.1 * i);
        // Keep-straight rules: a turn that cannot be taken lets the piece carry straight on, so show that way too.
        if (t.instead !== null) drawTurnArrow(ctx, at.x, at.y, t.instead, cell, true, alpha * 0.45, opts.reducedMotion);
        drawTurnArrow(ctx, at.x, at.y, t.dir, cell, t.ok, alpha, opts.reducedMotion, t.instead === null);
        // More than one turn queued: number them in the order they will be tried, so the next one is obvious.
        if (queuedTurns(pc) > 1) drawStepNumber(ctx, at.x, at.y, i + 1, cell, t.ok, i === 0);
      });
    }

  // Two or more panels: under each, that board's squares (Blue against Amber) and what your piece there is doing,
  // so a board that is being lost, or a piece standing still, shows at a glance.
  if (panels > 1) {
    const per = Array.from({ length: panels }, () => [0, 0] as [number, number]);
    for (let c = 0; c < s.owner.length; c++) {
      const o = s.owner[c];
      const row = per[panelOf(s.board, c)];
      if (row && (o === 0 || o === 1)) row[o] += 1;
    }
    const y = oy + height * cell + pad * 0.6 + (STATUS_ROWS * cell - pad * 0.6) / 2;
    const font = Math.max(10, Math.round(cell * 0.3));
    for (let p = 0; p < panels; p++) {
      const [blue, amber] = per[p] ?? [0, 0];
      const left = colX(p * panelW);
      const right = left + panelW * cell;
      const mine = s.pieces.find((pc) => pc.owner === 0 && pc.id >> 1 === p);
      ctx.save();
      ctx.textBaseline = "middle";
      ctx.font = `700 ${font}px system-ui, sans-serif`;
      // Squares: Blue, a small bar, Amber.
      ctx.textAlign = "left";
      ctx.fillStyle = THEME.player[0];
      const blueText = String(blue);
      ctx.fillText(blueText, left, y);
      const barX = left + ctx.measureText(blueText).width + font * 0.4;
      const barW = Math.min(panelW * cell * 0.28, font * 5);
      const barH = Math.max(3, font * 0.35);
      const total = Math.max(1, blue + amber);
      ctx.fillStyle = THEME.cellNeutral;
      ctx.fillRect(barX, y - barH / 2, barW, barH);
      ctx.fillStyle = THEME.player[0];
      ctx.fillRect(barX, y - barH / 2, (barW * blue) / total, barH);
      ctx.fillStyle = THEME.player[1];
      const amberW = (barW * amber) / total;
      ctx.fillRect(barX + barW - amberW, y - barH / 2, amberW, barH);
      ctx.fillText(String(amber), barX + barW + font * 0.4, y);
      // Your piece on this board.
      if (mine) {
        const queued = queuedTurns(mine);
        const status = mine.heading === null ? "Stopped" : queued > 0 ? `Moving · ${queued} queued` : "Moving";
        ctx.textAlign = "right";
        ctx.font = `600 ${font}px system-ui, sans-serif`;
        ctx.fillStyle = mine.heading === null ? THEME.blocked : THEME.textDim;
        ctx.fillText(status, right, y);
      }
      // Switch-boards gamepad mode: the board the sticks steer says which bumper picked it.
      if (opts.selectedPanel === p) {
        const label = p === 0 ? "LB" : "RB";
        ctx.font = `800 ${font}px system-ui, sans-serif`;
        const w = ctx.measureText(label).width + font * 0.9;
        const h = font * 1.3;
        const cx = (left + right) / 2;
        roundRect(ctx, cx - w / 2, y - h / 2, w, h, h / 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.fillStyle = THEME.panel;
        ctx.textAlign = "center";
        ctx.fillText(label, cx, y);
      }
      ctx.restore();
    }
  }

  // A turn the junction could not take, or an immediate reversal: say so where it happened.
  for (const n of game.notes ?? []) {
    const age = game.clock - n.at;
    if (age < 0 || age > NOTE_LIFETIME_MS) continue;
    const at = center(n.cell);
    const fade = opts.reducedMotion ? 1 : Math.min(1, 2 * (1 - age / NOTE_LIFETIME_MS));
    const skipped = n.kind === "skipped";
    drawNote(
      ctx,
      at.x,
      at.y,
      skipped ? "Turn skipped" : "Reversed",
      cell,
      fade,
      skipped ? THEME.blocked : THEME.player[0],
    );
  }

  // Exit hints for your stopped pieces; a waiting piece (two-panel mode) also pulses.
  for (const me of mine) {
    if (me.heading !== null || s.result || game.countdownMs > 0) continue;
    const p = center(me.cell);
    for (const d of exits(s.board, me.cell)) {
      drawChevron(ctx, p.x, p.y, d, cell * 0.62, cell * 0.12, THEME.player[0], 0.85);
    }
    if (opts.waiting?.includes(me.id)) {
      const t = opts.reducedMotion ? 0.5 : (game.clock % 700) / 700;
      ctx.beginPath();
      ctx.arc(p.x, p.y, cell * (0.36 + 0.2 * t), 0, Math.PI * 2);
      ctx.strokeStyle = THEME.player[0];
      ctx.globalAlpha = opts.reducedMotion ? 0.8 : 0.9 * (1 - t);
      ctx.lineWidth = Math.max(2, cell * 0.07);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
}

/** A queued turn at its junction: a ring on the junction and an arrow along the exit, or a crossed arrow if blocked. */
/** How many turns a piece is carrying (next junction first). */
function queuedTurns(pc: Pick<Piece, "buffered" | "queued" | "later">): number {
  return (pc.buffered !== null ? 1 : 0) + (pc.queued !== null ? 1 : 0) + pc.later.length;
}

/** A numbered badge in the top-left corner of a queued turn's square: 1 is the next turn, drawn solid. */
function drawStepNumber(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  n: number,
  cell: number,
  ok: boolean,
  next: boolean,
): void {
  const r = cell * 0.17;
  const bx = x - cell * 0.3;
  const by = y - cell * 0.3;
  const color = ok ? THEME.player[0] : THEME.blocked;
  ctx.save();
  ctx.globalAlpha = next ? 1 : 0.75;
  ctx.beginPath();
  ctx.arc(bx, by, r, 0, Math.PI * 2);
  ctx.fillStyle = next ? color : THEME.panel;
  ctx.fill();
  ctx.lineWidth = Math.max(1, cell * 0.035);
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.fillStyle = next ? THEME.panel : color;
  ctx.font = `700 ${Math.max(9, Math.round(r * 1.35))}px system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(n), bx, by + r * 0.05);
  ctx.restore();
}

/** "Turn skipped" or "Reversed" above a square, fading out. */
function drawNote(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  cell: number,
  alpha: number,
  color: string,
): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `700 ${Math.max(11, Math.round(cell * 0.32))}px system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "bottom";
  const w = ctx.measureText(text).width + cell * 0.3;
  const h = Math.max(14, cell * 0.44);
  // Above the square, or below it on the top row; kept inside the canvas sideways.
  const top = y - cell * 0.5 - h < 2 ? y + cell * 0.5 : y - cell * 0.5 - h;
  const cw = ctx.canvas.width / (ctx.getTransform().a || 1);
  x = Math.min(Math.max(x, w / 2 + 2), cw - w / 2 - 2);
  roundRect(ctx, x - w / 2, top, w, h, h / 2);
  ctx.fillStyle = THEME.panel;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.fillText(text, x, top + h - h * 0.18);
  ctx.restore();
}

function drawTurnArrow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  d: Direction,
  cell: number,
  ok: boolean,
  alpha: number,
  reducedMotion: boolean,
  /** A blocked turn where the piece stops: a cross in the ring. */
  stops = true,
): void {
  const color = ok ? THEME.player[0] : THEME.blocked;
  const { dx, dy } = delta(d);
  const px = -dy;
  const py = dx;
  const w = Math.max(2, cell * 0.09);
  const start = cell * (ok ? 0.18 : 0.27);
  // A blocked turn often points at the board's edge: keep it inside its own square.
  const tip = cell * (ok ? 0.62 : 0.5);
  const head = cell * 0.2;
  ctx.save();
  ctx.globalAlpha = alpha;
  if (!reducedMotion) {
    ctx.shadowColor = color;
    ctx.shadowBlur = cell * 0.35;
  }
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(1.5, cell * 0.06);
  ctx.beginPath();
  ctx.arc(x, y, cell * 0.24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = w;
  ctx.beginPath();
  ctx.moveTo(x + dx * start, y + dy * start);
  ctx.lineTo(x + dx * (tip - head * 0.6), y + dy * (tip - head * 0.6));
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + dx * tip, y + dy * tip);
  ctx.lineTo(x + dx * (tip - head) + px * head * 0.7, y + dy * (tip - head) + py * head * 0.7);
  ctx.lineTo(x + dx * (tip - head) - px * head * 0.7, y + dy * (tip - head) - py * head * 0.7);
  ctx.closePath();
  ctx.fill();
  if (!ok && stops) {
    // A cross in the junction's ring: this turn will not be taken here, the piece stops.
    const mx = x;
    const my = y;
    const k = cell * 0.1;
    ctx.shadowBlur = 0;
    ctx.lineWidth = Math.max(2, cell * 0.07);
    ctx.strokeStyle = "#f4fbff";
    ctx.beginPath();
    ctx.moveTo(mx - k, my - k);
    ctx.lineTo(mx + k, my + k);
    ctx.moveTo(mx + k, my - k);
    ctx.lineTo(mx - k, my + k);
    ctx.stroke();
  }
  ctx.restore();
}

function drawChevron(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  d: Direction,
  dist: number,
  size: number,
  color: string,
  alpha: number,
): void {
  const { dx, dy } = delta(d);
  const cx = x + dx * dist;
  const cy = y + dy * dist;
  const px = -dy;
  const py = dx;
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(cx + dx * size, cy + dy * size);
  ctx.lineTo(cx - dx * size * 0.4 + px * size, cy - dy * size * 0.4 + py * size);
  ctx.lineTo(cx - dx * size * 0.4 - px * size, cy - dy * size * 0.4 - py * size);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.globalAlpha = 1;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export type { ArcadeState };

/**
 * Experimental anti-snowball states (only drawn when the ruleset enables them):
 * fortified = stronger fill and corner brackets in the owner's colour; breached = brackets in the breaker's colour;
 * freshly claimed and shielded = a thin ring that fades as the shield runs out.
 */
function drawSquareState(
  ctx: CanvasRenderingContext2D,
  s: ArcadeState,
  c: number,
  o: 0 | 1,
  x: number,
  y: number,
  size: number,
): void {
  if (s.rules.control) {
    drawControl(ctx, s.strength[c] as number, o, x, y, size);
    return;
  }
  // How the square looks to the owner's opponent, as the engine defines it.
  const status = squareStatus(s, (1 - o) as 0 | 1, c);
  if (status === "fortified" || status === "breached-by-me") {
    // Corner brackets only: paths cross each tile at its edge midpoints and junctions sit at its centre, so marks
    // in the corners never cover a path or an exit. Fortified squares also get a stronger fill, so a held block
    // reads as one solid shape at a glance. A breach turns the brackets the breaker's colour.
    ctx.save();
    if (status === "fortified") {
      roundRect(ctx, x, y, size, size, size * 0.12);
      ctx.fillStyle = THEME.playerSoft[o];
      ctx.fill();
    }
    ctx.strokeStyle = THEME.player[status === "fortified" ? o : ((1 - o) as 0 | 1)];
    ctx.lineWidth = Math.max(1.25, size * 0.05);
    ctx.lineCap = "round";
    ctx.globalAlpha = 0.8;
    const k = size * 0.1; // inset from the tile edge
    const l = size * 0.15; // bracket arm length
    for (const [cx, cy, sx, sy] of [
      [x + k, y + k, 1, 1],
      [x + size - k, y + k, -1, 1],
      [x + k, y + size - k, 1, -1],
      [x + size - k, y + size - k, -1, -1],
    ] as const) {
      ctx.beginPath();
      ctx.moveTo(cx + sx * l, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + sy * l);
      ctx.stroke();
    }
    ctx.restore();
  }
  if (s.provisional[c] === o) {
    // Open trails: provisional squares are striped until banked.
    ctx.save();
    roundRect(ctx, x, y, size, size, size * 0.12);
    ctx.clip();
    ctx.strokeStyle = THEME.playerPath[o];
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = Math.max(1, size * 0.07);
    for (let k = -size; k < size; k += size * 0.3) {
      ctx.beginPath();
      ctx.moveTo(x + k, y + size);
      ctx.lineTo(x + k + size, y);
      ctx.stroke();
    }
    ctx.restore();
  }
  if ((s.cutAt[c] ?? -1) >= 0) {
    // Supply lines: a cut-off square waiting to be lost has a dotted white frame.
    ctx.save();
    ctx.setLineDash([size * 0.08, size * 0.08]);
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = Math.max(1.5, size * 0.06);
    roundRect(ctx, x + size * 0.1, y + size * 0.1, size * 0.8, size * 0.8, size * 0.1);
    ctx.stroke();
    ctx.restore();
  }
  const left = shieldTicksLeft(s, c);
  if (left > 0) {
    ctx.save();
    ctx.globalAlpha = 0.25 + 0.6 * (left / (s.rules.shieldTicks as number));
    ctx.strokeStyle = THEME.player[o];
    ctx.lineWidth = Math.max(1, size * 0.035);
    roundRect(ctx, x + 1, y + 1, size - 2, size - 2, size * 0.12);
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Time-weighted control (decision 0026), drawn in the corners so the paths through the middle stay clear:
 * - a lock (strength above 1): a wedge in the owner's colour in the top-left corner for the second pass and the
 *   bottom-right for the third; each wedge grows with its share of a pass, so a fading lock visibly shrinks;
 * - damage (strength below 1, after an opposing pass on a locked square): wedges in the attacker's colour in the
 *   other two corners, sized by the damage, shrinking as it heals.
 */
function drawControl(
  ctx: CanvasRenderingContext2D,
  strength: number,
  o: 0 | 1,
  x: number,
  y: number,
  size: number,
): void {
  const m = strength / CONTROL_UNIT;
  const r = size * 0.36;
  const wedge = (cx: number, cy: number, start: number, frac: number, color: string) => {
    if (frac <= 0.02) return;
    const rr = r * (0.35 + 0.65 * Math.min(1, frac));
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, rr, start, start + Math.PI / 2);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  };
  ctx.save();
  roundRect(ctx, x, y, size, size, size * 0.12);
  ctx.clip();
  if (m > 1) {
    ctx.globalAlpha = 0.9;
    wedge(x, y, 0, m - 1, THEME.player[o]); // second pass: top left
    wedge(x + size, y + size, Math.PI, m - 2, THEME.player[o]); // third pass: bottom right
  } else if (m < 1) {
    const foe = THEME.player[(1 - o) as 0 | 1];
    ctx.globalAlpha = 0.85;
    wedge(x + size, y, Math.PI / 2, 1 - m, foe); // top right
    wedge(x, y + size, -Math.PI / 2, 1 - m, foe); // bottom left
  }
  ctx.restore();
}

/** Coach overlay: a reach dot in each square's corner, rings on threatened and target squares, marked outlines. */
function drawOverlay(
  ctx: CanvasRenderingContext2D,
  o: BoardOverlay,
  width: number,
  ox: number,
  oy: number,
  cell: number,
): void {
  const at = (c: number) => ({ x: ox + (c % width) * cell, y: oy + Math.floor(c / width) * cell });
  ctx.save();
  o.reach?.forEach((r, c) => {
    const p = at(c);
    ctx.beginPath();
    ctx.arc(p.x + cell * 0.2, p.y + cell * 0.2, cell * 0.07, 0, Math.PI * 2);
    ctx.fillStyle = r === "contested" ? THEME.text : THEME.player[r];
    ctx.globalAlpha = r === "contested" ? 0.5 : 0.8;
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  ctx.lineWidth = Math.max(2, cell * 0.07);
  const ring = (cells: readonly number[] | undefined, color: string, dash: number[]) => {
    ctx.setLineDash(dash);
    ctx.strokeStyle = color;
    for (const c of cells ?? []) {
      const p = at(c);
      roundRect(ctx, p.x + cell * 0.14, p.y + cell * 0.14, cell * 0.72, cell * 0.72, cell * 0.14);
      ctx.stroke();
    }
  };
  ring(o.exposed, THEME.player[1], [cell * 0.1, cell * 0.08]);
  ring(o.targets, THEME.player[0], [cell * 0.1, cell * 0.08]);
  ring(o.marked, THEME.text, []);
  ctx.setLineDash([]);
  for (const c of o.stars ?? []) {
    const p = at(c);
    const cx = p.x + cell / 2;
    const cy = p.y + cell / 2;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? cell * 0.3 : cell * 0.13;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
    }
    ctx.closePath();
    ctx.fillStyle = "#ffe066";
    ctx.globalAlpha = 0.9;
    ctx.fill();
  }
  ctx.restore();
}
