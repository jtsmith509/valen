import { useEffect, useRef, useState } from "react";
import { BRAND } from "../brand.js";
import { drawScene } from "./draw.js";
import { SCENES } from "./scenes.js";

/** Below this width the steps are shown one at a time, so the page still fits the screen without scrolling. */
const ONE_AT_A_TIME = "(max-width: 760px)";
/** How long each step stays up when they are shown one at a time: two loops of its animation. */
const LOOPS_PER_STEP = 2;

function useMediaQuery(query: string): boolean {
  const [match, setMatch] = useState(() => window.matchMedia?.(query).matches ?? false);
  useEffect(() => {
    const mq = window.matchMedia?.(query);
    if (!mq) return;
    const on = () => setMatch(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return match;
}

/**
 * How to play: the splash screen shown on every visit until the player ticks "Don't show this again". Five small
 * animated boards, one rule each, then Play. It fits the screen without scrolling: side by side on wide screens,
 * one step at a time (advancing by itself) on narrow ones. It only illustrates the rules (docs/canonical-rules.md);
 * the scenes are scripted in scenes.ts.
 */
export function IntroView({
  onPlay,
  onLessons,
  reducedMotion,
  matchMinutes,
  matchInProgress = false,
  hidden,
  onHiddenChange,
}: {
  onPlay: () => void;
  onLessons: () => void;
  reducedMotion: boolean;
  /** The current match length in minutes, or null for no time limit. */
  matchMinutes: number | null;
  /** A match is under way behind this page: Play returns to it instead of starting a new one. */
  matchInProgress?: boolean;
  /** "Don't show this again" is ticked. */
  hidden: boolean;
  onHiddenChange: (hidden: boolean) => void;
}) {
  const canvases = useRef<(HTMLCanvasElement | null)[]>([]);
  const playRef = useRef<HTMLButtonElement>(null);
  const single = useMediaQuery(ONE_AT_A_TIME);
  const [active, setActive] = useState(0);
  const stepStart = useRef(performance.now());

  useEffect(() => {
    playRef.current?.focus({ preventScroll: true });
  }, []);

  const show = (i: number) => {
    setActive((i + SCENES.length) % SCENES.length);
    stepStart.current = performance.now();
  };

  // One step at a time: move on after the step has played twice (not under reduced motion: the player taps on).
  useEffect(() => {
    if (!single || reducedMotion) return;
    const scene = SCENES[active];
    if (!scene) return;
    const id = window.setTimeout(() => show(active + 1), scene.durationMs * LOOPS_PER_STEP);
    return () => window.clearTimeout(id);
  }, [single, active, reducedMotion]);

  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      const dpr = window.devicePixelRatio || 1;
      SCENES.forEach((scene, i) => {
        const canvas = canvases.current[i];
        if (!canvas) return;
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (w === 0 || h === 0) return; // hidden (another step is showing)
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
        }
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const start = single ? stepStart.current : t0;
        const t = reducedMotion ? scene.stillMs : (now - start) % scene.durationMs;
        drawScene(ctx, scene, t, w, h, reducedMotion);
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion, single]);

  const length =
    matchMinutes === null
      ? "Play as long as you like"
      : `Each match lasts ${matchMinutes === 1 ? "one minute" : `${matchMinutes} minutes`}`;
  const textOf = (scene: (typeof SCENES)[number]) =>
    matchMinutes === null && scene.untimedText ? scene.untimedText : scene.text;

  return (
    <div className={`intro${single ? " single" : ""}`}>
      <header className="intro-top">
        <span className="wordmark">{BRAND.name.toUpperCase()}</span>
        <span className="tagline">How to play</span>
      </header>

      <section className="intro-hero">
        <h1>
          Claim more of the board than <span className="amber">Amber</span>.
        </h1>
        <p>
          You are the <span className="cyan">blue</span> piece. Slide along the paths, claim squares and take back
          Amber's. {length}.
        </p>
      </section>

      <ol className="intro-steps">
        {SCENES.map((scene, i) => (
          <li
            key={scene.id}
            className={`intro-step${single && i !== active ? " off" : ""}`}
            aria-hidden={single && i !== active ? true : undefined}
          >
            <div className="stage">
              <canvas
                ref={(el) => {
                  canvases.current[i] = el;
                }}
                role="img"
                aria-label={`${scene.title}. ${textOf(scene)}`}
              />
            </div>
            <div className="intro-text">
              <span className="num" aria-hidden="true">
                {i + 1}
              </span>
              <div>
                <h2>{scene.title}</h2>
                <p>{textOf(scene)}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>

      {single && (
        <nav className="intro-dots" aria-label="Steps">
          <button type="button" aria-label="Previous step" onClick={() => show(active - 1)}>
            ◀
          </button>
          {SCENES.map((scene, i) => (
            <button
              key={scene.id}
              type="button"
              className={`dot${i === active ? " current" : ""}`}
              aria-label={`Step ${i + 1}: ${scene.title}`}
              aria-current={i === active ? "step" : undefined}
              onClick={() => show(i)}
            />
          ))}
          <button type="button" aria-label="Next step" onClick={() => show(active + 1)}>
            ▶
          </button>
        </nav>
      )}

      <footer className="intro-end">
        <div className="intro-actions">
          <button type="button" className="primary" ref={playRef} onClick={onPlay}>
            {matchInProgress ? "Back to the match" : "Play"}
          </button>
          <button type="button" onClick={onLessons}>
            Learn step by step
          </button>
        </div>
        <label className="intro-hide">
          <input type="checkbox" checked={hidden} onChange={(e) => onHiddenChange(e.target.checked)} />
          Don't show this again
        </label>
        <p className="intro-keys">Arrow keys or WASD steer, Space stops. On a phone, hold a finger down and flick.</p>
      </footer>
    </div>
  );
}
