import lipsyncJson from "../data/demo-lipsync.json";
import { clamp, easeInOut, easeOut, smoothstep } from "./draw";
import { FPS } from "./constants";
import type { StageFormat } from "./format";
import type { CaptionLine, CharacterState, DemoState, Gesture, LipSyncData, MouthShape } from "./types";

const lipsync = lipsyncJson as LipSyncData;

export const AUDIO_START = 1.2;
export const AUDIO_DURATION = lipsync.metadata.duration;
export const DEMO_DURATION = 8.7;
export const DEMO_FRAMES = Math.round(DEMO_DURATION * FPS);

const CAPTIONS: CaptionLine[] = [
  { start: 1.2, end: 2.65, text: "YOUR BRAIN ISN'T BROKEN.", accent: "BROKEN" },
  { start: 2.65, end: 4.2, text: "IT'S JUST UNDER-CHALLENGED.", accent: "UNDER-CHALLENGED" },
  { start: 4.2, end: 5.55, text: "GIVE IT A HARDER PROBLEM.", accent: "HARDER" },
  { start: 5.55, end: 6.75, text: "AND WATCH IT WAKE UP.", accent: "WAKE UP" },
  { start: 7.15, end: 8.55, text: "GEEK MODE: ON.", accent: "ON" },
];

function xAt(t: number, format: StageFormat) {
  if (format === "landscape") {
    if (t < 1.2) return -100 + (480 + 100) * easeOut(t / 1.2);
    if (t < 2.8) return 480;
    if (t < 3.8) return 480 + 130 * easeInOut((t - 2.8) / 1);
    if (t < 6.6) return 610;
    if (t < 7.5) return 610 - 130 * easeInOut((t - 6.6) / 0.9);
    return 480;
  }
  if (t < 1.2) return -90 + (270 + 90) * easeOut(t / 1.2);
  if (t < 2.8) return 270;
  if (t < 3.8) return 270 + 80 * easeInOut((t - 2.8) / 1);
  if (t < 6.6) return 350;
  if (t < 7.5) return 350 - 80 * easeInOut((t - 6.6) / 0.9);
  return 270;
}

function blinkAt(t: number) {
  const times = [0.55, 2.45, 4.0, 6.05, 7.7];
  let b = 0;
  for (const bt of times) {
    const d = Math.abs(t - bt);
    if (d < 0.075) b = Math.max(b, 1 - d / 0.075);
  }
  return smoothstep(b);
}

function mouthAt(t: number): MouthShape {
  if (t < AUDIO_START || t > AUDIO_START + AUDIO_DURATION) return "X";
  const local = t - AUDIO_START;
  const cue = lipsync.mouthCues.find((c) => local >= c.start && local < c.end);
  return cue?.value ?? "X";
}

export function getDemoState(t: number, format: StageFormat = "portrait"): DemoState {
  const x = xAt(t, format);
  const speed = (xAt(t + 0.008, format) - xAt(t - 0.008, format)) / 0.016;
  const jumpT = t >= 4.25 && t <= 5.1 ? clamp((t - 4.25) / 0.85) : null;
  const jumpAir = jumpT === null ? 0 : Math.sin(Math.PI * clamp((jumpT - 0.2) / 0.54));

  let gesture: Gesture = "idle";
  if (t >= 1.2 && t < 2.0) gesture = "explain";
  else if (t >= 2.0 && t < 2.8) gesture = "point";
  else if (t >= 3.8 && t < 4.25) gesture = "adjust";
  else if (jumpT !== null) gesture = "shock";
  else if (t >= 5.1 && t < 5.9) gesture = "think";
  else if (t >= 5.9 && t < 6.6) gesture = "point";
  else if (t >= 6.6 && t < 7.5) gesture = "wave";
  else if (t >= 7.5) gesture = "cheer";

  const walkAmount = jumpT !== null ? 0 : clamp(Math.abs(speed) / 45) * 0.9;
  const confetti = clamp((t - 6.5) / 0.4) * clamp((8.7 - t) / 0.4);

  const look =
    gesture === "think"
      ? { x: -0.55, y: -0.5 }
      : gesture === "shock"
        ? { x: 0, y: 0.05 }
        : gesture === "point"
          ? { x: 0.35, y: -0.1 }
          : gesture === "cheer"
            ? { x: 0, y: -0.2 }
            : { x: 0.08, y: 0 };

  const landscape = format === "landscape";
  const character: CharacterState = {
    x,
    y: landscape ? 505 : 720,
    scale: landscape ? 0.7 : 1,
    flip: t > 6.6 && t < 7.5 ? -1 : 1,
    t,
    walkPhase: x * (landscape ? 0.17 : 0.12),
    walkAmount,
    jumpT,
    gesture,
    mouth: mouthAt(t),
    blink: blinkAt(t),
    lookX: look.x,
    lookY: look.y,
    browRaise: gesture === "shock" ? 1 : gesture === "cheer" ? 0.65 : gesture === "think" ? -0.3 : 0,
    browTilt: gesture === "think" ? 0.55 : gesture === "shock" ? -0.3 : 0,
    headTilt:
      (gesture === "think" ? -0.05 : gesture === "shock" ? -0.03 : gesture === "wave" ? -0.02 : 0) +
      Math.sin(t * 1.7) * 0.008,
    lean: walkAmount * 0.03 + (gesture === "point" ? -0.02 : 0),
  };

  const caption = CAPTIONS.find((c) => t >= c.start && t < c.end) ?? null;
  const energy = clamp(0.15 + jumpAir * 0.55 + confetti * 0.45);

  return { character, caption, energy };
}
