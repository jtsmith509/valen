import { useEffect, useRef } from "react";
import { THEME } from "../theme.js";
import { drawScene } from "./draw.js";
import { DIAGRAM, MATCH_SCENE } from "./overview.js";
import type { Cell } from "./scenes.js";

/** The board, labelled: your piece, Amber, the paths, a junction and both territories. */
export function BoardDiagram() {
  const c = 40;
  const pad = 8;
  const w = DIAGRAM.width * c + pad * 2;
  const h = DIAGRAM.height * c + pad * 2;
  const at = ([x, y]: Cell) => ({ x: pad + (x + 0.5) * c, y: pad + (y + 0.5) * c });
  const has = (list: Cell[], [x, y]: Cell) => list.some(([a, b]) => a === x && b === y);
  const owner = (cell: Cell) => (has(DIAGRAM.blue, cell) ? 0 : has(DIAGRAM.amber, cell) ? 1 : -1);
  const tiles: Cell[] = [];
  for (let y = 0; y < DIAGRAM.height; y++) for (let x = 0; x < DIAGRAM.width; x++) tiles.push([x, y]);
  const j = at(DIAGRAM.junction);
  const b = at(DIAGRAM.bluePiece);
  const a = at(DIAGRAM.amberPiece);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="diagram-svg" aria-hidden="true">
      <rect
        x={pad / 2}
        y={pad / 2}
        width={w - pad}
        height={h - pad}
        rx={8}
        fill={THEME.panel}
        stroke={THEME.panelEdge}
      />
      {tiles.map((t) => {
        const o = owner(t);
        return (
          <rect
            key={`${t}`}
            x={pad + t[0] * c + 2.5}
            y={pad + t[1] * c + 2.5}
            width={c - 5}
            height={c - 5}
            rx={5}
            fill={o === -1 ? THEME.cellNeutral : THEME.playerSoft[o as 0 | 1]}
          />
        );
      })}
      {DIAGRAM.paths.map((line) => (
        <polyline
          key={`${line}`}
          points={line.map((p) => `${at(p).x},${at(p).y}`).join(" ")}
          fill="none"
          stroke={THEME.path}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      {DIAGRAM.paths.flatMap((line) =>
        line.slice(1).flatMap((p, i) => {
          const q = line[i] as Cell;
          const o = owner(p);
          if (o === -1 || o !== owner(q)) return [];
          return [
            <line
              key={`${p}-${q}`}
              x1={at(q).x}
              y1={at(q).y}
              x2={at(p).x}
              y2={at(p).y}
              stroke={THEME.playerPath[o as 0 | 1]}
              strokeWidth={5}
              strokeLinecap="round"
            />,
          ];
        }),
      )}
      <circle cx={j.x} cy={j.y} r={5} fill={THEME.pathJunction} />
      <circle cx={j.x} cy={j.y} r={13} fill="none" stroke={THEME.text} strokeWidth={1.5} strokeDasharray="3 2.5" />
      <circle cx={b.x} cy={b.y} r={11} fill={THEME.player[0]} />
      <circle cx={b.x} cy={b.y} r={4.5} fill="#f4fbff" />
      <circle cx={a.x} cy={a.y} r={11} fill={THEME.player[1]} />
      <circle cx={a.x} cy={a.y} r={4.5} fill="#f4fbff" />
    </svg>
  );
}

/** The match animation: one canvas looping MATCH_SCENE (a still frame under reduced motion). */
export function MatchAnimation({ reducedMotion }: { reducedMotion: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      const canvas = ref.current;
      if (canvas && canvas.clientWidth > 0 && canvas.clientHeight > 0) {
        const dpr = window.devicePixelRatio || 1;
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
        }
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          const t = reducedMotion ? MATCH_SCENE.stillMs : (now - t0) % MATCH_SCENE.durationMs;
          drawScene(ctx, MATCH_SCENE, t, w, h, reducedMotion);
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion]);
  return <canvas ref={ref} role="img" aria-label={`${MATCH_SCENE.title}. ${MATCH_SCENE.text}`} />;
}
