import { AI_PROFILES } from "@valen/ai";
import {
  type BoardComplexity,
  type Command,
  combinedTraversals,
  Dir,
  type Direction,
  PLATEAU_NAMES,
  plateau,
  remainingTicks,
  score,
} from "@valen/engine";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BRAND } from "./brand.js";
import { GameController, type MatchSetup } from "./game/controller.js";
import { renderBoard } from "./game/render.js";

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

const randomSeed = () => Math.floor(Math.random() * 1_000_000);

function readInitialSetup(): MatchSetup {
  const q = new URLSearchParams(window.location.search);
  const seed = Number(q.get("seed"));
  const complexity = q.get("board") as BoardComplexity | null;
  return {
    seed: Number.isFinite(seed) && seed > 0 ? seed : randomSeed(),
    complexity: complexity && ["beginner", "advanced", "expert"].includes(complexity) ? complexity : "beginner",
    difficulty: q.get("ai") ?? "novice",
    junctions: q.get("junctions") === "straight" ? "straight" : "stop",
  };
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false,
  );
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

export function App() {
  const game = useMemo(() => new GameController(readInitialSetup()), []);
  const [setup, setSetup] = useState<MatchSetup>(game.setup);
  const [, setFrame] = useState(0);
  const systemReduced = usePrefersReducedMotion();
  const [reducedMotion, setReducedMotion] = useState(systemReduced);
  const reducedRef = useRef(reducedMotion);
  reducedRef.current = reducedMotion;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  // Main loop: fixed-step simulation, render every frame, refresh HUD ~15x per second.
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let hudAccum = 0;
    const loop = (now: number) => {
      const dt = now - last;
      last = now;
      game.advance(dt);
      const canvas = canvasRef.current;
      const wrap = wrapRef.current;
      if (canvas && wrap) {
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
          renderBoard(ctx, game, size, { reducedMotion: reducedRef.current });
        }
      }
      hudAccum += dt;
      if (hudAccum > 66) {
        hudAccum = 0;
        setFrame((f) => (f + 1) % 1_000_000);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [game]);

  const send = useCallback((cmd: Command) => game.input(cmd), [game]);

  const startMatch = useCallback(
    (next: MatchSetup) => {
      setSetup(next);
      game.restart(next);
      const q = new URLSearchParams({
        seed: String(next.seed),
        board: next.complexity,
        ai: next.difficulty,
        junctions: next.junctions,
      });
      try {
        window.history.replaceState(null, "", `?${q}`);
      } catch {
        // Sandboxed frames may refuse URL changes; sharing the seed is a convenience only.
      }
    },
    [game],
  );
  const rematch = useCallback(() => startMatch({ ...game.setup }), [game, startMatch]);
  const newBoard = useCallback(() => startMatch({ ...game.setup, seed: randomSeed() }), [game, startMatch]);

  // Keyboard.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLSelectElement || e.target instanceof HTMLInputElement) return;
      const dir = KEY_DIRS[e.key];
      if (dir !== undefined) {
        e.preventDefault();
        send({ type: "move", dir });
      } else if (e.key === " ") {
        e.preventDefault();
        send({ type: "stop" });
      } else if (e.key === "p" || e.key === "P" || e.key === "Escape") {
        game.togglePause();
      } else if (e.key === "r" || e.key === "R") {
        rematch();
      } else if (e.key === "n" || e.key === "N") {
        newBoard();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [game, send, rematch, newBoard]);

  // Swipes on the board: broad gestures, never precise taps on cells (spec 11, 12.2).
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    swipe.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const st = swipe.current;
    if (!st || st.id !== e.pointerId) return;
    const dx = e.clientX - st.x;
    const dy = e.clientY - st.y;
    if (Math.hypot(dx, dy) < 24) return;
    const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? Dir.E : Dir.W) : dy > 0 ? Dir.S : Dir.N;
    send({ type: "move", dir });
    swipe.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  const onPointerUp = () => {
    swipe.current = null;
  };

  const s = game.state;
  const remaining = remainingTicks(s);
  const secondsLeft = remaining === null ? null : Math.ceil((remaining * s.rules.tickMs) / 1000);
  const cyan = score(s, 0);
  const amber = score(s, 1);
  const neutral = 100 - cyan - amber;
  const dom = s.dominance;
  const domFrac = dom.player === null ? 0 : dom.ticks / s.rules.dominanceTicks;
  const countdown = game.countdownMs > 0 ? Math.ceil(game.countdownMs / 800) : 0;
  const result = s.result;

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="wordmark">{BRAND.name.toUpperCase()}</span>
          <span className="tagline">{BRAND.tagline}</span>
        </div>
        <div className="mode">
          Micro · one panel · {setup.junctions === "straight" ? "keep-straight junctions (experimental)" : "prototype"}
        </div>
      </header>

      <section className="scoreboard" aria-live="polite">
        <div className="side cyan">
          <div className="label">{BRAND.players[0]} · You</div>
          <div className="score">{cyan.toFixed(1)}</div>
          <div className="sub">{s.counts[0]} squares</div>
        </div>
        <div className="clock">
          <div className="time">{secondsLeft === null ? "∞" : formatTime(secondsLeft)}</div>
          <div className="sub">
            Plateau {PLATEAU_NAMES[plateau(s)]} · {combinedTraversals(s).toLocaleString()} traversals
          </div>
        </div>
        <div className="side amber">
          <div className="label">
            {BRAND.players[1]} · {AI_PROFILES.find((p) => p.id === setup.difficulty)?.label ?? "AI"}
          </div>
          <div className="score">{amber.toFixed(1)}</div>
          <div className="sub">{s.counts[1]} squares</div>
        </div>
      </section>

      <div
        className="territory"
        role="img"
        aria-label={`Territory: Cyan ${cyan.toFixed(0)}%, Amber ${amber.toFixed(0)}%`}
      >
        <div className="seg cyan" style={{ width: `${cyan}%` }} />
        <div className="seg neutral" style={{ width: `${neutral}%` }} />
        <div className="seg amber" style={{ width: `${amber}%` }} />
        <div className="threshold" style={{ left: `${(100 * s.rules.dominanceCells) / s.owner.length}%` }} />
        <div className="threshold" style={{ right: `${(100 * s.rules.dominanceCells) / s.owner.length}%` }} />
      </div>
      <div className={`dominance ${dom.player === 0 ? "cyan" : dom.player === 1 ? "amber" : ""}`}>
        {dom.player === null ? (
          <span>
            Hold {s.rules.dominanceCells} of {s.owner.length} squares for{" "}
            {(s.rules.dominanceTicks * s.rules.tickMs) / 1000}s to win outright
          </span>
        ) : (
          <span>
            {BRAND.players[dom.player]} dominance {((dom.ticks * s.rules.tickMs) / 1000).toFixed(1)}s /{" "}
            {(s.rules.dominanceTicks * s.rules.tickMs) / 1000}s
            <span className="dombar">
              <span style={{ width: `${domFrac * 100}%` }} />
            </span>
          </span>
        )}
      </div>

      <main
        className="board-wrap"
        ref={wrapRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <canvas ref={canvasRef} className="board" aria-label="Game board" />
        {countdown > 0 && !result && (
          <div className="overlay soft">
            <div className="count">{countdown}</div>
            <div className="hint">Arrows / WASD or swipe to move · Space stops</div>
          </div>
        )}
        {game.paused && !result && (
          <div className="overlay">
            <div className="title">Paused</div>
            <button type="button" onClick={() => game.togglePause()}>
              Resume
            </button>
          </div>
        )}
        {result && (
          <div className="overlay">
            <div className={`title ${result.winner === 0 ? "cyan" : result.winner === 1 ? "amber" : ""}`}>
              {result.winner === null ? "Draw" : result.winner === 0 ? "Victory" : "Defeat"}
            </div>
            <div className="detail">
              {result.reason === "dominance"
                ? `${BRAND.players[result.winner ?? 0]} held decisive dominance`
                : result.reason === "time"
                  ? "Time expired"
                  : "Resignation"}{" "}
              · {((100 * result.counts[0]) / s.owner.length).toFixed(1)} –{" "}
              {((100 * result.counts[1]) / s.owner.length).toFixed(1)}
            </div>
            <div className="buttons">
              <button type="button" onClick={rematch}>
                Rematch (R)
              </button>
              <button type="button" onClick={newBoard}>
                New board (N)
              </button>
            </div>
          </div>
        )}
      </main>

      <nav className="dpad" aria-label="Movement controls">
        <button
          type="button"
          className="up"
          aria-label="Move north"
          onPointerDown={() => send({ type: "move", dir: Dir.N })}
        >
          ▲
        </button>
        <button
          type="button"
          className="left"
          aria-label="Move west"
          onPointerDown={() => send({ type: "move", dir: Dir.W })}
        >
          ◀
        </button>
        <button type="button" className="stop" aria-label="Stop" onPointerDown={() => send({ type: "stop" })}>
          ■
        </button>
        <button
          type="button"
          className="right"
          aria-label="Move east"
          onPointerDown={() => send({ type: "move", dir: Dir.E })}
        >
          ▶
        </button>
        <button
          type="button"
          className="down"
          aria-label="Move south"
          onPointerDown={() => send({ type: "move", dir: Dir.S })}
        >
          ▼
        </button>
      </nav>

      <section className="telemetry">
        <Stat label="Your traversals" value={s.stats[0].traversals} />
        <Stat label="Your commands" value={s.stats[0].commands} />
        <Stat label="Longest chain" value={s.stats[0].longestChain} />
        <Stat label="Collisions" value={s.stats[0].collisions} />
        <Stat label="AI traversals" value={s.stats[1].traversals} />
      </section>

      <section className="controls">
        <label>
          Opponent
          <select value={setup.difficulty} onChange={(e) => startMatch({ ...setup, difficulty: e.target.value })}>
            {AI_PROFILES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Board
          <select
            value={setup.complexity}
            onChange={(e) => startMatch({ ...setup, complexity: e.target.value as BoardComplexity })}
          >
            <option value="beginner">Beginner paths</option>
            <option value="advanced">Advanced paths</option>
            <option value="expert">Expert paths</option>
          </select>
        </label>
        <label>
          Junctions
          <select
            value={setup.junctions}
            onChange={(e) => startMatch({ ...setup, junctions: e.target.value as MatchSetup["junctions"] })}
          >
            <option value="stop">Stop and wait</option>
            <option value="straight">Keep straight (experimental)</option>
          </select>
        </label>
        <span className="seed">Board #{setup.seed}</span>
        <button type="button" onClick={rematch}>
          Restart
        </button>
        <button type="button" onClick={newBoard}>
          New board
        </button>
        <button type="button" onClick={() => game.togglePause()} disabled={!!result}>
          {game.paused ? "Resume" : "Pause"}
        </button>
        <button type="button" onClick={() => send({ type: "resign" })} disabled={!!result}>
          Resign
        </button>
        <label className="check">
          <input type="checkbox" checked={reducedMotion} onChange={(e) => setReducedMotion(e.target.checked)} />
          Reduced effects
        </label>
      </section>

      <footer className="help">
        Every square your piece passes through becomes yours. Pieces slide along paths and{" "}
        {setup.junctions === "straight" ? "carry straight through junctions" : "stop at junctions"}; press a direction
        early to take that turn at the next junction. The larger territory at the end of two minutes wins.
      </footer>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="stat">
      <div className="v">{value.toLocaleString()}</div>
      <div className="l">{label}</div>
    </div>
  );
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}
