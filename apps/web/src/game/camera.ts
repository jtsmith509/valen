import type { HandLandmarker } from "@mediapipe/tasks-vision";
import {
  assignHands,
  DEFAULT_GESTURE_OPTIONS,
  type GestureEvent,
  type GestureOptions,
  HandSteering,
  type Landmark,
} from "./hand-gesture.js";

/**
 * Front-camera hand tracking (prototype, decision 0030). Everything runs on the device: camera frames go to an
 * in-browser hand model (MediaPipe Hand Landmarker, WebAssembly) and never leave the page. The tracker library loads
 * only when the player turns camera steering on; its WebAssembly is served from this site (copied out of the npm
 * package at build time) and the model file comes from Google's public model bucket on first use.
 */

const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";
/** Where the build puts the tracker's WebAssembly (see apps/web/vite.config.ts). */
const WASM_PATH = `${import.meta.env.BASE_URL}mediapipe`;

export type CameraStatus = "off" | "starting" | "running" | "denied" | "error";

/** Rolling numbers for the preview and for judging latency honestly. */
export interface CameraStats {
  /** Tracked frames per second. */
  fps: number;
  /** Average time the hand model takes per frame (ms). */
  modelMs: number;
  /** Average time from the fingertip leaving rest to the turn being sent (ms), over recent flicks. */
  flickMs: number;
  /** Turns sent since the camera started. */
  flicks: number;
  /** "GPU" or "CPU": where the model runs. */
  delegate: string;
}

export interface CameraSnapshot {
  readonly status: CameraStatus;
  readonly message: string;
  readonly stats: CameraStats;
  /** Latest landmarks per hand, raw camera coordinates (for the preview). */
  readonly hands: readonly (readonly Landmark[])[];
  readonly steering: readonly HandSteering[];
}

/** An EMA that starts at its first sample. */
class Avg {
  value = 0;
  private seen = false;
  constructor(private readonly k = 0.1) {}
  add(v: number): void {
    this.value = this.seen ? this.value + (v - this.value) * this.k : v;
    this.seen = true;
  }
}

export class CameraSteering {
  readonly video: HTMLVideoElement;
  private stream: MediaStream | null = null;
  private landmarker: HandLandmarker | null = null;
  private running = false;
  private lastVideoTime = -1;
  private lastFrameAt = 0;
  private handle = 0;
  private readonly fps = new Avg(0.1);
  private readonly modelMs = new Avg(0.1);
  private readonly flickMs = new Avg(0.25);
  private flicks = 0;
  private delegate = "";
  private hands: (readonly Landmark[])[] = [];
  private readonly steering = [new HandSteering(), new HandSteering()];
  status: CameraStatus = "off";
  message = "";
  /** Panels in the current match: 2 means one hand per board. */
  panels = 1;

  /** onGesture gets each move or stop with the panel slot it steers. */
  constructor(
    private readonly onGesture: (slot: number, e: GestureEvent) => void,
    private readonly onChange: () => void,
  ) {
    this.video = document.createElement("video");
    this.video.muted = true;
    this.video.playsInline = true;
    this.video.setAttribute("playsinline", "");
    this.video.autoplay = true;
  }

  setOptions(options: GestureOptions): void {
    for (const s of this.steering) s.options = options;
  }

  snapshot(): CameraSnapshot {
    return {
      status: this.status,
      message: this.message,
      stats: {
        fps: this.fps.value,
        modelMs: this.modelMs.value,
        flickMs: this.flickMs.value,
        flicks: this.flicks,
        delegate: this.delegate,
      },
      hands: this.hands,
      steering: this.steering.slice(0, this.panels),
    };
  }

  private set(status: CameraStatus, message = ""): void {
    this.status = status;
    this.message = message;
    this.onChange();
  }

  /**
   * Bumped by every start and stop. A start that is still waiting (camera permission, model download) when the
   * player turns the camera off, or off and on again, sees a newer generation and disposes only what it opened.
   */
  private generation = 0;

  async start(options: GestureOptions = DEFAULT_GESTURE_OPTIONS): Promise<void> {
    if (this.running) return;
    this.setOptions(options);
    this.running = true;
    const gen = ++this.generation;
    const current = () => gen === this.generation;
    let stream: MediaStream | null = null;
    this.set("starting", "Asking for the camera…");
    try {
      if (!navigator.mediaDevices?.getUserMedia)
        throw new Error("This browser has no camera access here (it needs https).");
      stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 60 } },
      });
      if (!current()) return stopTracks(stream);
      this.stream = stream;
      this.video.srcObject = stream;
      await this.video.play();
      if (!current()) return; // stop() already released this stream
      this.set("starting", "Loading the hand tracker…");
      const landmarker = await this.createLandmarker();
      if (!current()) {
        landmarker.close();
        return;
      }
      this.landmarker = landmarker;
      this.set("running");
      this.schedule(gen);
    } catch (e) {
      if (!current()) {
        if (stream) stopTracks(stream);
        return;
      }
      const name = (e as { name?: string }).name;
      this.release();
      this.running = false;
      if (name === "NotAllowedError" || name === "SecurityError")
        this.set(
          "denied",
          "Camera access was refused. Allow the camera for this site, then turn camera steering on again.",
        );
      else this.set("error", `Camera steering could not start: ${(e as Error).message ?? e}`);
    }
  }

  private async createLandmarker(): Promise<HandLandmarker> {
    const { FilesetResolver, HandLandmarker } = await import("@mediapipe/tasks-vision");
    const files = await FilesetResolver.forVisionTasks(WASM_PATH);
    const make = (delegate: "GPU" | "CPU") =>
      HandLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: MODEL_URL, delegate },
        runningMode: "VIDEO",
        numHands: 2,
        minHandDetectionConfidence: 0.5,
        minHandPresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
    try {
      const lm = await make("GPU");
      this.delegate = "GPU";
      return lm;
    } catch (e) {
      console.warn("hand tracker: GPU unavailable, using CPU", e);
      this.delegate = "CPU";
      return make("CPU");
    }
  }

  /** Run once per new camera frame where the browser can tell us (Safari and Chrome can), else every display frame. */
  private schedule(gen: number): void {
    if (!this.running || gen !== this.generation) return;
    const v = this.video as HTMLVideoElement & {
      requestVideoFrameCallback?: (cb: () => void) => number;
    };
    if (v.requestVideoFrameCallback) this.handle = v.requestVideoFrameCallback(() => this.frame(gen));
    else this.handle = requestAnimationFrame(() => this.frame(gen));
  }

  private frame(gen: number): void {
    if (!this.running || !this.landmarker || gen !== this.generation) return;
    const v = this.video;
    if (v.readyState >= 2 && v.currentTime !== this.lastVideoTime) {
      this.lastVideoTime = v.currentTime;
      const t0 = performance.now();
      let result: ReturnType<HandLandmarker["detectForVideo"]>;
      try {
        result = this.landmarker.detectForVideo(v, t0);
      } catch (e) {
        console.error("hand tracker failed", e);
        this.stop();
        this.set("error", "The hand tracker stopped working on this device.");
        return;
      }
      const t1 = performance.now();
      this.modelMs.add(t1 - t0);
      if (this.lastFrameAt) this.fps.add(1000 / Math.max(1, t1 - this.lastFrameAt));
      this.lastFrameAt = t1;
      this.hands = result.landmarks;
      const aspect = v.videoWidth && v.videoHeight ? v.videoWidth / v.videoHeight : 4 / 3;
      const slots = assignHands(result.landmarks, this.panels);
      slots.forEach((lm, slot) => {
        const steer = this.steering[slot];
        if (!steer) return;
        steer.aspect = aspect;
        for (const e of steer.push(lm, t1)) {
          if (e.type === "move") {
            this.flicks += 1;
            // Time from the fingertip leaving rest to this frame being tracked, plus the model's own time on the
            // frame where the flick registered (camera capture delay comes on top and is not measurable here).
            this.flickMs.add(e.at - e.motionStart + (t1 - t0));
          }
          this.onGesture(slot, e);
        }
      });
    }
    this.schedule(gen);
  }

  stop(): void {
    this.generation += 1;
    this.running = false;
    const v = this.video as HTMLVideoElement & { cancelVideoFrameCallback?: (h: number) => void };
    if (v.cancelVideoFrameCallback) v.cancelVideoFrameCallback(this.handle);
    cancelAnimationFrame(this.handle);
    this.release();
    for (const s of this.steering) s.reset();
    this.hands = [];
    if (this.status !== "denied" && this.status !== "error") this.set("off");
  }

  private release(): void {
    if (this.stream) stopTracks(this.stream);
    this.stream = null;
    this.video.srcObject = null;
    this.landmarker?.close();
    this.landmarker = null;
  }
}

function stopTracks(stream: MediaStream): void {
  for (const track of stream.getTracks()) track.stop();
}
