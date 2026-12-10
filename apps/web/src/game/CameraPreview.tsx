import { useEffect, useRef } from "react";
import type { CameraSteering } from "./camera.js";
import { LM } from "./hand-gesture.js";

/** Hand outline: the pairs of landmarks joined in the preview (palm and the five fingers). */
const BONES: readonly [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [0, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [5, 9],
  [9, 10],
  [10, 11],
  [11, 12],
  [9, 13],
  [13, 14],
  [14, 15],
  [15, 16],
  [13, 17],
  [0, 17],
  [17, 18],
  [18, 19],
  [19, 20],
];

const POSE_WORDS = { none: "No hand", point: "Steering", palm: "Open hand: stop", pinch: "Pinch: stop" } as const;

/**
 * The camera preview (decision 0031): a small mirrored picture of the player with the tracked hand drawn on it, the
 * home spot and the flick ring, and live timing numbers. It is how the player sees what the camera understood.
 */
export function CameraPreview({
  camera,
  lastTurn,
}: {
  camera: CameraSteering;
  /** The last gesture sent, in words ("Turn right"), kept by the caller. */
  lastTurn: { readonly current: string };
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return;
      const snap = camera.snapshot();
      const v = camera.video;
      if (v.videoWidth && v.videoHeight) {
        const ratio = `${v.videoWidth} / ${v.videoHeight}`;
        if (canvas.style.aspectRatio !== ratio) canvas.style.aspectRatio = ratio;
      }
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const dpr = window.devicePixelRatio || 1;
      if (canvas.width !== Math.round(w * dpr)) canvas.width = Math.round(w * dpr);
      if (canvas.height !== Math.round(h * dpr)) canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      // Mirror the picture, like a mirror: the player's right hand appears on the right.
      if (v.readyState >= 2) {
        ctx.save();
        ctx.translate(w, 0);
        ctx.scale(-1, 1);
        ctx.globalAlpha = 0.55;
        ctx.drawImage(v, 0, 0, w, h);
        ctx.restore();
      }
      const px = (x: number) => (1 - x) * w; // raw landmark x to mirrored canvas x
      const py = (y: number) => y * h;
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "rgba(255,255,255,0.8)";
      for (const lm of snap.hands) {
        ctx.beginPath();
        for (const [a, b] of BONES) {
          const pa = lm[a];
          const pb = lm[b];
          if (!pa || !pb) continue;
          ctx.moveTo(px(pa.x), py(pa.y));
          ctx.lineTo(px(pb.x), py(pb.y));
        }
        ctx.stroke();
        const tip = lm[LM.indexTip];
        if (tip) {
          ctx.fillStyle = "#36d6ff";
          ctx.beginPath();
          ctx.arc(px(tip.x), py(tip.y), 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Each steering hand's home spot and the ring a flick must cross. View coordinates are already mirrored.
      for (const steer of snap.steering) {
        const st = steer.state;
        if (!st.anchor) continue;
        ctx.strokeStyle = st.armed ? "rgba(54,214,255,0.95)" : "rgba(255,190,80,0.95)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        // Steering works in frame-height units on both axes, so the ring is a circle.
        ctx.arc(st.anchor.x * h, st.anchor.y * h, st.triggerRadius * h, 0, Math.PI * 2);
        ctx.stroke();
      }
      const text = textRef.current;
      if (text) {
        const s = snap.stats;
        const pose = snap.steering.map((st) => POSE_WORDS[st.state.pose]).join(" · ");
        text.textContent =
          snap.status === "running"
            ? [
                `${pose}${lastTurn.current ? ` · ${lastTurn.current}` : ""}`,
                `${Math.round(s.fps)} fps · model ${Math.round(s.modelMs)} ms`,
                `${s.flicks ? `flick ${Math.round(s.flickMs)} ms · ` : ""}${s.delegate}`,
              ].join("\n")
            : snap.message;
      }
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [camera, lastTurn]);

  return (
    <div className="camera-preview" aria-live="off">
      <canvas ref={canvasRef} aria-label="Camera view with the tracked hand" role="img" />
      <div ref={textRef} className="camera-readout" />
    </div>
  );
}
