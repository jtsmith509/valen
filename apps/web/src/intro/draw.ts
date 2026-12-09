import { THEME } from "../theme.js";
import { type Arrow, type Cell, degreeOf, edgeSet, type Frame, frameAt, type Scene } from "./scenes.js";

const VEC: Record<Arrow, [number, number]> = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
const GLYPH: Record<Arrow, string> = { N: "↑", E: "→", S: "↓", W: "←" };
/** Height of the strip under the board for counts, the clock and the result, in cells. */
const HUD = 0.75;

/**
 * Draw a scene at time t into a canvas of cssW × cssH CSS pixels (the context is already scaled for the device).
 * Mirrors the game board's look (render.ts) at a smaller scale.
 */
export function drawScene(
  ctx: CanvasRenderingContext2D,
  scene: Scene,
  t: number,
  cssW: number,
  cssH: number,
  reducedMotion: boolean,
): void {
  const f = frameAt(scene, t);
  const hud = scene.score === "none" ? 0 : HUD;
  const cell = Math.min(cssW / (scene.width + 0.4), cssH / (scene.height + 0.4 + hud));
  const ox = (cssW - cell * scene.width) / 2;
  const oy = (cssH - cell * (scene.height + hud)) / 2;
  const center = ([x, y]: Cell) => ({ x: ox + (x + 0.5) * cell, y: oy + (y + 0.5) * cell });
  ctx.clearRect(0, 0, cssW, cssH);

  // Fade the loop in and out so the restart reads as a restart.
  const fadeMs = 350;
  ctx.globalAlpha = reducedMotion ? 1 : Math.max(0, Math.min(1, t / fadeMs, (scene.durationMs - t) / fadeMs));

  // Squares.
  const inset = cell * 0.06;
  for (let y = 0; y < scene.height; y++)
    for (let x = 0; x < scene.width; x++) {
      const o = f.owner[y * scene.width + x] as number;
      roundRect(ctx, ox + x * cell + inset, oy + y * cell + inset, cell - inset * 2, cell - inset * 2, cell * 0.12);
      ctx.fillStyle = o === -1 ? THEME.cellNeutral : THEME.playerSoft[o as 0 | 1];
      ctx.fill();
    }

  // Claim ripples and "+1" badges for squares taken back.
  if (!reducedMotion)
    for (const c of f.claims) {
      const k = (t - c.atMs) / 500;
      if (k < 0 || k > 1) continue;
      const p = center(c.cell);
      ctx.save();
      ctx.globalAlpha *= (1 - k) * 0.8;
      ctx.strokeStyle = THEME.player[c.player];
      ctx.lineWidth = Math.max(1, cell * 0.05);
      ctx.beginPath();
      ctx.arc(p.x, p.y, cell * (0.2 + 0.4 * k), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  if (scene.score === "lead")
    for (const c of f.claims) {
      if (!c.stolen) continue;
      const k = (t - c.atMs) / 900;
      if (k < 0 || k > 1) continue;
      const p = center(c.cell);
      const rise = reducedMotion ? 0 : k * cell * 0.5;
      ctx.save();
      ctx.globalAlpha *= 1 - k * k;
      ctx.font = `600 ${Math.round(cell * 0.26)}px ui-monospace, Menlo, monospace`;
      ctx.textAlign = "center";
      ctx.fillStyle = THEME.player[0];
      ctx.fillText("+1", p.x, p.y - cell * 0.42 - rise);
      ctx.fillStyle = THEME.player[1];
      ctx.fillText("−1", p.x, p.y + cell * 0.62 + rise);
      ctx.restore();
    }

  // Paths, coloured where both ends share an owner; junction nodes emphasized.
  const edges = edgeSet(scene);
  const pathW = Math.max(2, cell * 0.13);
  ctx.lineCap = "round";
  for (const line of scene.paths)
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1] as Cell;
      const b = line[i] as Cell;
      const oa = f.owner[a[1] * scene.width + a[0]] as number;
      const ob = f.owner[b[1] * scene.width + b[0]] as number;
      ctx.strokeStyle = oa !== -1 && oa === ob ? THEME.playerPath[oa as 0 | 1] : THEME.path;
      ctx.lineWidth = pathW;
      const pa = center(a);
      const pb = center(b);
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.stroke();
    }
  const seen = new Set<string>();
  for (const line of scene.paths)
    for (const c of line) {
      const key = `${c[0]},${c[1]}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const junction = degreeOf(scene, c, edges) >= 3;
      const o = f.owner[c[1] * scene.width + c[0]] as number;
      const p = center(c);
      ctx.beginPath();
      ctx.arc(p.x, p.y, junction ? pathW * 0.95 : pathW * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = o === -1 ? (junction ? THEME.pathJunction : THEME.path) : THEME.player[o as 0 | 1];
      ctx.fill();
    }

  // Junction pulse: "it waits for you here".
  for (const m of scene.marks) {
    if (m.kind !== "junction" || t < m.fromMs || t > m.toMs) continue;
    const p = center(m.cell);
    const k = reducedMotion ? 0.5 : ((t - m.fromMs) % 1100) / 1100;
    ctx.save();
    ctx.globalAlpha *= reducedMotion ? 0.8 : 1 - k;
    ctx.strokeStyle = THEME.text;
    ctx.lineWidth = Math.max(1.5, cell * 0.04);
    ctx.setLineDash([cell * 0.08, cell * 0.06]);
    ctx.beginPath();
    ctx.arc(p.x, p.y, cell * (0.38 + 0.2 * k), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Pieces.
  for (const pc of f.pieces) {
    const p = center([pc.x, pc.y]);
    const color = THEME.player[pc.player];
    const r = cell * 0.27;
    if (!reducedMotion) {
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
    if (pc.heading) chevron(ctx, p.x, p.y, pc.heading, r * 1.45, r * 0.42, color, 1);
    for (const m of scene.marks)
      if (m.kind === "queued" && m.player === pc.player && t >= m.fromMs && t < m.toMs)
        chevron(ctx, p.x, p.y, m.arrow, r * 2.1, r * 0.4, color, 0.75);
  }

  // A keycap in the corner while a direction is pressed.
  for (const m of scene.marks) {
    if (m.kind !== "key" || t < m.fromMs || t > m.toMs) continue;
    const size = cell * 0.62;
    const x = ox + scene.width * cell - size - cell * 0.05;
    const y = oy + cell * 0.05;
    const press = reducedMotion ? 0 : Math.max(0, 1 - Math.abs((t - m.fromMs) / 120 - 1)) * size * 0.06;
    ctx.save();
    roundRect(ctx, x, y + press, size, size, size * 0.18);
    ctx.fillStyle = "#1d2530";
    ctx.fill();
    ctx.strokeStyle = THEME.player[0];
    ctx.lineWidth = Math.max(1.5, cell * 0.035);
    ctx.stroke();
    ctx.fillStyle = THEME.text;
    ctx.font = `600 ${Math.round(size * 0.6)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(GLYPH[m.arrow], x + size / 2, y + press + size / 2 + size * 0.03);
    ctx.restore();
  }

  if (hud > 0) drawHud(ctx, scene, f, t, cell, ox, oy + scene.height * cell + cell * 0.12);
  ctx.globalAlpha = 1;
}

function drawHud(
  ctx: CanvasRenderingContext2D,
  scene: Scene,
  f: Frame,
  t: number,
  cell: number,
  x0: number,
  y0: number,
): void {
  const w = scene.width * cell;
  const font = Math.round(cell * 0.28);
  ctx.save();
  ctx.font = `600 ${font}px ui-monospace, Menlo, monospace`;
  ctx.textBaseline = "top";
  const clock = scene.marks.find((m) => m.kind === "clock");
  const result = scene.marks.find((m) => m.kind === "result");
  const ended = result !== undefined && t >= result.fromMs;

  if (scene.score === "lead") {
    const lead = f.counts[0] - f.counts[1];
    ctx.textAlign = "left";
    ctx.fillStyle = THEME.player[0];
    ctx.fillText(`You ${f.counts[0]}`, x0, y0);
    ctx.textAlign = "right";
    ctx.fillStyle = THEME.player[1];
    ctx.fillText(`Amber ${f.counts[1]}`, x0 + w, y0);
    ctx.textAlign = "center";
    ctx.fillStyle = lead > 0 ? THEME.player[0] : lead < 0 ? THEME.player[1] : THEME.text;
    ctx.fillText(`Lead ${lead > 0 ? "+" : ""}${lead}`, x0 + w / 2, y0);
  } else {
    ctx.textAlign = "left";
    ctx.fillStyle = THEME.player[0];
    ctx.fillText(`You ${f.counts[0]}`, x0, y0);
    if (scene.actors.some((a) => a.player === 1) || f.counts[1] > 0) {
      ctx.textAlign = "right";
      ctx.fillStyle = THEME.player[1];
      ctx.fillText(`Amber ${f.counts[1]}`, x0 + w, y0);
    }
  }

  if (clock) {
    // The clock bar drains from full to empty, then the winner is called.
    const k = Math.min(1, Math.max(0, (t - clock.fromMs) / (clock.toMs - clock.fromMs)));
    const bw = w * 0.34;
    const bx = x0 + (w - bw) / 2;
    const by = y0 + font * 0.35;
    if (!ended) {
      roundRect(ctx, bx, by, bw, font * 0.32, font * 0.16);
      ctx.fillStyle = "#1a2028";
      ctx.fill();
      roundRect(ctx, bx, by, Math.max(0.01, bw * (1 - k)), font * 0.32, font * 0.16);
      ctx.fillStyle = k > 0.8 ? THEME.text : THEME.textDim;
      ctx.fill();
    } else {
      const [a, b] = f.counts;
      ctx.textAlign = "center";
      ctx.fillStyle = a > b ? THEME.player[0] : a < b ? THEME.player[1] : THEME.text;
      ctx.fillText(a > b ? "You win!" : a < b ? "Amber wins" : "Draw", x0 + w / 2, y0);
    }
  }
  ctx.restore();
}

function chevron(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  arrow: Arrow,
  dist: number,
  size: number,
  color: string,
  alpha: number,
): void {
  const [dx, dy] = VEC[arrow];
  const tipX = cx + dx * dist;
  const tipY = cy + dy * dist;
  const bx = tipX - dx * size;
  const by = tipY - dy * size;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.5, size * 0.38);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(bx - dy * size, by + dx * size);
  ctx.lineTo(tipX, tipY);
  ctx.lineTo(bx + dy * size, by - dx * size);
  ctx.stroke();
  ctx.restore();
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
