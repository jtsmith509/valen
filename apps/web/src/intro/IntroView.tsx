import { useEffect, useRef } from "react";
import { BRAND } from "../brand.js";
import { drawScene } from "./draw.js";
import { SCENES } from "./scenes.js";

/**
 * How to play: the first screen a new player sees. Five small animated boards, one rule each, then Play. It only
 * illustrates the rules (docs/canonical-rules.md); the scenes are scripted in scenes.ts.
 */
export function IntroView({
  onPlay,
  onLessons,
  reducedMotion,
  matchMinutes,
}: {
  onPlay: () => void;
  onLessons: () => void;
  reducedMotion: boolean;
  /** The current match length in minutes, or null for no time limit. */
  matchMinutes: number | null;
}) {
  const canvases = useRef<(HTMLCanvasElement | null)[]>([]);
  const playRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    playRef.current?.focus({ preventScroll: true });
  }, []);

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
        if (w === 0 || h === 0) return;
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
        }
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const t = reducedMotion ? scene.stillMs : (now - t0) % scene.durationMs;
        drawScene(ctx, scene, t, w, h, reducedMotion);
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion]);

  const length =
    matchMinutes === null
      ? "Play as long as you like"
      : `Each match lasts ${matchMinutes === 1 ? "one minute" : `${matchMinutes} minutes`}`;

  return (
    <div className="intro">
      <header className="intro-top">
        <span className="wordmark">{BRAND.name.toUpperCase()}</span>
        <span className="tagline">{BRAND.tagline}</span>
      </header>

      <section className="intro-hero">
        <h1>
          Claim more of the board than <span className="amber">Amber</span>.
        </h1>
        <p>
          You are the <span className="cyan">cyan</span> piece. Slide along the paths, paint squares your colour and
          take back Amber's. {length}.
        </p>
        <div className="intro-actions">
          <button type="button" className="primary" ref={playRef} onClick={onPlay}>
            Play
          </button>
          <button type="button" onClick={onLessons}>
            Learn step by step
          </button>
        </div>
      </section>

      <ol className="intro-steps">
        {SCENES.map((scene, i) => (
          <li key={scene.id} className="intro-step">
            <canvas
              ref={(el) => {
                canvases.current[i] = el;
              }}
              role="img"
              aria-label={`${scene.title}. ${scene.text}`}
            />
            <div className="intro-text">
              <span className="num" aria-hidden="true">
                {i + 1}
              </span>
              <div>
                <h2>{scene.title}</h2>
                <p>{scene.text}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>

      <section className="intro-end">
        <button type="button" className="primary" onClick={onPlay}>
          Play
        </button>
        <p>
          Arrow keys or WASD steer, Space stops. On a phone, hold a finger down and flick. You can come back here any
          time from <strong>How to play</strong>.
        </p>
      </section>
    </div>
  );
}
