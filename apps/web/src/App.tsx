import { AI_PROFILES, resolveAiProfileId } from "@valen/ai";
import {
  type BoardComplexity,
  type Command,
  combinedTraversals,
  Dir,
  type Direction,
  exits,
  getRuleset,
  PLATEAU_NAMES,
  panelCount,
  panelOf,
  pieceOf,
  plateau,
  plateauCount,
  RULESETS,
  remainingTicks,
  traversalTicksNow,
  WITHDRAWN_RULESETS,
} from "@valen/engine";
import { AI_LEVEL_RATINGS } from "@valen/rating";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BRAND } from "./brand.js";
import { ControlsPlate } from "./controls/ControlsPlate.js";
import { CameraPreview } from "./game/CameraPreview.js";
import { CameraSteering } from "./game/camera.js";
import {
  DEFAULT_RULES,
  DEFAULT_TIME_LIMIT,
  defaultRulesFor,
  GameController,
  MAX_WEB_PANELS,
  type MatchSetup,
  MENU_RULES,
  parseSeed,
  parseTimeLimit,
  randomSeed,
  TIME_LIMITS,
  TWO_PANEL_MENU_RULES,
  TWO_PANEL_RULES,
  timeLimitParam,
  WAITING_CUE_MS,
} from "./game/controller.js";
import { firstPad, type PadMode, PadReader } from "./game/gamepad.js";
import {
  DEFAULT_GESTURE_OPTIONS,
  type GestureOptions,
  type Sensitivity,
  type StopGesture,
} from "./game/hand-gesture.js";
import { HANDOFF_RULES, HANDOFF_SEEN_KEY, handoffSteps } from "./game/handoff.js";
import {
  isLeftStop,
  LEFT_KEYS_STORAGE,
  LEFT_LAYOUTS,
  type LeftKeys,
  leftDir,
  parseLeftKeys,
} from "./game/left-hand.js";
import { boardAspect, renderBoard } from "./game/render.js";
import { resultScoreText } from "./game/score";
import { IntroView } from "./intro/IntroView.js";
import { LessonView } from "./lessons/LessonView.js";
import {
  HEARTBEAT_MS,
  type KeyValueStore,
  memoryStore,
  PracticeRatings,
  scoreOf,
  unratedReason,
} from "./rating/practice.js";
import { practiceTitle, RatingPanel, shownRating, signedChange } from "./rating/RatingPanel.js";

/** Arrow keys. The left-hand letters depend on the chosen layout (left-hand.ts). */
const KEY_DIRS: Record<string, Direction> = {
  ArrowUp: Dir.N,
  ArrowRight: Dir.E,
  ArrowDown: Dir.S,
  ArrowLeft: Dir.W,
};

/**
 * Two-panel mode: each hand steers one piece. Left hand: the chosen layout (WASD or ESDF), Space, Left Shift or the
 * layout's stop key stops. Right hand: arrows, Right Shift, Enter or Numpad 0 stops (plan 2026-12-multi-panel-arcade.md,
 * "Keyboard").
 */
function stopSlotForKey(e: KeyboardEvent, layout: LeftKeys): number | null {
  if (isLeftStop(layout, e)) return 0;
  if (e.key === "Shift" || e.key === "Enter" || e.code === "Numpad0") return 1;
  return null;
}
const SLOT_NAMES = ["left", "right"];

/** "two minutes", "90 seconds": a time limit in words. */
function formatLimit(seconds: number): string {
  const words = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  if (seconds % 60 === 0) {
    const m = seconds / 60;
    return `${words[m] ?? m} minute${m === 1 ? "" : "s"}`;
  }
  return `${seconds} seconds`;
}

type View = "intro" | "play" | "lessons";
const HIDE_INTRO_KEY = "valen.hideIntro";

/** This tab's id for practice ratings: kept across reloads of the tab, so a reload mid-match counts as leaving it. */
function tabId(): string {
  try {
    const known = window.sessionStorage.getItem("valen.tab");
    if (known) return known;
    const id = Math.random().toString(36).slice(2);
    window.sessionStorage.setItem("valen.tab", id);
    return id;
  } catch {
    return Math.random().toString(36).slice(2);
  }
}

/** Browser storage, or a store that keeps nothing where the browser refuses it (sandboxed frames, some privacy modes). */
function browserStore(): KeyValueStore {
  try {
    const ls = window.localStorage;
    ls.getItem("valen.probe");
    return ls;
  } catch {
    return memoryStore();
  }
}

/** "Don't show this again" was ticked on the How to play splash. */
function introHidden(): boolean {
  try {
    return window.localStorage.getItem(HIDE_INTRO_KEY) === "1";
  } catch {
    return false;
  }
}
function setIntroHidden(hidden: boolean): void {
  try {
    if (hidden) window.localStorage.setItem(HIDE_INTRO_KEY, "1");
    else window.localStorage.removeItem(HIDE_INTRO_KEY);
  } catch {
    // storage blocked: the choice lasts for this visit only
  }
}

const SEEN_CONTROLS_KEY = "valen.seenControls";

/** The controls plate has been shown and closed once on this device (it opens by itself before the first match). */
function controlsSeen(): boolean {
  try {
    return window.localStorage.getItem(SEEN_CONTROLS_KEY) === "1";
  } catch {
    return false;
  }
}
function setControlsSeen(): void {
  try {
    window.localStorage.setItem(SEEN_CONTROLS_KEY, "1");
  } catch {
    // storage blocked: the plate opens again on the next visit
  }
}

/**
 * The first screen: ?view= picks one; otherwise the How to play splash opens on every visit until "Don't show this
 * again" is ticked, except from a match link (one that names a board seed or a board style, as the address bar
 * does once a match has started), which goes straight to the match. Reloading mid-session deals a new board.
 */
function initialView(): View {
  const q = new URLSearchParams(window.location.search);
  const v = q.get("view");
  if (v === "lessons" || v === "intro" || v === "play") return v;
  if (q.has("seed") || q.has("board")) return "play";
  return introHidden() ? "play" : "intro";
}

/** A note for a link whose rules this build does not offer (withdrawn or unknown), or null. */
let linkNotice: string | null = null;

/** Query parameters for a setup. With `withBoard`, the link replays this exact board; without, it deals a new one. */
function setupParams(setup: MatchSetup, withBoard: boolean): URLSearchParams {
  const q = new URLSearchParams();
  if (withBoard) q.set("seed", String(setup.seed));
  q.set("board", setup.complexity);
  q.set("ai", setup.difficulty);
  q.set("time", timeLimitParam(setup.timeLimit));
  // Rules the player picked go in the link; otherwise the opponent's default applies when it is opened.
  if (setup.rulesChosen) q.set("rules", setup.rules);
  return q;
}

function readInitialSetup(): MatchSetup {
  const q = new URLSearchParams(window.location.search);
  const complexity = q.get("board") as BoardComplexity | null;
  const difficulty = q.has("ai") ? resolveAiProfileId(q.get("ai")) : "novice";
  let rules = q.get("rules") ?? (q.get("junctions") === "straight" ? "micro-straight@0.1.0" : null);
  if (rules !== null && (getRuleset(rules)?.panels ?? 1) > MAX_WEB_PANELS) {
    linkNotice = `The link's rules ${rules} need more panels than this version can show. Playing the default rules.`;
    rules = null;
  }
  if (rules !== null && !getRuleset(rules)) {
    // A withdrawn or unknown ruleset is not an explicit choice of other rules: say why, use the opponent default.
    const withdrawn = Object.hasOwn(WITHDRAWN_RULESETS, rules) ? WITHDRAWN_RULESETS[rules] : null;
    linkNotice = withdrawn
      ? `The link's rules ${rules} were withdrawn (${withdrawn.replace(/^withdrawn: /, "")}). Playing the default rules.`
      : `The link's rules ${rules} are not available in this version. Playing the default rules.`;
    rules = null;
  }
  return {
    seed: parseSeed(q.get("seed")) ?? randomSeed(),
    complexity: complexity && ["beginner", "advanced", "expert", "hubs"].includes(complexity) ? complexity : "beginner",
    difficulty,
    rules: rules ?? defaultRulesFor(difficulty),
    rulesChosen: rules !== null,
    timeLimit: (parseTimeLimit(q.get("time")) ?? { value: DEFAULT_TIME_LIMIT }).value,
  };
}

const RULE_LABELS: Record<string, string> = {
  "duo-easy@0.1.0": "Easiest: slower, pieces keep going at junctions",
  "duo-chain@0.1.0": "Easiest + chain up to four turns ahead",
  "duo-straight@0.1.0": "Pieces keep going at junctions, half speed",
  "duo-slow@0.1.0": "Slower (1 s to 240 ms per square)",
  "duo@0.2.0": "Half speed, ten plateaus",
  "duo@0.1.0": "Two panels, ten plateaus + fortified squares",
  "micro-ramp-fortify@0.1.0": "Ten plateaus + fortified squares",
  "micro-ramp@0.3.0": "Ten plateaus, faster every tenth of the game",
  "micro-ramp@0.2.0": "Slow start, speeding up to standard",
  "micro@0.1.0": "Standard speed throughout",
  "micro-slow-enclose@0.1.0": "Slower pieces + enclosure of neutral squares",
  "micro-slowqueue-enclose@0.1.0": "Slower pieces + two-turn queue + enclosure",
  "micro-rush@0.1.0": "Fast ramp: speeds up each plateau to full speed",
  "micro-rushqueue@0.1.0": "Fast ramp to full speed + two-turn queue",
  "micro-blitz@0.1.0": "Speeds up all game (180 → 60 ms) + two-turn queue",
  "micro-straight@0.1.0": "Keep straight at junctions",
  "micro-fortify@0.1.0": "Fortify held squares",
  "micro-shield@0.1.0": "Shield fresh claims",
  "micro-slowraid@0.1.0": "Slower on enemy ground",
  "micro-antisnowball@0.1.0": "All three anti-snowball rules",
  "micro-slow@0.1.0": "Slower pieces throughout (240 ms per square)",
  "micro-grace@0.2.0": "Grace pause at junctions",
  "micro-queue2@0.1.0": "Queue turns two junctions ahead",
  "micro-flow@0.2.0": "Grace pause + two-turn queue",
  "micro-pace160@0.1.0": "Pieces at 160 ms per square",
  "micro-pace180@0.1.0": "Pieces at 180 ms per square",
  "micro-pace200@0.1.0": "Pieces at 200 ms per square",
  "micro-slowqueue@0.1.0": "Slower pieces + two-turn queue",
  "micro-ramp@0.1.0": "Pieces speed up by plateau",
  "micro-supply@0.1.0": "Supply lines",
  "micro-supply-delay@0.1.0": "Supply lines, 1 s to relink",
  "micro-supply-piece@0.1.0": "Supply lines to home or piece",
  "micro-trail@0.1.0": "Open trails (cut trail goes neutral)",
  "micro-trail-revert@0.1.0": "Open trails (cut trail reverts)",
  "micro-trail-steal@0.1.0": "Open trails (cutter takes the trail)",
  "micro-enclose@0.1.0": "Enclosure of neutral squares",
  "micro-enclose-all@0.1.0": "Enclosure of any squares",
  "micro-control-pass@0.1.0": "Control strength from passes (locks fade)",
  "micro-control-hold@0.1.0": "Control strength from passes and time held",
  "micro-control-presence@0.1.0": "Control strength from passes and time nearby",
};

const DIR_NAMES: Record<Direction, string> = { [Dir.N]: "north", [Dir.E]: "east", [Dir.S]: "south", [Dir.W]: "west" };

/**
 * On-screen touch controls: an anchored swipe pad (the default), the button pad, or none.
 * Stored as "swipe" | "on" (buttons, the original value) | "off".
 */
type TouchControls = "swipe" | "buttons" | "off";
function useTouchControlsSetting(): [TouchControls, (v: TouchControls) => void] {
  const [mode, setMode] = useState<TouchControls>(() => {
    try {
      const v = window.localStorage.getItem("valen.touchpad");
      return v === "on" ? "buttons" : v === "off" ? "off" : "swipe";
    } catch {
      return "swipe";
    }
  });
  const update = (v: TouchControls) => {
    setMode(v);
    try {
      window.localStorage.setItem("valen.touchpad", v === "buttons" ? "on" : v);
    } catch {
      // Storage may be unavailable in sandboxed frames; the setting then lasts for this visit.
    }
  };
  return [mode, update];
}

/** The left-hand key layout (left-hand.ts), kept per device. */
function useLeftKeysSetting(): [LeftKeys, (v: LeftKeys) => void] {
  const [layout, setLayout] = useState<LeftKeys>(() => {
    try {
      return parseLeftKeys(window.localStorage.getItem(LEFT_KEYS_STORAGE));
    } catch {
      return "wasd";
    }
  });
  const update = (v: LeftKeys) => {
    setLayout(v);
    try {
      window.localStorage.setItem(LEFT_KEYS_STORAGE, v);
    } catch {
      // Storage may be unavailable in sandboxed frames; the setting then lasts for this visit.
    }
  };
  return [layout, update];
}

/** Two-panel gamepad mode (gamepad.ts): one stick per board, or bumpers switch boards. Kept per device. */
const PAD_MODE_KEY = "valen.padMode";
function usePadModeSetting(): [PadMode, (v: PadMode) => void] {
  const [mode, setMode] = useState<PadMode>(() => {
    try {
      return window.localStorage.getItem(PAD_MODE_KEY) === "switch" ? "switch" : "split";
    } catch {
      return "split";
    }
  });
  const update = (v: PadMode) => {
    setMode(v);
    try {
      window.localStorage.setItem(PAD_MODE_KEY, v);
    } catch {
      // Storage may be unavailable in sandboxed frames; the setting then lasts for this visit.
    }
  };
  return [mode, update];
}

/** Camera steering's stop shape and flick size (hand-gesture.ts), kept per device. On/off is not kept: the camera
 * starts only when the player turns it on in this visit. */
const CAMERA_OPTIONS_KEY = "valen.cameraGestures";
function useCameraOptionsSetting(): [GestureOptions, (v: GestureOptions) => void] {
  const [opts, setOpts] = useState<GestureOptions>(() => {
    try {
      const v = JSON.parse(window.localStorage.getItem(CAMERA_OPTIONS_KEY) ?? "{}") as Partial<GestureOptions>;
      return {
        stop: v.stop === "pinch" ? "pinch" : "palm",
        sensitivity: v.sensitivity === "small" || v.sensitivity === "big" ? v.sensitivity : "normal",
      };
    } catch {
      return DEFAULT_GESTURE_OPTIONS;
    }
  });
  const update = (v: GestureOptions) => {
    setOpts(v);
    try {
      window.localStorage.setItem(CAMERA_OPTIONS_KEY, JSON.stringify(v));
    } catch {
      // Storage may be unavailable in sandboxed frames; the setting then lasts for this visit.
    }
  };
  return [opts, update];
}
const TURN_WORDS: Record<Direction, string> = { [Dir.N]: "Up", [Dir.E]: "Right", [Dir.S]: "Down", [Dir.W]: "Left" };

/** Anchored swipe: distance from where the finger landed that counts as a flick, and the re-arm zone. */
const STICK_TRIGGER_PX = 26;
const STICK_REARM_PX = 12;
/** Under a direction change while held, the new axis must clearly dominate (avoids flicker on diagonals). */
const STICK_HYSTERESIS = 1.3;

/** Activate a control without leaving keyboard focus on it after a mouse or touch press. */
const pressed = (fn: () => void) => (e: React.MouseEvent<HTMLElement>) => {
  fn();
  if (e.detail > 0) e.currentTarget.blur();
};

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

/** Wide landscape screens put the pad, the match stats and the rules beside the board. */
const WIDE_LAYOUT = "(min-width: 1000px) and (min-aspect-ratio: 5/4)";
/** Phones held upright: two panels ask to be turned sideways (matches the .rotate-note rule in styles.css). */
const PORTRAIT_PHONE = "(orientation: portrait) and (max-width: 700px)";
/** How long the "Speed up" cue stays under the clock. */
const SPEED_CUE_MS = 1600;

function useMediaQuery(query: string): boolean {
  const [match, setMatch] = useState(() => window.matchMedia?.(query).matches ?? false);
  useEffect(() => {
    const mq = window.matchMedia?.(query);
    if (!mq) return;
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return match;
}

/** The Valen mark: two paths meeting at a junction, Blue's and Amber's (the favicon's drawing). */
function Mark() {
  return (
    <svg className="mark" viewBox="4 6 24 20" aria-hidden="true">
      <path
        d="M7 9h9v7h9"
        fill="none"
        stroke="var(--blue)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M25 23h-9v-7"
        fill="none"
        stroke="var(--amber)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="16" r="2.6" fill="#f4fbff" />
    </svg>
  );
}

export function App() {
  const game = useMemo(() => new GameController(readInitialSetup()), []);
  /** Practice ratings against the AI ladder (decision 0033), kept in this browser. */
  const ratings = useMemo(() => new PracticeRatings(browserStore(), DEFAULT_RULES, undefined, tabId()), []);
  // Timers keep running in a hidden tab, so its match in progress is not taken for a closed tab's.
  useEffect(() => {
    const t = window.setInterval(() => ratings.heartbeat(), HEARTBEAT_MS);
    return () => window.clearInterval(t);
  }, [ratings]);
  const [notice, setNotice] = useState<string | null>(linkNotice);
  const [setup, setSetup] = useState<MatchSetup>(game.setup);
  // A board link plays its board once: drop the seed from the address so a reload deals a new board (decision 0019).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (!q.has("seed")) return;
    const next = setupParams(game.setup, false);
    const view = q.get("view");
    if (view) next.set("view", view);
    try {
      window.history.replaceState(null, "", `?${next}`);
    } catch {
      // Sandboxed frames may refuse URL changes; the address is a convenience only.
    }
  }, [game]);
  const [frame, setFrame] = useState(0);
  /** The handoff drill (game/handoff.ts): its step, and the match to go back to afterwards. */
  const [drill, setDrill] = useState<{ step: number; back: MatchSetup; start: readonly number[] } | null>(null);
  const systemReduced = usePrefersReducedMotion();
  // Follows the system setting, including live changes, until the player sets it here.
  const [reducedOverride, setReducedOverride] = useState<boolean | null>(null);
  const reducedMotion = reducedOverride ?? systemReduced;
  const reducedRef = useRef(reducedMotion);
  reducedRef.current = reducedMotion;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const appRef = useRef<HTMLDivElement>(null);
  const wide = useMediaQuery(WIDE_LAYOUT);
  const portraitPhone = useMediaQuery(PORTRAIT_PHONE);
  const portraitRef = useRef(portraitPhone);
  portraitRef.current = portraitPhone;
  /** Until when (performance.now) the "Speed up" cue shows, and the piece speed it last saw. */
  const speedCueUntil = useRef(0);
  const lastPace = useRef<{ tick: number; ticks: number } | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>(initialView);
  const [hideIntro, setHideIntro] = useState(introHidden);
  const viewRef = useRef(view);
  viewRef.current = view;
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsRef = useRef(settingsOpen);
  settingsRef.current = settingsOpen;
  /** Whether opening Settings paused a running match (so closing it resumes the match). */
  const pausedForSettings = useRef(false);
  /** The controls plate is open. */
  const [controls, setControls] = useState(false);
  const controlsRef = useRef(controls);
  controlsRef.current = controls;
  const pausedForControls = useRef(false);

  // Main loop: fixed-step simulation, render every frame, refresh HUD ~15x per second.
  useEffect(() => {
    const padReader = new PadReader();
    let padConnected = false;
    let raf = 0;
    let last = performance.now();
    let hudAccum = 0;
    const loop = (now: number) => {
      const dt = now - last;
      last = now;
      // Two panels on an upright phone: the match holds while the "turn your phone" note covers it, checked every
      // frame so nothing (a new match, closing Settings) can run it underneath the note (Codex review).
      if (portraitRef.current && panelCount(game.state.board) > 1) game.pauseForBackground();
      if (viewRef.current === "play") {
        // Gamepad steering (decision 0027), while the match screen has the player's attention.
        // The pad is read even while a panel is open, so a button still held when it closes (Start closes the
        // controls plate) is not taken as a new press; only its commands are dropped.
        const pad = firstPad();
        padConnected = pad !== null;
        if (pad) {
          const input = padReader.read(pad, panelCount(game.state.board) > 1, padModeRef.current);
          if (!settingsRef.current && !controlsRef.current) {
            for (const cmd of input.commands) game.input(cmd);
            if (input.pause) game.togglePause();
          }
        } else padReader.reset();
        game.advance(dt); // the lessons screen runs its own clock
      }
      const res = game.state.result;
      ratings.observe({
        id: game.matchId,
        opponent: game.setup.difficulty,
        rules: game.setup.rules,
        started: game.state.tick > 0,
        score: res ? scoreOf(res.winner) : null,
        ...(res && { reason: res.reason }),
      });
      if (ratings.forfeit?.entry) {
        const e = ratings.forfeit.entry;
        ratings.forfeit = null;
        setNotice(
          `Your last rated match was left unfinished, so it counts as a loss: practice rating ${shownRating(e.before)} → ${shownRating(e.after)}.`,
        );
      }
      const canvas = canvasRef.current;
      const wrap = wrapRef.current;
      if (canvas && wrap) {
        // One panel is square; two panels side by side are about twice as wide as tall.
        const aspect = boardAspect(game.state.board);
        const w = Math.floor(Math.min(wrap.clientWidth, wrap.clientHeight * aspect));
        const h = Math.floor(w / aspect);
        const dpr = window.devicePixelRatio || 1;
        if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
          canvas.width = w * dpr;
          canvas.height = h * dpr;
          canvas.style.width = `${w}px`;
          canvas.style.height = `${h}px`;
          // The score strip and the match buttons line up with the board's edges.
          appRef.current?.style.setProperty("--board", `${w}px`);
          appRef.current?.style.setProperty("--board-h", `${h}px`);
        }
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          const st = game.state;
          const live = !st.result && !game.paused && game.countdownMs === 0;
          // Two panels: a piece of yours left standing still needs you (pulse and lit panel edge).
          const waiting =
            live && panelCount(st.board) > 1
              ? st.pieces.filter((pc) => pc.owner === 0 && game.stoppedMs(pc.id) >= WAITING_CUE_MS).map((pc) => pc.id)
              : [];
          // Switch-boards gamepad mode: frame the board the sticks steer, while a gamepad is connected.
          const selectedPanel =
            padConnected && padModeRef.current === "switch" && panelCount(st.board) > 1
              ? padReader.selected
              : undefined;
          renderBoard(ctx, game, { w, h }, { reducedMotion: reducedRef.current, waiting, selectedPanel });
        }
      }
      // "Speed up": the pieces just got faster (a new plateau under a speed ramp), in a running match.
      const st = game.state;
      const pace = { tick: st.tick, ticks: traversalTicksNow(st) };
      const prev = lastPace.current;
      if (prev && pace.tick > prev.tick && pace.ticks < prev.ticks) speedCueUntil.current = now + SPEED_CUE_MS;
      if (prev && pace.tick < prev.tick) speedCueUntil.current = 0; // a new match
      lastPace.current = pace;
      hudAccum += dt;
      if (hudAccum > 66) {
        hudAccum = 0;
        setFrame((f) => (f + 1) % 1_000_000);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [game, ratings]);

  // Pause when the page is hidden instead of letting the clock skew (tab switch, phone lock).
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) game.pauseForBackground();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [game]);

  const send = useCallback((cmd: Command) => game.input(cmd), [game]);
  const [touchControls, setTouchControls] = useTouchControlsSetting();
  const [leftKeys, setLeftKeys] = useLeftKeysSetting();
  const leftKeysRef = useRef(leftKeys);
  leftKeysRef.current = leftKeys;
  const [padMode, setPadMode] = usePadModeSetting();
  const padModeRef = useRef(padMode);
  padModeRef.current = padMode;

  // Camera hand steering (prototype, decision 0031): off until turned on in Settings, which asks for the camera.
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraOptions, setCameraOptions] = useCameraOptionsSetting();
  const [, setCameraStatus] = useState(0);
  const lastCameraTurn = useRef("");
  const camera = useMemo(
    () =>
      new CameraSteering(
        (slot, e) => {
          const label = e.type === "stop" ? "Stop" : TURN_WORDS[e.dir];
          lastCameraTurn.current = panelCount(game.state.board) > 1 ? `${SLOT_NAMES[slot]}: ${label}` : label;
          if (viewRef.current !== "play" || settingsRef.current || controlsRef.current) return;
          const cmd: Command = e.type === "stop" ? { type: "stop" } : { type: "move", dir: e.dir };
          game.input(panelCount(game.state.board) > 1 ? { ...cmd, piece: slot } : cmd);
        },
        () => setCameraStatus((n) => n + 1),
      ),
    [game],
  );
  useEffect(() => () => camera.stop(), [camera]);
  useEffect(() => camera.setOptions(cameraOptions), [camera, cameraOptions]);
  const switchCamera = (on: boolean) => {
    setCameraOn(on);
    if (on) void camera.start(cameraOptions);
    else camera.stop();
  };

  const startMatch = useCallback(
    (next: MatchSetup) => {
      try {
        game.restart(next);
      } catch (e) {
        console.error("could not start that board", e);
        return;
      }
      swipes.current.clear();
      setDrill(null); // any new match ends the drill; the drill sets itself again after starting its own
      const used = game.setup; // the board and opponent actually in play
      setSetup(used);
      // The address keeps the player's settings but not the board, so reloading the page deals a fresh random
      // board (decision 0019). The settings panel links to this exact board for sharing.
      try {
        window.history.replaceState(null, "", `?${setupParams(used, false)}`);
      } catch {
        // Sandboxed frames may refuse URL changes; the address is a convenience only.
      }
    },
    [game],
  );
  // After choosing from a settings menu with the mouse or touch, hand focus back to the board so the movement
  // keys work at once. Keyboard use of the menu keeps native focus behaviour.
  const pointerChoice = useRef(false);
  const settingProps = {
    onPointerDown: () => {
      pointerChoice.current = true;
    },
    onKeyDown: () => {
      pointerChoice.current = false;
    },
  };
  /** After a menu choice. `restarted`: the choice started a new match (Touch, for one, does not). */
  const afterSetting = (restarted = true) => {
    if (settingsRef.current) {
      // A new match started behind the open panel: hold it (countdown included) until the panel closes. A choice
      // that leaves the match alone keeps the pause state it had when the panel opened.
      if (restarted) {
        game.pauseForBackground();
        pausedForSettings.current = game.paused;
      }
      pointerChoice.current = false;
      return;
    }
    if (pointerChoice.current) wrapRef.current?.focus({ preventScroll: true });
    pointerChoice.current = false;
  };
  const rematch = useCallback(() => startMatch({ ...game.setup }), [game, startMatch]);

  // The handoff drill: a practice match (Amber idle) on chain rules, one step at a time.
  const startDrill = useCallback(
    (back: MatchSetup) => {
      startMatch({ ...back, rules: HANDOFF_RULES, rulesChosen: true, timeLimit: 300 });
      game.practice = true;
      setDrill({ step: 0, back, start: [...game.moves] });
    },
    [game, startMatch],
  );
  const endDrill = useCallback(
    (back: MatchSetup) => {
      try {
        window.localStorage.setItem(HANDOFF_SEEN_KEY, "1");
      } catch {
        // Storage may be unavailable; the drill then offers itself again next visit.
      }
      startMatch(back);
    },
    [startMatch],
  );
  const drillSteps = useMemo(() => handoffSteps(leftKeys), [leftKeys]);
  useEffect(() => {
    if (!drill || drill.step >= drillSteps.length) return;
    const fresh = {
      left: (game.moves[0] ?? 0) > (drill.start[0] ?? 0),
      right: (game.moves[1] ?? 0) > (drill.start[1] ?? 0),
    };
    if (drillSteps[drill.step]?.done(game.state, fresh))
      setDrill({ ...drill, step: drill.step + 1, start: [...game.moves] });
  }, [frame, drill, drillSteps, game]);
  const openSettings = () => {
    pausedForSettings.current = !game.paused && !game.state.result;
    game.pauseForBackground();
    setSettingsOpen(true);
  };
  const closeSettings = () => {
    // Resume only a match that Settings paused; a setting that started a new match is already running.
    if (pausedForSettings.current && game.paused) game.togglePause();
    pausedForSettings.current = false;
    setSettingsOpen(false);
    // The app is inert until the panel has gone, so focus the board on the next frame.
    requestAnimationFrame(() => wrapRef.current?.focus({ preventScroll: true }));
  };
  const closeSettingsRef = useRef(closeSettings);
  closeSettingsRef.current = closeSettings;
  const firstSetting = useRef<HTMLSelectElement>(null);
  useEffect(() => {
    if (settingsOpen) firstSetting.current?.focus();
  }, [settingsOpen]);
  const newBoard = useCallback(() => startMatch({ ...game.setup, seed: randomSeed() }), [game, startMatch]);

  // The controls plate. It opens by itself the first time the match screen shows, holding the match (countdown
  // included) until it closes, and from the Controls link at any time.
  const openControls = useCallback(() => {
    if (viewRef.current === "play") {
      pausedForControls.current = !game.paused && !game.state.result;
      game.pauseForBackground();
    }
    setControls(true);
  }, [game]);
  const closeControls = () => {
    setControlsSeen();
    if (pausedForControls.current && game.paused) game.togglePause();
    pausedForControls.current = false;
    setControls(false);
    if (viewRef.current === "play") requestAnimationFrame(() => wrapRef.current?.focus({ preventScroll: true }));
  };
  useEffect(() => {
    if (view === "play" && !controlsSeen() && !controlsRef.current) openControls();
  }, [view, openControls]);

  // Keyboard.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (viewRef.current !== "play") return; // the lessons screen has its own keys
      if (controlsRef.current) return; // the controls plate has its own keys
      if (settingsRef.current) {
        // The settings panel is open: Escape closes it; the game keys wait until it is closed.
        if (e.key === "Escape") closeSettingsRef.current();
        return;
      }
      if (e.target instanceof HTMLSelectElement || e.target instanceof HTMLInputElement) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      // Space and Enter on a focused button activate that button, as usual, but only on the first press:
      // a held Enter would otherwise re-click it with every operating-system repeat (pause, then resume).
      if (e.target instanceof HTMLButtonElement && (e.key === " " || e.key === "Enter")) {
        if (e.repeat) e.preventDefault();
        return;
      }
      // Movement is edge-triggered: operating-system key repeat must not re-queue turns or toggle
      // pause/restart/new board, so repeats are swallowed.
      const twoPanels = panelCount(game.state.board) > 1;
      const layout = leftKeysRef.current;
      const left = leftDir(layout, e.key);
      const dir = KEY_DIRS[e.key] ?? left;
      const stopSlot = twoPanels ? stopSlotForKey(e, layout) : isLeftStop(layout, e) ? 0 : null;
      if (e.repeat) {
        if (dir !== undefined || stopSlot !== null) e.preventDefault();
        return;
      }
      if (dir !== undefined) {
        e.preventDefault();
        // Two panels: the left-hand letters steer the left piece, the arrows the right one. One panel: both steer it.
        send(twoPanels ? { type: "move", dir, piece: left !== undefined ? 0 : 1 } : { type: "move", dir });
      } else if (stopSlot !== null) {
        e.preventDefault();
        send(twoPanels ? { type: "stop", piece: stopSlot } : { type: "stop" });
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

  // Anchored swipes, on the board and on the swipe pad: broad gestures, never precise taps on cells (spec 11,
  // 12.2). The point where the finger lands is the centre of a virtual joystick and stays put. Moving the
  // finger away from it, up, down, left or right, sends that direction once; moving to another direction
  // while still holding sends that one; coming back near the centre re-arms, so the same direction can be
  // flicked again without lifting. One pointer owns the gesture; other fingers are ignored. A tap on the
  // swipe pad (no flick) is a stop.
  //
  // Two panels: one gesture per thumb. Each finger is tracked by its pointer id and steers the piece of the half
  // where it landed (left or right of the board's middle, or the pad it is on), even if it drifts across.
  const swipes = useRef(
    new Map<number, { x: number; y: number; dir: Direction | null; moved: boolean; slot: number | null }>(),
  );
  const slotFor = (e: React.PointerEvent<HTMLElement>): number | null => {
    if (panelCount(game.state.board) < 2) return null;
    const fixed = e.currentTarget.dataset.slot;
    if (fixed !== undefined) return Number(fixed);
    const r = (canvasRef.current ?? e.currentTarget).getBoundingClientRect();
    return e.clientX < r.left + r.width / 2 ? 0 : 1;
  };
  const withSlot = (cmd: Command, slot: number | null): Command =>
    slot === null || cmd.type === "resign" ? cmd : { ...cmd, piece: slot };
  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    const slot = slotFor(e);
    // One panel: one finger owns the gesture, other fingers are ignored. Two panels: one finger per piece.
    for (const st of swipes.current.values()) if (slot === null || st.slot === slot) return;
    if ((e.target as HTMLElement).closest("button")) return; // overlay buttons keep normal clicks
    if (e.pointerType === "mouse" && e.button !== 0) return;
    swipes.current.set(e.pointerId, { x: e.clientX, y: e.clientY, dir: null, moved: false, slot });
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Capture is best effort (unsupported pointer types).
    }
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const st = swipes.current.get(e.pointerId);
    if (!st) return;
    const dx = e.clientX - st.x;
    const dy = e.clientY - st.y;
    const r = Math.hypot(dx, dy);
    if (r < STICK_REARM_PX) {
      st.dir = null;
      return;
    }
    if (r < STICK_TRIGGER_PX) return;
    st.moved = true;
    const ax = Math.abs(dx);
    const ay = Math.abs(dy);
    const dir = ax > ay ? (dx > 0 ? Dir.E : Dir.W) : dy > 0 ? Dir.S : Dir.N;
    if (dir === st.dir) return;
    if (st.dir !== null && Math.max(ax, ay) < STICK_HYSTERESIS * Math.min(ax, ay)) return;
    st.dir = dir;
    send(withSlot({ type: "move", dir }, st.slot));
  };
  const onPointerEnd = (e: React.PointerEvent) => {
    swipes.current.delete(e.pointerId);
  };
  const onPadPointerUp = (e: React.PointerEvent) => {
    const st = swipes.current.get(e.pointerId);
    if (st && !st.moved && e.type === "pointerup") send(withSlot({ type: "stop" }, st.slot));
    onPointerEnd(e);
  };
  /**
   * Two panels: a tap on the board (touch or pen, no flick) stops the piece of that half, since landscape phones hide
   * the pads (Codex review). One panel keeps the board for swipes only, as before.
   */
  const onBoardPointerUp = (e: React.PointerEvent) => {
    if (panelCount(game.state.board) > 1)
      onPadPointerUp(e); // a tap or click on a half stops its piece
    else onPointerEnd(e);
  };
  const gestureProps = {
    onPointerDown,
    onPointerMove,
    onPointerUp: onPointerEnd,
    onPointerCancel: onPointerEnd,
    onLostPointerCapture: onPointerEnd,
  };
  const padPress = (cmd: Command) => ({
    // Pointer down for touch latency; keyboard activation (Enter/Space, detail 0) through click.
    onPointerDown: (e: React.PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return; // right and middle clicks are not presses
      e.preventDefault();
      send(cmd);
    },
    onClick: (e: React.MouseEvent) => {
      if (e.detail === 0) send(cmd);
    },
  });

  const s = game.state;
  const remaining = remainingTicks(s);
  const secondsLeft = remaining === null ? null : Math.ceil((remaining * s.rules.tickMs) / 1000);
  const cells = s.owner.length;
  const neutral = cells - s.counts[0] - s.counts[1];
  const opponentLabel = AI_PROFILES.find((p) => p.id === setup.difficulty)?.label;
  const unrated = unratedReason({ opponent: setup.difficulty, rules: setup.rules }, DEFAULT_RULES);
  const rated = unrated === null;
  const ratingOutcome = ratings.outcome(game.matchId);
  /** Speed steps shown under the clock: only for rules whose pieces speed up. */
  const speedSteps = s.rules.plateauTraversalTicks ? plateauCount(s.rules) : null;
  const speedCue = speedCueUntil.current > performance.now() && !s.result && !game.paused;
  const dom = s.dominance;
  const domFrac = dom.player === null ? 0 : dom.ticks / s.rules.dominanceTicks;
  const countdown = game.countdownMs > 0 ? Math.ceil(game.countdownMs / 800) : 0;
  const result = s.result;
  /** A match has started and not finished: leaving for How to play or Lessons must not throw it away. */
  const matchInProgress = s.tick > 0 && !result;
  const twoPanels = panelCount(s.board) > 1;
  camera.panels = twoPanels ? 2 : 1;
  const describePiece = (cell: number, heading: Direction | null) => {
    const pw = s.board.panelWidth ?? s.board.width;
    const pos = `column ${(cell % pw) + 1}, row ${Math.floor(cell / s.board.width) + 1}`;
    return (
      `at ${pos}, ${heading === null ? "stopped" : `moving ${DIR_NAMES[heading]}`}. ` +
      `Paths from here: ${exits(s.board, cell)
        .map((d) => DIR_NAMES[d])
        .join(", ")}.`
    );
  };
  const me = pieceOf(s, 0);
  const boardLabel = twoPanels
    ? `Game board, two panels. ${s.pieces
        .filter((pc) => pc.owner === 0)
        .map((pc) => `Your ${SLOT_NAMES[panelOf(s.board, pc.cell)]} piece is ${describePiece(pc.cell, pc.heading)}`)
        .join(" ")}`
    : `Game board. Your piece is ${describePiece(me.cell, me.heading)}`;
  const announcement = result
    ? `${result.winner === null ? "Draw" : result.winner === 0 ? "Victory" : "Defeat"}.`
    : game.paused
      ? "Paused."
      : countdown > 0
        ? "Get ready."
        : speedCue
          ? "Speed up."
          : "";

  /** One swipe pad or button pad; in two-panel mode one per piece (`slot`), left and right. */
  const onePad = (slot: number | null) => {
    const who = slot === null ? "" : `${SLOT_NAMES[slot]} piece: `;
    const Who = slot === null ? "" : `${slot === 0 ? "Left" : "Right"} · `;
    const cmd = (c: Command) => withSlot(c, slot);
    return (
      <>
        {touchControls === "swipe" && (
          <div
            className="swipepad"
            role="application"
            aria-label={`Swipe pad, ${who}hold a finger down and flick up, down, left or right; tap to stop`}
            data-slot={slot ?? undefined}
            {...gestureProps}
            onPointerUp={onPadPointerUp}
          >
            <span aria-hidden="true">{Who}Hold and flick ▲ ▼ ◀ ▶ · tap to stop</span>
          </div>
        )}
        {touchControls === "buttons" && (
          <nav className="dpad" aria-label={slot === null ? "Touch pad" : `Touch pad, ${SLOT_NAMES[slot]} piece`}>
            <button
              type="button"
              className="up"
              aria-label="Move north"
              {...padPress(cmd({ type: "move", dir: Dir.N }))}
            >
              ▲
            </button>
            <button
              type="button"
              className="left"
              aria-label="Move west"
              {...padPress(cmd({ type: "move", dir: Dir.W }))}
            >
              ◀
            </button>
            <button type="button" className="stop" aria-label="Stop" {...padPress(cmd({ type: "stop" }))}>
              ■
            </button>
            <button
              type="button"
              className="right"
              aria-label="Move east"
              {...padPress(cmd({ type: "move", dir: Dir.E }))}
            >
              ▶
            </button>
            <button
              type="button"
              className="down"
              aria-label="Move south"
              {...padPress(cmd({ type: "move", dir: Dir.S }))}
            >
              ▼
            </button>
          </nav>
        )}
      </>
    );
  };
  const pad = twoPanels ? (
    touchControls === "off" ? null : (
      <div className="pads two">
        {onePad(0)}
        {onePad(1)}
      </div>
    )
  ) : (
    onePad(null)
  );
  const stats = (
    <section className="telemetry" aria-label="This match">
      <h2>This match</h2>
      <Stat label="Squares you crossed" value={s.stats[0].traversals} />
      <Stat label="Your moves" value={s.stats[0].commands} />
      <Stat label="Longest run" value={s.stats[0].longestChain} />
      <Stat label="Collisions" value={s.stats[0].collisions} />
      <Stat label="Squares Amber crossed" value={s.stats[1].traversals} />
    </section>
  );
  const rulesText = (
    <>
      {s.rules.fortify || (s.rules.shieldTicks ?? 0) > 0 || s.rules.territory || s.rules.control
        ? "Entering a square claims it, except as the rules below describe. "
        : "Every square your piece passes through becomes yours. "}
      Pieces slide along paths and{" "}
      {s.rules.junctionDefault === "straight" ? "carry straight through junctions" : "stop at junctions"}; press a
      direction early to take that turn at the next junction.{" "}
      {s.durationTicks === null
        ? "With no time limit, the match ends by dominance or resignation."
        : s.rules.scoring === "held"
          ? `At the end of ${formatLimit((s.durationTicks * s.rules.tickMs) / 1000)}, the player whose squares were held longest in total (squares × seconds over the whole match) wins, not the larger territory at the end.`
          : `The larger territory at the end of ${formatLimit((s.durationTicks * s.rules.tickMs) / 1000)} wins.`}
      {s.rules.fortify && (
        <>
          {" "}
          Squares held for {(s.rules.fortify.afterTicks * s.rules.tickMs) / 1000}s become fortified (brighter, with
          corner marks): it takes two passes to take one. After the first pass the corner marks turn the attacker's
          colour, and the owner repairs the square by passing over it.
        </>
      )}
      {s.rules.control && (
        <>
          {" "}
          Passing your own square again locks it one pass deeper (up to {s.rules.control.cap}): a corner wedge for each
          extra pass the opponent needs to take it.
          {s.rules.control.holdPerSecond !== undefined &&
            ` Holding a square builds its lock by itself, to ${s.rules.control.holdCap} passes in ${
              ((s.rules.control.holdCap as number) - 1) / s.rules.control.holdPerSecond
            }s.`}
          {s.rules.control.presencePerSecond !== undefined &&
            ` Your piece also locks your squares within ${s.rules.control.presenceRadius} step of it, ${s.rules.control.presencePerSecond} pass per second.`}{" "}
          Locks fade by one pass every {1 / s.rules.control.fadePerSecond}s. An opposing pass on a locked square breaks
          one pass (wedges in their colour in the other corners) and that damage heals too, so follow up fast.
        </>
      )}
      {(s.rules.shieldTicks ?? 0) > 0 && (
        <>
          {" "}
          Freshly claimed squares are shielded for {((s.rules.shieldTicks ?? 0) * s.rules.tickMs) / 1000}s (thin ring)
          and cannot be taken back yet.
        </>
      )}
      {(s.rules.enemyExtraTicks ?? 0) > 0 && (
        <> Pieces move more slowly into the opponent's squares than into neutral or their own.</>
      )}
      {(s.rules.junctionGraceTicks ?? 0) > 0 && (
        <>
          {" "}
          Arriving at a junction with no turn queued, a piece holds for{" "}
          {((s.rules.junctionGraceTicks ?? 0) * s.rules.tickMs) / 1000}s (ring around it); a direction pressed during
          the hold is taken when it ends.
        </>
      )}
      {(s.rules.turnQueue ?? 1) === 2 && (
        <> While sliding you can queue turns for the next two junctions: the second press sets the second turn.</>
      )}
      {(s.rules.turnQueue ?? 1) > 2 && (
        <>
          {" "}
          While sliding you can chain turns for the next {s.rules.turnQueue} junctions: each press adds the turn for the
          junction after the last one; once the chain is full, a press changes the last turn. Stop clears the chain.
        </>
      )}
      {s.rules.plateauTraversalTicks && <> Pieces speed up as the match goes on.</>}
      {twoPanels && (
        <>
          {" "}
          Two panels: you have a piece on each, one hand each (left: {LEFT_LAYOUTS[leftKeys].hint}, or Left Shift;
          right: arrows, Right Shift or Enter stops; on a touch screen, one thumb on each half, flick to steer and tap
          to stop; on a gamepad,{" "}
          {padMode === "switch"
            ? "LB or RB picks a board, either stick steers it, A stops"
            : "left stick and right stick, bumpers stop"}
          ). Your score is your squares on both. A stopped piece of yours pulses and lights its panel's edge.
        </>
      )}
      {s.rules.territory?.kind === "supply" && (
        <>
          {" "}
          Supply lines: your squares count only while a path of your own squares links them to your home square (ringed)
          {s.rules.territory.anchor === "home+piece" ? " or to your piece" : ""}. Cut-off squares (dotted) turn neutral
          {s.rules.territory.delayTicks > 0
            ? ` after ${(s.rules.territory.delayTicks * s.rules.tickMs) / 1000}s unless you relink them`
            : " at once"}
          . Home squares cannot be taken.
        </>
      )}
      {s.rules.territory?.kind === "trail" && (
        <>
          {" "}
          Open trails: squares you claim away from your own territory are provisional (striped) until your piece gets
          back onto a square of yours. If the opponent's piece crosses your trail first, you lose all of it
          {s.rules.territory.lost === "cutter"
            ? " to them"
            : s.rules.territory.lost === "revert"
              ? " back to its previous owners"
              : " to neutral"}
          .
        </>
      )}
      {s.rules.territory?.kind === "enclosure" && (
        <>
          {" "}
          Enclosure: wall off a group of up to {s.rules.territory.maxCells}{" "}
          {s.rules.territory.takesEnemy ? "" : "neutral "}squares with your own squares (no enemy piece inside) and it
          becomes yours at once.
        </>
      )}{" "}
      Hold {s.rules.dominanceCells} of {cells} squares for {(s.rules.dominanceTicks * s.rules.tickMs) / 1000} s to win
      outright.
    </>
  );
  const help = <footer className="help">{rulesText}</footer>;

  const plate = controls && (
    <ControlsPlate
      closeLabel={view !== "play" ? "Close" : matchInProgress ? "Back to the match" : "Play"}
      onClose={closeControls}
      context={{ twoPanels, leftKeys, padMode }}
    />
  );

  if (view === "lessons") return <LessonView onExit={() => setView("play")} reducedMotion={reducedMotion} />;
  if (view === "intro")
    return (
      <>
        {plate}
        <IntroView
          onControls={() => openControls()}
          inert={controls}
          reducedMotion={reducedMotion}
          matchMinutes={setup.timeLimit === null ? null : setup.timeLimit / 60}
          matchInProgress={matchInProgress}
          hidden={hideIntro}
          onHiddenChange={(h) => {
            setHideIntro(h);
            setIntroHidden(h);
          }}
          onPlay={() => {
            setView("play");
            // A match under way is kept (paused, like coming back from Lessons). Otherwise deal a fresh random board
            // and countdown, not one that ran out behind this page.
            if (!matchInProgress) newBoard();
          }}
          onLessons={() => {
            setView("lessons");
          }}
        />
      </>
    );

  return (
    <div
      className={`app play${wide && !twoPanels ? " wide" : ""}${twoPanels ? " duo" : ""}`}
      inert={settingsOpen || controls}
      ref={appRef}
    >
      {plate}
      <header className="topbar">
        <span className="brand">
          <Mark />
          <span className="wordmark">{BRAND.name}</span>
        </span>
        <nav className="topnav">
          <button
            type="button"
            className="link"
            onClick={() => {
              game.pauseForBackground();
              setView("intro");
            }}
          >
            How to play
          </button>
          <button
            type="button"
            className="link lessons-button"
            onClick={() => {
              game.pauseForBackground();
              setView("lessons");
            }}
          >
            Lessons
          </button>
          <button type="button" className="link controls-button" onClick={() => openControls()}>
            Controls
          </button>
          <button
            type="button"
            className="link settings-button"
            aria-haspopup="dialog"
            aria-expanded={settingsOpen}
            onClick={openSettings}
          >
            Settings
          </button>
        </nav>
      </header>

      <div className="sr-only" aria-live="polite">
        {announcement}
      </div>
      {drill ? (
        <section className="hud drill" aria-label="Handoff drill" aria-live="polite">
          {drill.step < drillSteps.length ? (
            <>
              <p className="drill-text">
                <span className="drill-step">
                  Handoff drill · {drill.step + 1} of {drillSteps.length}
                </span>
                {drillSteps[drill.step]?.text}
              </p>
              <button type="button" className="link" onClick={() => endDrill(drill.back)}>
                Skip
              </button>
            </>
          ) : (
            <>
              <p className="drill-text">
                <span className="drill-step">Handoff drill · done</span>
                That's the handoff: line up a route on one board, then look after the other.
              </p>
              <button type="button" className="solid primary" onClick={() => endDrill(drill.back)}>
                Play a match
              </button>
              <button type="button" className="link" onClick={() => startDrill(drill.back)}>
                Again
              </button>
            </>
          )}
        </section>
      ) : (
        <section className="hud" aria-label="Score">
          <div className="strip">
            <div className="side blue">
              <span className="name">
                {BRAND.players[0]}
                <span className="who">You{rated && ` · ${shownRating(ratings.record.rating)}`}</span>
              </span>
              <span className="count">
                {s.counts[0]}
                <span className="sr-only"> squares</span>
              </span>
            </div>
            <div className="clock">
              <div className="time">{secondsLeft === null ? "∞" : formatTime(secondsLeft)}</div>
              {domFrac > 0 && dom.player !== null ? (
                <div className={`clock-sub dom ${dom.player === 0 ? "blue" : "amber"}`}>
                  {dom.player === 0 ? "You win in " : "Amber wins in "}
                  {Math.ceil(((s.rules.dominanceTicks - dom.ticks) * s.rules.tickMs) / 1000)} s
                </div>
              ) : speedCue ? (
                <div className="clock-sub cue">Speed up</div>
              ) : speedSteps !== null ? (
                <div
                  className="clock-sub pips"
                  role="img"
                  aria-label={`Speed ${plateau(s) + 1} of ${speedSteps}`}
                  title={`Speed ${plateau(s) + 1} of ${speedSteps}`}
                >
                  {Array.from({ length: speedSteps }, (_, i) => (
                    <span key={i} className={i <= plateau(s) ? "on" : ""} />
                  ))}
                </div>
              ) : null}
            </div>
            <div className="side amber">
              <span className="count">
                {s.counts[1]}
                <span className="sr-only"> squares</span>
              </span>
              <span className="name">
                {BRAND.players[1]}
                <span className="who">
                  {opponentLabel}
                  {rated && ` · ${AI_LEVEL_RATINGS[setup.difficulty]}`}
                </span>
              </span>
            </div>
          </div>
          <div
            className="territory"
            role="img"
            aria-label={`Territory: Blue ${s.counts[0]} squares, Amber ${s.counts[1]} squares, ${neutral} neutral`}
          >
            <div className="seg blue" style={{ width: `${(100 * s.counts[0]) / cells}%` }} />
            <div className="seg neutral" style={{ width: `${(100 * neutral) / cells}%` }} />
            <div className="seg amber" style={{ width: `${(100 * s.counts[1]) / cells}%` }} />
            <div className="threshold" style={{ left: `${(100 * s.rules.dominanceCells) / cells}%` }} />
            <div className="threshold" style={{ right: `${(100 * s.rules.dominanceCells) / cells}%` }} />
          </div>
        </section>
      )}

      <main className="board-wrap" ref={wrapRef} tabIndex={-1} {...gestureProps} onPointerUp={onBoardPointerUp}>
        <canvas ref={canvasRef} className="board" role="img" aria-label={boardLabel} />
        {countdown > 0 && !result && (
          <div className="overlay soft">
            <div className="count">{countdown}</div>
            {twoPanels ? (
              <div className="hint">
                One thumb on each half: hold and flick, tap to stop
                <span className="keys"> · Left: {LEFT_LAYOUTS[leftKeys].hint} · Right: arrows, Right Shift stops</span>
              </div>
            ) : (
              <div className="hint">
                Hold and flick on the board or the pad
                <span className="keys"> · Arrows / {leftKeys.toUpperCase()} · Space stops</span>
              </div>
            )}
          </div>
        )}
        {game.paused && !result && (
          <div className="overlay">
            <div className="title">Paused</div>
            <button type="button" className="solid" onClick={() => game.togglePause()}>
              Resume
            </button>
          </div>
        )}
        {result && (
          <div className="overlay result">
            <div className={`title ${result.winner === 0 ? "blue" : result.winner === 1 ? "amber" : ""}`}>
              {result.winner === null ? "Draw" : result.winner === 0 ? "Victory" : "Defeat"}
            </div>
            <div className="detail">
              {result.reason === "dominance"
                ? `${BRAND.players[result.winner ?? 0]} held the field`
                : result.reason === "time"
                  ? "Time's up"
                  : "Resigned"}
              , {resultScoreText(s, result, result.reason)}
            </div>
            <div className="detail rating-result">
              {ratingOutcome?.entry
                ? `Practice rating ${shownRating(ratingOutcome.entry.before)} → ${shownRating(ratingOutcome.entry.after)} (${signedChange(ratingOutcome.entry.after - ratingOutcome.entry.before)})`
                : (unrated ?? "")}
            </div>
            {ratingOutcome?.awards.map((a) => (
              <div key={`${a.title}${a.degree}`} className="detail rating-award">
                New title: {practiceTitle(a)}
              </div>
            ))}
            <dl className="result-stats">
              <div>
                <dt>Squares crossed</dt>
                <dd>{s.stats[0].traversals}</dd>
              </div>
              <div>
                <dt>Longest run</dt>
                <dd>{s.stats[0].longestChain}</dd>
              </div>
              <div>
                <dt>Collisions</dt>
                <dd>{s.stats[0].collisions}</dd>
              </div>
            </dl>
            <div className="buttons">
              <button type="button" className="solid primary" onClick={newBoard}>
                New board
              </button>
              <button type="button" className="solid" onClick={rematch}>
                Same board again
              </button>
            </div>
          </div>
        )}
      </main>

      {twoPanels && (
        <div className="overlay rotate-note" role="dialog" aria-label="Turn your phone">
          <div className="title">Turn your phone sideways</div>
          <div className="detail">Two panels need the phone on its side, one thumb on each half.</div>
          <button
            type="button"
            className="solid"
            onClick={() => startMatch({ ...setup, rules: defaultRulesFor(setup.difficulty), rulesChosen: false })}
          >
            Play one panel instead
          </button>
        </div>
      )}
      {wide && !twoPanels ? (
        <aside className="side-panel">
          {pad}
          {stats}
          {help}
        </aside>
      ) : (
        <>
          {pad}
          <div className="offscreen">
            {stats}
            {help}
          </div>
        </>
      )}

      <section className="actions" aria-label="Match">
        <button type="button" onClick={pressed(() => game.togglePause())} disabled={!!result}>
          {game.paused ? "Resume" : "Pause"}
        </button>
        <button type="button" onClick={pressed(rematch)}>
          Restart
        </button>
        <button type="button" onClick={pressed(newBoard)}>
          New board
        </button>
        <button type="button" className="quiet" onClick={pressed(() => game.resign())} disabled={!!result}>
          Resign
        </button>
      </section>
      {settingsOpen &&
        // Rendered outside the app so the app behind it can be made inert: no focus or clicks reach the match.
        createPortal(
          // biome-ignore lint/a11y/useKeyWithClickEvents: Escape closes the panel (keyboard handler above)
          <div className="sheet-backdrop" onClick={(e) => e.target === e.currentTarget && closeSettings()}>
            <section className="controls settings-panel" role="dialog" aria-modal="true" aria-label="Settings">
              <div className="settings-head">
                <h2>Settings</h2>
                <button type="button" onClick={closeSettings}>
                  Close
                </button>
              </div>
              <p className="settings-note">
                Changing a setting starts a new match
                {rated && matchInProgress ? " (this rated match would count as a loss)" : ""}.{" "}
                <button
                  type="button"
                  className="link"
                  onClick={() => {
                    // Settings already holds the match: hand that hold over to the plate.
                    pausedForControls.current = pausedForSettings.current;
                    pausedForSettings.current = false;
                    setSettingsOpen(false);
                    setControls(true);
                  }}
                >
                  See all controls
                </button>
                {twoPanels && (
                  <>
                    {" · "}
                    <button
                      type="button"
                      className="link"
                      onClick={() => {
                        pausedForSettings.current = false;
                        setSettingsOpen(false);
                        startDrill(drill?.back ?? { ...setup });
                      }}
                    >
                      Practice the handoff
                    </button>
                  </>
                )}
              </p>
              <label>
                Opponent
                <select
                  ref={firstSetting}
                  {...settingProps}
                  value={setup.difficulty}
                  onChange={(e) => {
                    // Follow the opponent's default rules unless the player picked rules themselves.
                    const rules = setup.rulesChosen ? setup.rules : defaultRulesFor(e.target.value);
                    startMatch({ ...setup, difficulty: e.target.value, rules });
                    afterSetting();
                  }}
                >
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
                  {...settingProps}
                  value={setup.complexity}
                  onChange={(e) => {
                    startMatch({ ...setup, complexity: e.target.value as BoardComplexity });
                    afterSetting();
                  }}
                >
                  <option value="beginner">Beginner paths</option>
                  <option value="advanced">Advanced paths</option>
                  <option value="expert">Expert paths</option>
                  <option value="hubs">Hub paths (experimental)</option>
                </select>
              </label>
              <label>
                Panels
                <select
                  {...settingProps}
                  value={twoPanels ? "2" : "1"}
                  onChange={(e) => {
                    const next =
                      e.target.value === "2"
                        ? { ...setup, rules: TWO_PANEL_RULES, rulesChosen: true }
                        : { ...setup, rules: defaultRulesFor(setup.difficulty), rulesChosen: false };
                    let seen = true;
                    try {
                      seen = window.localStorage.getItem(HANDOFF_SEEN_KEY) === "1";
                    } catch {
                      // No storage: don't push the drill on every visit.
                    }
                    // The first time two panels are chosen, the handoff drill comes first.
                    if (e.target.value === "2" && !seen) startDrill(next);
                    else startMatch(next);
                    afterSetting();
                  }}
                >
                  <option value="1">One panel</option>
                  <option value="2">Two panels, one hand each (prototype)</option>
                </select>
              </label>
              {(() => {
                const menu = twoPanels ? TWO_PANEL_MENU_RULES : MENU_RULES;
                return (
                  <label>
                    Rules
                    <select
                      {...settingProps}
                      value={setup.rules}
                      onChange={(e) => {
                        startMatch({ ...setup, rules: e.target.value, rulesChosen: true });
                        afterSetting();
                      }}
                    >
                      {(menu.includes(setup.rules) ? menu : [...menu, setup.rules]).map((key) => (
                        <option key={key} value={key}>
                          {RULE_LABELS[key] ?? RULESETS[key]?.name}
                          {RULESETS[key]?.maturity === "experimental" ? " (experimental)" : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                );
              })()}
              <label>
                Time
                <select
                  {...settingProps}
                  value={timeLimitParam(setup.timeLimit)}
                  onChange={(e) => {
                    startMatch({
                      ...setup,
                      timeLimit: (parseTimeLimit(e.target.value) ?? { value: DEFAULT_TIME_LIMIT }).value,
                    });
                    afterSetting();
                  }}
                >
                  {TIME_LIMITS.map((t) => (
                    <option key={timeLimitParam(t)} value={timeLimitParam(t)}>
                      {t === null ? "No limit" : `${t / 60} min`}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Touch
                <select
                  {...settingProps}
                  value={touchControls}
                  onChange={(e) => {
                    setTouchControls(e.target.value as TouchControls);
                    afterSetting(false);
                  }}
                >
                  <option value="swipe">Swipe pad</option>
                  <option value="buttons">Buttons</option>
                  <option value="off">Off</option>
                </select>
              </label>
              <label>
                Left hand
                <select
                  {...settingProps}
                  value={leftKeys}
                  onChange={(e) => {
                    setLeftKeys(parseLeftKeys(e.target.value));
                    afterSetting(false);
                  }}
                >
                  {(Object.keys(LEFT_LAYOUTS) as LeftKeys[]).map((k) => (
                    <option key={k} value={k}>
                      {LEFT_LAYOUTS[k].label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Gamepad, two panels
                <select
                  {...settingProps}
                  value={padMode}
                  onChange={(e) => {
                    setPadMode(e.target.value === "switch" ? "switch" : "split");
                    afterSetting(false);
                  }}
                >
                  <option value="split">One stick per board, bumpers stop</option>
                  <option value="switch">Bumpers switch boards, sticks steer and chain turns</option>
                </select>
              </label>
              <label>
                Camera steering (prototype)
                <select
                  {...settingProps}
                  value={cameraOn ? "on" : "off"}
                  onChange={(e) => {
                    switchCamera(e.target.value === "on");
                    afterSetting(false);
                  }}
                >
                  <option value="off">Off</option>
                  <option value="on">On: flick a fingertip at the front camera</option>
                </select>
              </label>
              {cameraOn && (
                <>
                  <label>
                    Camera stop
                    <select
                      {...settingProps}
                      value={cameraOptions.stop}
                      onChange={(e) => {
                        setCameraOptions({ ...cameraOptions, stop: e.target.value as StopGesture });
                        afterSetting(false);
                      }}
                    >
                      <option value="palm">Open your hand</option>
                      <option value="pinch">Pinch thumb and index</option>
                    </select>
                  </label>
                  <label>
                    Camera flick size
                    <select
                      {...settingProps}
                      value={cameraOptions.sensitivity}
                      onChange={(e) => {
                        setCameraOptions({ ...cameraOptions, sensitivity: e.target.value as Sensitivity });
                        afterSetting(false);
                      }}
                    >
                      <option value="small">Small flicks</option>
                      <option value="normal">Normal</option>
                      <option value="big">Big moves</option>
                    </select>
                  </label>
                </>
              )}
              <label className="check">
                <input type="checkbox" checked={reducedMotion} onChange={(e) => setReducedOverride(e.target.checked)} />
                Reduce effects (ripples, glow, flashes)
              </label>
              <RatingPanel
                record={ratings.record}
                onReset={() => {
                  ratings.reset();
                  setFrame((f) => (f + 1) % 1_000_000);
                }}
              />
              <details className="match-details">
                <summary>Match details</summary>
                <dl>
                  <dt>Rules</dt>
                  <dd>
                    {RULE_LABELS[setup.rules] ?? s.rules.name}
                    {s.rules.maturity === "experimental" ? " (experimental)" : ""} <code>{setup.rules}</code>
                  </dd>
                  <dt>Speed</dt>
                  <dd>
                    Plateau {PLATEAU_NAMES[plateau(s)]} of {PLATEAU_NAMES[plateauCount(s.rules) - 1]},{" "}
                    {traversalTicksNow(s) * s.rules.tickMs} ms per square
                  </dd>
                  <dt>Traversals</dt>
                  <dd>{combinedTraversals(s).toLocaleString()} by both pieces</dd>
                  <dt>Board</dt>
                  <dd className="seed">
                    Random board #{setup.seed},{" "}
                    <a href={`?${setupParams(setup, true)}`} title="A link that replays this exact board">
                      link to this board
                    </a>
                  </dd>
                </dl>
                <div className="rules-text">{rulesText}</div>
              </details>
            </section>
          </div>,
          document.body,
        )}

      {cameraOn && view === "play" && <CameraPreview camera={camera} lastTurn={lastCameraTurn} />}

      {notice && (
        <div className="lag" role="status">
          {notice}{" "}
          <button type="button" onClick={() => setNotice(null)}>
            OK
          </button>
        </div>
      )}

      {game.lagMs > 500 && (
        <div className="lag" role="status">
          This device fell {(game.lagMs / 1000).toFixed(1)} s behind real time; the match clock ran slower.
        </div>
      )}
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
