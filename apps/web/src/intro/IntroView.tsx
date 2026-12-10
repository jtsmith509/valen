import { useEffect, useRef, useState } from "react";
import { BRAND } from "../brand.js";
import { drawScene } from "./draw.js";
import { BoardDiagram, MatchAnimation } from "./Overview.js";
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
  onControls,
  reducedMotion,
  matchMinutes,
  matchInProgress = false,
  hidden,
  inert = false,
  onHiddenChange,
}: {
  onPlay: () => void;
  onLessons: () => void;
  /** Open the controls plate. */
  onControls: () => void;
  reducedMotion: boolean;
  /** The current match length in minutes, or null for no time limit. */
  matchMinutes: number | null;
  /** A match is under way behind this page: Play returns to it instead of starting a new one. */
  matchInProgress?: boolean;
  /** "Don't show this again" is ticked. */
  hidden: boolean;
  /** A dialog (the controls plate) is open over the page: nothing here takes focus or clicks. */
  inert?: boolean;
  onHiddenChange: (hidden: boolean) => void;
}) {
  const canvases = useRef<(HTMLCanvasElement | null)[]>([]);
  const playRef = useRef<HTMLButtonElement>(null);
  const single = useMediaQuery(ONE_AT_A_TIME);
  const [active, setActive] = useState(0);
  const stepStart = useRef(performance.now());
  /** Page 1 says what the game is (one diagram, one animation); page 2 shows the rules step by step. */
  const [page, setPage] = useState<1 | 2>(1);
  const nextRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    (page === 1 ? nextRef : playRef).current?.focus({ preventScroll: true });
    stepStart.current = performance.now();
  }, [page]);

  const show = (i: number) => {
    setActive((i + SCENES.length) % SCENES.length);
    stepStart.current = performance.now();
  };

  // One step at a time: move on after the step has played twice (not under reduced motion: the player taps on).
  useEffect(() => {
    if (!single || reducedMotion || page !== 2) return;
    const scene = SCENES[active];
    if (!scene) return;
    const id = window.setTimeout(() => show(active + 1), scene.durationMs * LOOPS_PER_STEP);
    return () => window.clearTimeout(id);
  }, [single, active, reducedMotion, page]);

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
  }, [reducedMotion, single, page]);

  const length =
    matchMinutes === null
      ? "Play as long as you like"
      : `Each match lasts ${matchMinutes === 1 ? "one minute" : `${matchMinutes} minutes`}`;
  const textOf = (scene: (typeof SCENES)[number]) =>
    matchMinutes === null && scene.untimedText ? scene.untimedText : scene.text;

  const hideBox = (
    <label className="intro-hide">
      <input type="checkbox" checked={hidden} onChange={(e) => onHiddenChange(e.target.checked)} />
      Don't show this again
    </label>
  );

  if (page === 1)
    return (
      <div className={`intro overview${single ? " single" : ""}`} inert={inert}>
        <header className="intro-top">
          <span className="wordmark">{BRAND.name}</span>
          <span className="tagline">Welcome</span>
        </header>

        <section className="intro-hero">
          <h1>Valen is a race for territory.</h1>
          <p>
            A quick game for two on a maze of paths. You are <span className="cyan">Blue</span>, your opponent is{" "}
            <span className="amber">Amber</span>. Move your piece to claim squares.{" "}
            {matchMinutes === null
              ? "Whoever owns more of the board wins."
              : "Whoever owns more of the board when time runs out wins."}
          </p>
        </section>

        <div className="overview-panels">
          <figure className="overview-panel">
            <div className="stage">
              <BoardDiagram />
            </div>
            <figcaption>
              <h2>The board</h2>
              <ul className="legend">
                <li>
                  <span className="key piece blue" /> Your piece
                </li>
                <li>
                  <span className="key piece amber" /> Amber's piece
                </li>
                <li>
                  <span className="key line" /> Paths you slide along
                </li>
                <li>
                  <span className="key ring" /> A junction: choose a way
                </li>
                <li>
                  <span className="key tile blue" /> Your squares
                </li>
                <li>
                  <span className="key tile amber" /> Amber's squares
                </li>
              </ul>
            </figcaption>
          </figure>
          <figure className="overview-panel">
            <div className="stage">
              <MatchAnimation reducedMotion={reducedMotion} />
            </div>
            <figcaption>
              <h2>A match</h2>
              <p>
                Both pieces race to claim squares.
                {matchMinutes === null
                  ? " The bigger territory wins."
                  : " When the clock runs out, the bigger territory wins."}
              </p>
            </figcaption>
          </figure>
        </div>

        <footer className="intro-end">
          <div className="intro-actions">
            <button type="button" className="primary" ref={nextRef} onClick={() => setPage(2)}>
              How to play →
            </button>
            <button type="button" onClick={onPlay}>
              {matchInProgress ? "Back to the match" : "Skip to Play"}
            </button>
          </div>
          {hideBox}
        </footer>
      </div>
    );

  return (
    <div className={`intro${single ? " single" : ""}`} inert={inert}>
      <header className="intro-top">
        <span className="wordmark">{BRAND.name}</span>
        <span className="tagline">How to play · 2 of 2</span>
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
          <button type="button" onClick={() => setPage(1)}>
            ← Back
          </button>
        </div>
        {hideBox}
        <p className="intro-keys">
          Arrow keys or WASD steer, Space stops. On a phone, hold a finger down and flick.{" "}
          <button type="button" className="link" onClick={onControls}>
            All controls
          </button>
        </p>
      </footer>
    </div>
  );
}
