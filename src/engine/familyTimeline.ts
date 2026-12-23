import babyJson from "../data/family-baby-lipsync.json";
import femaleJson from "../data/family-female-lipsync.json";
import geekJson from "../data/family-geek-lipsync.json";
import { FPS } from "./constants";
import { clamp, easeInOut, smoothstep } from "./draw";
import type { StageFormat } from "./format";
import type {
  BabyMode,
  CaptionLine,
  CharacterState,
  FamilyState,
  Gesture,
  LipSyncData,
  MouthShape,
} from "./types";

const geekSync = geekJson as LipSyncData;
const femaleSync = femaleJson as LipSyncData;
const babySync = babyJson as LipSyncData;

/** Draft script, split into three speakers. */
export const GEEK_LINE_START = 1.55;
export const FEMALE_LINE_START = 3.95;
export const BABY_LINE_START = 6.55;

export const GEEK_LINE_END = GEEK_LINE_START + geekSync.metadata.duration;
export const FEMALE_LINE_END = FEMALE_LINE_START + femaleSync.metadata.duration;
export const BABY_LINE_END = BABY_LINE_START + babySync.metadata.duration;

/** A short beat after the baby's punchline, then the video stops. */
const TAIL = 0.74;
export const FAMILY_DURATION = Number((BABY_LINE_END + TAIL).toFixed(2));
export const FAMILY_FRAMES = Math.round(FAMILY_DURATION * FPS);

// ---------------------------------------------------------------------------
// Per-format staging
// ---------------------------------------------------------------------------

interface FamilySpot {
  x: number;
  /** Off-screen start position for the entrance walk/crawl. */
  fromX: number;
  scale: number;
}

interface FamilyLayout {
  adultY: number;
  babyY: number;
  geek: FamilySpot;
  female: FamilySpot;
  baby: FamilySpot;
}

/**
 * Portrait keeps the tall 9:16 trio close together at ~70% height; landscape
 * spreads the same blocking across the 16:9 floor (geek left, baby centre,
 * female right) with the adults seated on the floor line.
 */
const FAMILY_LAYOUTS: Record<StageFormat, FamilyLayout> = {
  portrait: {
    adultY: 700,
    babyY: 754,
    geek: { x: 148, fromX: -88, scale: 1 },
    female: { x: 404, fromX: 632, scale: 0.98 },
    baby: { x: 332, fromX: 686, scale: 1 },
  },
  landscape: {
    adultY: 503,
    babyY: 522,
    geek: { x: 246, fromX: -90, scale: 0.67 },
    female: { x: 718, fromX: 1050, scale: 0.66 },
    baby: { x: 486, fromX: 1010, scale: 0.62 },
  },
};

const BABY_ARRIVE = 6.4;
const BABY_WAVE_END = 7.5;

const CAPTIONS: CaptionLine[] = [
  { start: GEEK_LINE_START, end: GEEK_LINE_END, text: "HEY GUYS, WE HAVE THE GEEK FAMILY.", accent: "GEEK FAMILY" },
  {
    start: FEMALE_LINE_START,
    end: FEMALE_LINE_END,
    text: "WE WILL START ENTERTAINING YOU.",
    accent: "ENTERTAINING",
  },
  {
    start: BABY_LINE_START,
    end: BABY_LINE_END,
    text: "BASED ON THE CONCEPTS THAT WE HAVE!",
    accent: "CONCEPTS",
  },
];

// ---------------------------------------------------------------------------
// Entrances
// ---------------------------------------------------------------------------

function geekX(t: number, s: FamilySpot) {
  if (t <= 0.15) return s.fromX;
  if (t >= 1.35) return s.x;
  return s.fromX + (s.x - s.fromX) * easeInOut((t - 0.15) / 1.2);
}

function femaleX(t: number, s: FamilySpot) {
  if (t <= 1.15) return s.fromX;
  if (t >= 2.55) return s.x;
  return s.fromX - (s.fromX - s.x) * easeInOut((t - 1.15) / 1.4);
}

function babyX(t: number, s: FamilySpot) {
  if (t <= 4.9) return s.fromX;
  if (t >= BABY_ARRIVE) return s.x;
  return s.fromX - (s.fromX - s.x) * easeInOut((t - 4.9) / (BABY_ARRIVE - 4.9));
}

function speedOf(fn: (t: number) => number, t: number) {
  return (fn(t + 0.008) - fn(t - 0.008)) / 0.016;
}

// ---------------------------------------------------------------------------
// Mouth / blink
// ---------------------------------------------------------------------------

/** Used only if Rhubarb leaves a gap, so the character always looks like it talks. */
const FALLBACK_MOUTHS: MouthShape[] = ["A", "C", "B", "D", "B", "C", "A", "F"];

function mouthFrom(sync: LipSyncData, local: number, active: boolean): MouthShape {
  if (!active) return "X";
  const cue = sync.mouthCues.find((c) => local >= c.start && local < c.end);
  if (cue) return cue.value;
  return FALLBACK_MOUTHS[Math.floor(local * 11) % FALLBACK_MOUTHS.length];
}

function blinkAt(t: number, times: number[]) {
  let b = 0;
  for (const bt of times) {
    const d = Math.abs(t - bt);
    if (d < 0.075) b = Math.max(b, 1 - d / 0.075);
  }
  return smoothstep(b);
}

// ---------------------------------------------------------------------------
// Characters
// ---------------------------------------------------------------------------

function geekState(t: number, L: FamilyLayout): CharacterState {
  const spot = L.geek;
  const x = geekX(t, spot);
  const speed = speedOf((tt) => geekX(tt, spot), t);
  const walkAmount = clamp(Math.abs(speed) / 70);
  const talking = t >= GEEK_LINE_START && t < GEEK_LINE_END;
  const femaleTalking = t >= FEMALE_LINE_START && t < FEMALE_LINE_END;
  const babyTalking = t >= BABY_LINE_START && t < BABY_LINE_END;

  let gesture: Gesture = "idle";
  if (t >= GEEK_LINE_START && t < 2.1) gesture = "wave";
  else if (t >= 2.1 && t < 3.05) gesture = "explain";
  else if (t >= 3.05 && t < GEEK_LINE_END) gesture = "point";

  const look = babyTalking
    ? { x: 0.55, y: 0.6 }
    : femaleTalking
      ? { x: 0.6, y: 0.05 }
      : gesture === "point"
        ? { x: 0.5, y: 0.05 }
        : gesture === "wave"
          ? { x: 0.1, y: -0.05 }
          : { x: 0.12, y: 0 };

  return {
    x,
    y: L.adultY,
    scale: spot.scale,
    flip: 1,
    t,
    walkPhase: x * 0.16,
    walkAmount,
    jumpT: null,
    gesture,
    mouth: mouthFrom(geekSync, t - GEEK_LINE_START, talking),
    blink: blinkAt(t, [0.5, 1.9, 2.7, 4.4, 5.7, 6.9, 8.2]),
    lookX: look.x,
    lookY: look.y,
    browRaise: babyTalking ? 0.35 : gesture === "wave" ? 0.4 : gesture === "point" ? 0.15 : 0.05,
    browTilt: 0,
    headTilt: (babyTalking ? 0.05 : 0) + (gesture === "wave" ? -0.02 : 0) + Math.sin(t * 1.7) * 0.008,
    lean: walkAmount * 0.03 + (gesture === "point" ? -0.02 : 0),
    kind: "geek",
  };
}

function femaleState(t: number, L: FamilyLayout): CharacterState {
  const spot = L.female;
  const x = femaleX(t, spot);
  const speed = speedOf((tt) => femaleX(tt, spot), t);
  const walkAmount = clamp(Math.abs(speed) / 70);
  const talking = t >= FEMALE_LINE_START && t < FEMALE_LINE_END;
  const geekTalking = t >= GEEK_LINE_START && t < GEEK_LINE_END;
  const babyTalking = t >= BABY_LINE_START && t < BABY_LINE_END;

  let gesture: Gesture = "idle";
  if (t >= FEMALE_LINE_START && t < 4.7) gesture = "explain";
  else if (t >= 4.7 && t < 5.4) gesture = "point";
  else if (t >= 5.4 && t < FEMALE_LINE_END) gesture = "explain";

  const look = babyTalking
    ? { x: -0.55, y: 0.6 }
    : geekTalking
      ? { x: -0.65, y: 0.05 }
      : { x: -0.2, y: 0 };

  return {
    x,
    y: L.adultY,
    scale: spot.scale,
    flip: -1,
    t,
    walkPhase: x * 0.16,
    walkAmount,
    jumpT: null,
    gesture,
    mouth: mouthFrom(femaleSync, t - FEMALE_LINE_START, talking),
    blink: blinkAt(t, [0.7, 2.2, 3.1, 4.6, 5.9, 7.2, 8.4]),
    lookX: look.x,
    lookY: look.y,
    browRaise: babyTalking ? 0.35 : geekTalking ? 0.15 : 0.05,
    browTilt: 0,
    headTilt: (babyTalking ? -0.05 : 0) + (geekTalking ? -0.02 : 0) + Math.sin(t * 1.6 + 1) * 0.008,
    lean: walkAmount * 0.03,
    kind: "female",
  };
}

function babyState(t: number, L: FamilyLayout): CharacterState {
  const spot = L.baby;
  const x = babyX(t, spot);
  const speed = speedOf((tt) => babyX(tt, spot), t);
  // Wait off-screen sitting, then crawl in, then sit and wave on arrival.
  const crawling = t >= 4.9 && t < BABY_ARRIVE;
  const mode: BabyMode = t < 4.9 ? "sit" : crawling ? "crawl" : t < BABY_WAVE_END ? "wave" : "sit";
  const talking = t >= BABY_LINE_START && t < BABY_LINE_END;

  const look = talking
    ? { x: 0.05, y: -0.08 }
    : crawling
      ? { x: 0, y: 0 }
      : { x: -0.45, y: -0.35 };

  return {
    x,
    y: L.babyY,
    scale: spot.scale,
    flip: crawling ? -1 : 1,
    t,
    walkPhase: x * 0.13,
    walkAmount: crawling ? clamp(Math.abs(speed) / 80) : 0,
    jumpT: null,
    gesture: "idle",
    mouth: mouthFrom(babySync, t - BABY_LINE_START, talking),
    blink: blinkAt(t, [0.9, 2.6, 4.0, 5.6, 7.0, 8.3, 9.2]),
    lookX: look.x,
    lookY: look.y,
    browRaise: talking ? 0.45 : 0.1,
    browTilt: 0,
    headTilt: mode === "sit" ? Math.sin(t * 2.2) * 0.02 : 0,
    lean: 0,
    kind: "baby",
    babyMode: mode,
  };
}

export function getFamilyState(t: number, format: StageFormat = "portrait"): FamilyState {
  const L = FAMILY_LAYOUTS[format];
  const geek = geekState(t, L);
  const female = femaleState(t, L);
  const baby = babyState(t, L);

  const talking =
    (t >= GEEK_LINE_START && t < GEEK_LINE_END) ||
    (t >= FEMALE_LINE_START && t < FEMALE_LINE_END) ||
    (t >= BABY_LINE_START && t < BABY_LINE_END);

  const caption = CAPTIONS.find((c) => t >= c.start && t < c.end) ?? null;
  const energy = clamp(0.12 + (talking ? 0.32 : 0) + (t >= BABY_LINE_END ? 0.2 : 0));

  return { characters: [geek, female, baby], caption, energy };
}
