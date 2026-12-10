import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { firstPad, PadReader } from "../game/gamepad.js";
import { type ControlContext, type ControlLine, type MethodId, methodOfPointer, methodOrder } from "./methods.js";

/** Key caps to light on a press, by KeyboardEvent.key. */
const KEY_CAPS: Record<string, string> = {
  ArrowUp: "↑",
  ArrowLeft: "←",
  ArrowDown: "↓",
  ArrowRight: "→",
  w: "W",
  a: "A",
  e: "E",
  f: "F",
  q: "Q",
  s: "S",
  d: "D",
  " ": "Space",
  p: "P",
};
/** How long a key cap or pad button stays lit after a press, in ms. */
const LIT_MS = 260;

/** True on touch-first devices (phones, tablets): their tile goes first. */
function touchFirst(): boolean {
  return window.matchMedia?.("(pointer: coarse) and (hover: none)").matches ?? false;
}

/**
 * The controls plate (decision 0027): every way to steer on one screen, shown before the first match and from the
 * Controls link. The game cannot tell what the player holds, so it shows keyboard, touch, mouse or trackpad and
 * gamepad together, and lights up the one the player tries first. Trying keys here never starts or closes anything:
 * only the button (or Escape, or Start on a gamepad) does.
 */
export function ControlsPlate({
  closeLabel,
  onClose,
  context,
}: {
  closeLabel: string;
  onClose: () => void;
  /** The player's current settings (panels, left-hand layout, gamepad mode), so the plate shows their controls. */
  context?: ControlContext;
}) {
  const [used, setUsed] = useState<MethodId | null>(null);
  /** Lit key caps, as "method:key" (keyboard A and gamepad A are different caps). */
  const [lit, setLit] = useState<ReadonlySet<string>>(new Set());
  const order = useRef(methodOrder(touchFirst(), context)).current;
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    const timers = new Set<number>();
    const flash = (caps: string[]) => {
      if (caps.length === 0) return;
      setLit((s) => new Set([...s, ...caps]));
      const t = window.setTimeout(() => {
        timers.delete(t);
        setLit((s) => new Set([...s].filter((c) => !caps.includes(c))));
      }, LIT_MS);
      timers.add(t);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (e.key === "Tab" || e.key === "Enter" || e.ctrlKey || e.metaKey || e.altKey) return;
      // Steering keys are for trying out: they must not scroll the page or press the focused button.
      const cap =
        e.key === "Shift" && e.location === 2
          ? "Right Shift"
          : KEY_CAPS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      if (cap || e.key === " ") e.preventDefault();
      setUsed("keys");
      if (cap && !e.repeat) flash([`keys:${cap}`]);
    };
    const onPointer = (e: PointerEvent) => setUsed(methodOfPointer(e.pointerType));
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("pointerdown", onPointer, true);

    // Gamepads are polled; browsers only report one after a button press on the page.
    const reader = new PadReader();
    let raf = 0;
    const poll = () => {
      const pad = firstPad();
      if (pad) {
        const input = reader.read(pad);
        if (input.active) setUsed("pad");
        const caps: string[] = [];
        if (input.commands.some((c) => c.type === "move")) caps.push("pad:D-pad");
        if (input.commands.some((c) => c.type === "stop")) caps.push("pad:A");
        if (input.pause) caps.push("pad:Start");
        flash(caps);
        if (input.pause) {
          onCloseRef.current();
          return;
        }
      } else {
        reader.reset();
      }
      raf = requestAnimationFrame(poll);
    };
    raf = requestAnimationFrame(poll);

    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("pointerdown", onPointer, true);
      cancelAnimationFrame(raf);
      for (const t of timers) window.clearTimeout(t);
    };
  }, []);

  return createPortal(
    <div className="sheet-backdrop plate-backdrop">
      <section className="plate" role="dialog" aria-modal="true" aria-labelledby="plate-title">
        <header className="plate-head">
          <h2 id="plate-title">Controls</h2>
          <p>Use whatever you have. Try it: your controls light up.</p>
        </header>
        <ul className="plate-methods">
          {order.map((m) => (
            <li key={m.id} className={`plate-method${used === m.id ? " used" : ""}`} data-method={m.id}>
              <Glyph id={m.id} />
              <div className="plate-text">
                <h3>
                  {m.title}
                  {used === m.id && <span className="yours">You're using this</span>}
                </h3>
                {m.lines.map((line, i) => (
                  <Line key={i} line={line} lit={lit} method={m.id} />
                ))}
              </div>
            </li>
          ))}
        </ul>
        <footer className="plate-end">
          <button type="button" className="solid primary" ref={closeRef} onClick={onClose}>
            {closeLabel}
          </button>
          <span className="plate-later">You can find this again under Controls.</span>
        </footer>
      </section>
    </div>,
    document.body,
  );
}

function Line({ line, lit, method }: { line: ControlLine; lit: ReadonlySet<string>; method: MethodId }) {
  return (
    <p className="plate-line">
      {line.map((part, i) =>
        typeof part === "string" ? (
          <span key={i} className="words">
            {part}
          </span>
        ) : (
          <kbd key={part.key} className={lit.has(`${method}:${part.key}`) ? "lit" : undefined}>
            {part.key}
          </kbd>
        ),
      )}
    </p>
  );
}

/** A simple line drawing for each method. */
function GlyphSvg({ children }: { children: React.ReactNode }) {
  return (
    <svg
      className="plate-glyph"
      viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function Glyph({ id }: { id: MethodId }) {
  switch (id) {
    case "keys":
      return (
        <GlyphSvg>
          <rect x="15" y="7" width="10" height="10" rx="2" />
          <rect x="3" y="21" width="10" height="10" rx="2" />
          <rect x="15" y="21" width="10" height="10" rx="2" />
          <rect x="27" y="21" width="10" height="10" rx="2" />
        </GlyphSvg>
      );
    case "touch":
      return (
        <GlyphSvg>
          <circle cx="20" cy="20" r="4.5" fill="currentColor" stroke="none" />
          <path d="M20 11V4m-3 3 3-3 3 3M20 29v7m-3-3 3 3 3-3M11 20H4m3-3-3 3 3 3M29 20h7m-3-3 3 3-3 3" />
        </GlyphSvg>
      );
    case "mouse":
      return (
        <GlyphSvg>
          <rect x="6" y="9" width="28" height="22" rx="4" />
          <path d="M16 20h11m-3-3 3 3-3 3" />
          <circle cx="15" cy="20" r="2" fill="currentColor" stroke="none" />
        </GlyphSvg>
      );
    case "pad":
      return (
        <GlyphSvg>
          <path d="M11 12h18a7 7 0 0 1 7 7l1 7a4 4 0 0 1-7 3l-3-4H13l-3 4a4 4 0 0 1-7-3l1-7a7 7 0 0 1 7-7Z" />
          <path d="M12 16v6m-3-3h6" />
          <circle cx="27" cy="17.5" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="30" cy="21" r="1.4" fill="currentColor" stroke="none" />
        </GlyphSvg>
      );
  }
}
