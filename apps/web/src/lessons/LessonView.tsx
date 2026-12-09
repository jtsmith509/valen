import { DEMOS, LESSONS, type OptionForecast } from "@valen/coach";
import { Dir, type Direction } from "@valen/engine";
import { useEffect, useMemo, useRef, useState } from "react";
import { renderBoard } from "../game/render.js";
import { FORECAST_TICKS, LessonController } from "./lesson-controller.js";

const KEY_DIRS: Record<string, Direction> = {
  ArrowUp: Dir.N,
  ArrowRight: Dir.E,
  ArrowDown: Dir.S,
  ArrowLeft: Dir.W,
  w: Dir.N,
  d: Dir.E,
  s: Dir.S,
  a: Dir.W,
  W: Dir.N,
  D: Dir.E,
  S: Dir.S,
  A: Dir.W,
};
const ARROWS: Record<number, string> = { [Dir.N]: "▲ North", [Dir.E]: "▶ East", [Dir.S]: "▼ South", [Dir.W]: "◀ West" };
const ITEMS = [
  ...LESSONS.map((l) => ({ kind: "lesson" as const, l })),
  ...DEMOS.map((d) => ({ kind: "demo" as const, d })),
];
const signed = (n: number) => (n > 0 ? `+${n}` : String(n));

/** One option's forecast in plain words, from the engine's play-out. */
function optionLine(o: OptionForecast): string {
  const parts: string[] = [];
  if (o.gained) parts.push(`${o.gained} new`);
  if (o.retaken) parts.push(`${o.retaken} retaken`);
  if (o.lost) parts.push(`${o.lost} lost`);
  return `${parts.join(", ") || "nothing changes hands"} → lead ${signed(o.margin)}`;
}

/**
 * Lessons screen: a list of lessons and demos, the board with the coach overlay, and the coach panel. Turn-based by
 * default: the game pauses at each of your decisions and the coach plays every option out on the real engine.
 */
export function LessonView({ onExit, reducedMotion }: { onExit: () => void; reducedMotion: boolean }) {
  const ctl = useMemo(() => new LessonController(), []);
  const [index, setIndex] = useState(0); // lessons first, then demos
  const [, setFrame] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const items = [
    ...LESSONS.map((l) => ({ kind: "lesson" as const, l })),
    ...DEMOS.map((d) => ({ kind: "demo" as const, d })),
  ];
  const item = items[index] ?? items[0];

  // Start the chosen lesson or demo (keyed by index: the item objects are rebuilt every render).
  useEffect(() => {
    const it = ITEMS[index];
    if (!it) return;
    if (it.kind === "lesson") ctl.startLesson(it.l);
    else ctl.startDemo(it.d);
    setFrame((f) => f + 1);
  }, [ctl, index]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let hud = 0;
    const loop = (now: number) => {
      const dt = now - last;
      last = now;
      if (ctl.state) ctl.advance(dt);
      const canvas = canvasRef.current;
      const wrap = wrapRef.current;
      if (canvas && wrap && ctl.state) {
        const size = Math.floor(Math.min(wrap.clientWidth, wrap.clientHeight));
        const dpr = window.devicePixelRatio || 1;
        if (canvas.width !== size * dpr) {
          canvas.width = size * dpr;
          canvas.height = size * dpr;
          canvas.style.width = `${size}px`;
          canvas.style.height = `${size}px`;
        }
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          const c = ctl.coach;
          const objective = ctl.lesson?.objective;
          renderBoard(ctx, ctl, size, {
            reducedMotion,
            overlay: {
              reach: c?.reach,
              exposed: c?.exposed,
              targets: c?.targets,
              marked: objective?.kind === "keepSquares" ? objective.cells : undefined,
            },
          });
        }
      }
      hud += dt;
      if (hud > 66) {
        hud = 0;
        setFrame((f) => (f + 1) % 1_000_000);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [ctl, reducedMotion]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLSelectElement || e.target instanceof HTMLInputElement) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target instanceof HTMLButtonElement && (e.key === " " || e.key === "Enter")) return;
      if (e.repeat) return;
      const dir = KEY_DIRS[e.key];
      if (dir !== undefined) {
        e.preventDefault();
        ctl.input({ type: "move", dir });
      } else if (e.key === " ") {
        e.preventDefault();
        ctl.input({ type: "stop" });
      } else if (e.key === "r" || e.key === "R") ctl.restart();
      else if (e.key === "h" || e.key === "H") ctl.showHint = true;
      else if (e.key === "l" || e.key === "L") ctl.setLive(!ctl.live);
      else if (e.key === "p" || e.key === "P") ctl.togglePause();
      else if (e.key === "Escape") onExit();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ctl, onExit]);

  // A flick on the board chooses that direction (anchored at the touch point, like the match screen).
  const swipe = useRef<{ x: number; y: number; id: number; done: boolean } | null>(null);
  const gesture = {
    onPointerDown: (e: React.PointerEvent) => {
      if (swipe.current || (e.target as HTMLElement).closest("button")) return;
      swipe.current = { x: e.clientX, y: e.clientY, id: e.pointerId, done: false };
    },
    onPointerMove: (e: React.PointerEvent) => {
      const st = swipe.current;
      if (!st || st.id !== e.pointerId || st.done) return;
      const dx = e.clientX - st.x;
      const dy = e.clientY - st.y;
      if (Math.hypot(dx, dy) < 24) return;
      st.done = true;
      ctl.input({ type: "move", dir: Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? Dir.E : Dir.W) : dy > 0 ? Dir.S : Dir.N });
    },
    onPointerUp: () => {
      swipe.current = null;
    },
    onPointerCancel: () => {
      swipe.current = null;
    },
  };

  if (!item || !ctl.state) return null;
  const lesson = item.kind === "lesson" ? item.l : null;
  const demo = item.kind === "demo" ? item.d : null;
  const s = ctl.state;
  const seconds = (t: number) => ((t * s.rules.tickMs) / 1000).toFixed(1);
  const choose = (o: OptionForecast) =>
    ctl.input(o.choice === "stop" ? { type: "stop" } : { type: "move", dir: o.choice });

  return (
    <div className="app lessons">
      <header className="topbar">
        <div className="brand">
          <span className="wordmark">LESSONS</span>
          <span className="tagline">Attack and defence</span>
        </div>
        <button type="button" onClick={onExit}>
          Back to play
        </button>
      </header>

      <nav className="lesson-list" aria-label="Lessons">
        {items.map((it, i) => (
          <button
            type="button"
            key={it.kind === "lesson" ? it.l.id : it.d.id}
            className={i === index ? "current" : ""}
            onClick={() => setIndex(i)}
          >
            {it.kind === "lesson" ? `${i + 1}. ${it.l.title}` : `Demo: ${it.d.title}`}
          </button>
        ))}
      </nav>

      <section className="coach">
        <h2>{lesson?.title ?? demo?.title}</h2>
        <p>{lesson?.intro ?? demo?.caption}</p>
        {lesson && <p className="task">{lesson.task}</p>}
        {lesson && ctl.status === "pending" && (
          <p className="progress">
            Lead {signed(ctl.marginGained)} since the start · {seconds(ctl.ticksLeft)} s left
          </p>
        )}
        {ctl.status === "met" && <p className="result met">Done. That's the idea.</p>}
        {ctl.status === "failed" && <p className="result failed">Not this time. Try another route (R).</p>}
        {demo && s.result && (
          <p className="result">
            {s.result.winner === 0
              ? `Cyan (${role(demo.cyan.profile)}) wins`
              : s.result.winner === 1
                ? `Amber (${role(demo.amber.profile)}) wins`
                : "Draw"}{" "}
            · {s.counts[0]} – {s.counts[1]} squares
          </p>
        )}
        {ctl.waiting && ctl.coach && (
          <>
            <p className="ask">Your move. What each choice leads to over the next {seconds(FORECAST_TICKS)} s:</p>
            <ul className="options">
              {ctl.coach.forecasts.map((o) => (
                <li key={String(o.choice)}>
                  <button type="button" onClick={() => choose(o)}>
                    <strong>{o.choice === "stop" ? "■ Hold" : ARROWS[o.choice]}</strong> {optionLine(o)}
                    {` · ${o.meanGap} steps from Amber on average`}
                  </button>
                </li>
              ))}
            </ul>
            <p className="legend">
              Dots: who reaches each square first (white: too close to call). Dashed amber: your squares Amber gets to
              first. Dashed cyan: Amber's squares you get to first. Few steps from Amber means you are marking its
              piece.
            </p>
          </>
        )}
        {lesson && (ctl.showHint || ctl.status === "failed") && <p className="hint">Hint: {lesson.hint}</p>}
        <div className="buttons">
          <button type="button" onClick={() => ctl.restart()}>
            Retry (R)
          </button>
          {lesson && (
            <button type="button" onClick={() => (ctl.showHint = true)}>
              Hint (H)
            </button>
          )}
          {lesson && (
            <button type="button" onClick={() => ctl.setLive(!ctl.live)}>
              {ctl.live ? "Turn by turn (L)" : "Play live (L)"}
            </button>
          )}
          {lesson && ctl.live && ctl.status === "pending" && (
            <button type="button" onClick={() => ctl.input({ type: "stop" })}>
              ■ Stop (Space)
            </button>
          )}
          {index < items.length - 1 && (
            <button type="button" onClick={() => setIndex(index + 1)}>
              Next
            </button>
          )}
        </div>
      </section>

      <main className="board-wrap" ref={wrapRef} tabIndex={-1} {...gesture}>
        <canvas
          ref={canvasRef}
          className="board"
          role="img"
          aria-label={`Lesson board: ${lesson?.title ?? demo?.title}`}
        />
      </main>
    </div>
  );
}

/** The style a demo player stands for, in the words the lessons use. */
function role(profile: string): string {
  return profile === "raider-chase" ? "marker" : profile;
}
