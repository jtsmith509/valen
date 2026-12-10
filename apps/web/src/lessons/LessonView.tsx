import { BASICS, type BasicStep, DEMOS, LESSONS, type OptionForecast, timeUsed } from "@valen/coach";
import { type Command, Dir, type Direction } from "@valen/engine";
import { useEffect, useMemo, useRef, useState } from "react";
import { renderBoard } from "../game/render.js";
import { BasicsController } from "./basics-controller.js";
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
type Item =
  | { readonly kind: "basic"; readonly b: BasicStep }
  | { readonly kind: "lesson"; readonly l: (typeof LESSONS)[number] }
  | { readonly kind: "demo"; readonly d: (typeof DEMOS)[number] };

/** The whole path, in teaching order: the Basics, then attack and defence, then demos to watch. */
const ITEMS: readonly Item[] = [
  ...BASICS.map((b) => ({ kind: "basic" as const, b })),
  ...LESSONS.map((l) => ({ kind: "lesson" as const, l })),
  ...DEMOS.map((d) => ({ kind: "demo" as const, d })),
];
const CHAPTERS = [
  { kind: "basic", name: "Basics" },
  { kind: "lesson", name: "Attack and defence" },
  { kind: "demo", name: "Watch" },
] as const;
const itemTitle = (it: Item) => (it.kind === "basic" ? it.b.title : it.kind === "lesson" ? it.l.title : it.d.title);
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
 * Lessons screen. The Basics come first: one idea per step on a tiny board, one thing to do, no numbers. Then the
 * attack-and-defence lessons (turn-based: the game pauses at each of your decisions; the coach's play-outs are
 * shown on request), then demos to watch.
 */
export function LessonView({ onExit, reducedMotion }: { onExit: () => void; reducedMotion: boolean }) {
  const ctl = useMemo(() => new LessonController(), []);
  const basics = useMemo(() => new BasicsController(), []);
  const [index, setIndex] = useState(0);
  const [details, setDetails] = useState(false);
  /** Phones: the coach's full text and tools open as a sheet over the lower board (the board keeps its size). */
  const [coachOpen, setCoachOpenState] = useState(false);
  /** Open or close the coach sheet. While it is open the board keeps the size it had (the sheet leaves the flow). */
  const setCoachOpen = (open: boolean) => {
    const wrap = wrapRef.current;
    if (wrap) wrap.style.height = open ? `${wrap.clientHeight}px` : "";
    setCoachOpenState(open);
  };
  const [, setFrame] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const item = ITEMS[index] ?? (ITEMS[0] as Item);
  const itemRef = useRef(item);
  itemRef.current = item;

  // Start the chosen step, lesson or demo.
  useEffect(() => {
    const it = ITEMS[index];
    if (!it) return;
    if (it.kind === "basic") basics.start(it.b);
    else if (it.kind === "lesson") ctl.startLesson(it.l);
    else ctl.startDemo(it.d);
    setCoachOpen(false);
    setFrame((f) => f + 1);
  }, [ctl, basics, index]);

  const status = item.kind === "basic" ? basics.status : ctl.status;
  // When a step is done, the Next button takes the focus, so Enter (or a tap) moves on.
  useEffect(() => {
    if (status === "met") nextRef.current?.focus();
  }, [status]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let hud = 0;
    const loop = (now: number) => {
      const dt = now - last;
      last = now;
      const it = itemRef.current;
      const src = it.kind === "basic" ? (basics.run ? basics : null) : ctl.state ? ctl : null;
      src?.advance(dt);
      const canvas = canvasRef.current;
      const wrap = wrapRef.current;
      if (canvas && wrap && src) {
        const size = Math.floor(Math.min(wrap.clientWidth, wrap.clientHeight));
        const dpr = window.devicePixelRatio || 1;
        if (canvas.width !== size * dpr || canvas.height !== size * dpr) {
          canvas.width = size * dpr;
          canvas.height = size * dpr;
          canvas.style.width = `${size}px`;
          canvas.style.height = `${size}px`;
        }
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          if (it.kind === "basic") {
            renderBoard(ctx, basics, size, {
              reducedMotion,
              overlay: { stars: basics.run.sketch.marks.star.filter((c) => basics.state.owner[c] !== 0) },
              hidePieces: basics.run.sketch.amberHidden ? [1] : undefined,
            });
          } else {
            const c = detailsRef.current ? ctl.coach : null;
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
  }, [ctl, basics, reducedMotion]);
  const detailsRef = useRef(details);
  detailsRef.current = details;

  const input = (cmd: Command) => (itemRef.current.kind === "basic" ? basics.input(cmd) : ctl.input(cmd));
  const restart = () => (itemRef.current.kind === "basic" ? basics.restart() : ctl.restart());
  const goNext = () => setIndex((i) => Math.min(ITEMS.length - 1, i + 1));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLSelectElement || e.target instanceof HTMLInputElement) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target instanceof HTMLButtonElement && (e.key === " " || e.key === "Enter")) return;
      if (e.repeat) return;
      const basic = itemRef.current.kind === "basic";
      const dir = KEY_DIRS[e.key];
      if (dir !== undefined) {
        e.preventDefault();
        input({ type: "move", dir });
      } else if (e.key === " ") {
        e.preventDefault();
        input({ type: "stop" });
      } else if (e.key === "r" || e.key === "R") restart();
      else if (!basic && (e.key === "h" || e.key === "H")) ctl.showHint = true;
      else if (!basic && (e.key === "l" || e.key === "L")) ctl.setLive(!ctl.live);
      else if (!basic && (e.key === "p" || e.key === "P")) ctl.togglePause();
      else if (e.key === "Escape") {
        if (coachOpen) setCoachOpen(false);
        else onExit();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // A flick on the board moves that way (anchored at the touch point, like the match screen).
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
      input({ type: "move", dir: Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? Dir.E : Dir.W) : dy > 0 ? Dir.S : Dir.N });
    },
    onPointerUp: () => {
      swipe.current = null;
    },
    onPointerCancel: () => {
      swipe.current = null;
    },
  };

  const ready = item.kind === "basic" ? !!basics.run && basics.run.step === item.b : !!ctl.state;
  if (!ready) return null;
  const chapterItems = ITEMS.map((it, i) => ({ it, i })).filter(({ it }) => it.kind === item.kind);
  const stepNo = chapterItems.findIndex(({ i }) => i === index) + 1;
  const chapter = CHAPTERS.find((c) => c.kind === item.kind)?.name ?? "";
  const hasNext = index < ITEMS.length - 1;
  const nextLabel =
    ITEMS[index + 1]?.kind !== item.kind
      ? `Next: ${CHAPTERS.find((c) => c.kind === ITEMS[index + 1]?.kind)?.name}`
      : "Next step";

  return (
    <div className="app lessons">
      <div className="lesson-side">
        <header className="topbar">
          <div className="brand">
            <span className="wordmark">Lessons</span>
            <span className="tagline">{chapter}</span>
          </div>
          <button type="button" className="link" onClick={onExit}>
            Back to play
          </button>
        </header>

        <div className="lesson-nav">
          <nav className="chapters" aria-label="Chapters">
            {CHAPTERS.map((c) => (
              <button
                type="button"
                key={c.kind}
                className={c.kind === item.kind ? "current" : ""}
                onClick={() => setIndex(ITEMS.findIndex((it) => it.kind === c.kind))}
              >
                {c.name}
              </button>
            ))}
          </nav>
          <nav className="steps" aria-label={`${chapter} steps`}>
            {chapterItems.map(({ it, i }, n) => (
              <button
                type="button"
                key={`${it.kind}-${itemTitle(it)}`}
                className={i === index ? "current" : i < index ? "seen" : ""}
                onClick={() => setIndex(i)}
                aria-label={`${n + 1}. ${itemTitle(it)}`}
                title={itemTitle(it)}
              >
                {n + 1}
              </button>
            ))}
          </nav>
        </div>

        <section
          className={`coach-panel${coachOpen ? " open" : ""}${item.kind === "basic" ? " basic" : ""}`}
          aria-label="Coach"
        >
          {coachOpen && (
            <div className="coach-sheet-head">
              <span>Coach</span>
              <button type="button" className="link" onClick={() => setCoachOpen(false)}>
                Close
              </button>
            </div>
          )}
          {item.kind === "basic" ? (
            <BasicPanel basics={basics} stepNo={stepNo} total={chapterItems.length} />
          ) : (
            <TacticsPanel ctl={ctl} item={item} details={details} setDetails={setDetails} input={input} />
          )}
          {item.kind !== "basic" && !coachOpen && (
            <button type="button" className="link coach-more" onClick={() => setCoachOpen(true)}>
              More from the coach
            </button>
          )}
        </section>

        <div className="coach buttons-row">
          {status === "met" && hasNext && (
            <button type="button" className="next solid primary" ref={nextRef} onClick={goNext}>
              {nextLabel} →
            </button>
          )}
          {status === "failed" && (
            <button type="button" className="next solid primary" onClick={restart}>
              Try again
            </button>
          )}
          {item.kind === "lesson" && ctl.status === "pending" && (ctl.live || ctl.waiting) && (
            <button type="button" onClick={() => input({ type: "stop" })}>
              {ctl.live ? "■ Stop" : "■ Hold"}
              <span className="key-hint"> (Space)</span>
            </button>
          )}
          {item.kind === "lesson" && (
            <button type="button" onClick={() => ctl.setLive(!ctl.live)}>
              {ctl.live ? "Turn by turn" : "Play live"}
              <span className="key-hint"> (L)</span>
            </button>
          )}
          {status !== "failed" && (
            <button type="button" onClick={restart}>
              Start over<span className="key-hint"> (R)</span>
            </button>
          )}
          {item.kind !== "basic" && status === "pending" && hasNext && (
            <button type="button" onClick={goNext}>
              Skip
            </button>
          )}
        </div>
      </div>

      <main className="board-wrap" ref={wrapRef} tabIndex={-1} {...gesture}>
        <canvas ref={canvasRef} className="board" role="img" aria-label={`Lesson board: ${itemTitle(item)}`} />
      </main>
    </div>
  );
}

/** A Basics step: the idea, the one thing to do, and how it went. */
function BasicPanel({ basics, stepNo, total }: { basics: BasicsController; stepNo: number; total: number }) {
  const step = basics.run.step;
  const s = basics.state;
  const timed = step.durationTicks !== undefined;
  const all = Math.max(1, s.counts[0] + s.counts[1]);
  return (
    <section className="coach basics">
      <p className="step-count">
        Step {stepNo} of {total}
      </p>
      <h2>{step.title}</h2>
      <p className="say">{step.say}</p>
      {basics.status === "pending" && <p className="task">{step.task}</p>}
      {basics.status === "pending" && basics.waiting && (
        <p className="ask">Your turn: press an arrow key, or swipe on the board.</p>
      )}
      {timed && (
        <div className="race">
          <p className="race-label">
            <span className="cyan">
              You: {s.counts[0]} {s.counts[0] === 1 ? "square" : "squares"}
            </span>{" "}
            · <span className="amber">Amber: {s.counts[1]}</span>
          </p>
          <div className="race-bar" aria-hidden="true">
            <div className="you" style={{ width: `${(100 * s.counts[0]) / all}%` }} />
            <div className="amber" style={{ width: `${(100 * s.counts[1]) / all}%` }} />
          </div>
          <div className="time-bar" aria-hidden="true">
            <div style={{ width: `${100 * (1 - timeUsed(basics.run))}%` }} />
          </div>
        </div>
      )}
      {basics.status === "met" && <p className="result met">✓ {step.done}</p>}
      {basics.status === "failed" && <p className="result failed">{step.retry ?? "Not this time."}</p>}
    </section>
  );
}

/** An attack-and-defence lesson or a demo. The coach's numbers stay hidden until asked for. */
function TacticsPanel({
  ctl,
  item,
  details,
  setDetails,
  input,
}: {
  ctl: LessonController;
  item: Item;
  details: boolean;
  setDetails: (d: boolean) => void;
  input: (cmd: Command) => void;
}) {
  const lesson = item.kind === "lesson" ? item.l : null;
  const demo = item.kind === "demo" ? item.d : null;
  const s = ctl.state;
  const seconds = (t: number) => ((t * s.rules.tickMs) / 1000).toFixed(1);
  const choose = (o: OptionForecast) => input(o.choice === "stop" ? { type: "stop" } : { type: "move", dir: o.choice });
  return (
    <section className="coach">
      <h2>{lesson?.title ?? demo?.title}</h2>
      <p className={`say${lesson ? " extra" : ""}`}>{lesson?.intro ?? demo?.caption}</p>
      {lesson && ctl.status === "pending" && <p className="task">{lesson.task}</p>}
      {ctl.status === "met" && <p className="result met">✓ Done. That's the idea.</p>}
      {ctl.status === "failed" && <p className="result failed">Not this time. Try another way.</p>}
      {demo && s.result && (
        <p className="result">
          {s.result.winner === 0
            ? `Blue (${role(demo.cyan.profile)}) wins`
            : s.result.winner === 1
              ? `Amber (${role(demo.amber.profile)}) wins`
              : "Draw"}
        </p>
      )}
      {ctl.waiting && ctl.coach && (
        <>
          <p className="ask">Your turn. Which way?</p>
          {details ? (
            <>
              <p className="progress extra">
                What each way leads to over the next {seconds(FORECAST_TICKS)} s (lead {signed(ctl.marginGained)} so
                far, {seconds(ctl.ticksLeft)} s left):
              </p>
              <ul className="options extra">
                {ctl.coach.forecasts.map((o) => (
                  <li key={String(o.choice)}>
                    <button type="button" onClick={() => choose(o)}>
                      <strong>{o.choice === "stop" ? "■ Hold" : ARROWS[o.choice]}</strong> {optionLine(o)}
                      {` · ${o.meanGap} steps from Amber on average`}
                    </button>
                  </li>
                ))}
              </ul>
              <p className="legend extra">
                Dots: who reaches each square first (white: too close to call). Dashed amber: your squares Amber gets to
                first. Dashed blue: Amber's squares you get to first.
              </p>
            </>
          ) : null}
        </>
      )}
      {lesson && (ctl.showHint || ctl.status === "failed") && <p className="hint">Hint: {lesson.hint}</p>}
      {lesson && (
        <div className="buttons extra">
          {ctl.status === "pending" && !ctl.showHint && (
            <button type="button" onClick={() => (ctl.showHint = true)}>
              Hint (H)
            </button>
          )}
          <button type="button" onClick={() => setDetails(!details)}>
            {details ? "Hide the coach's numbers" : "Show the coach's numbers"}
          </button>
        </div>
      )}
    </section>
  );
}

/** The style a demo player stands for, in the words the lessons use. */
function role(profile: string): string {
  return profile === "raider-chase" ? "marker" : profile;
}
