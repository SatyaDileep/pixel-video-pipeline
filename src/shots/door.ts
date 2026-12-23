import introJson from "../data/door-intro-lipsync.json";
import outroJson from "../data/door-outro-lipsync.json";
import { blitWorld, renderWorld, sampleCamera, withShake, type CameraKey } from "../engine/camera";
import { drawCharacter } from "../engine/character";
import { FPS } from "../engine/constants";
import { clamp, easeInOut, smoothstep, type Ctx } from "../engine/draw";
import { getFormat, type StageFormat } from "../engine/format";
import { drawHouseSet } from "../engine/houseSet";
import { drawHouseSetLandscape } from "../engine/houseSetLandscape";
import type {
  CaptionLine,
  CharacterState,
  Gesture,
  LipSyncData,
  MouthShape,
} from "../engine/types";
import type { WeatherPreset } from "../engine/weather";
import { HOUSE_DOOR, drawHouseExterior } from "../sets/houseExterior";
import { HOUSE_DOOR_LANDSCAPE, drawHouseExteriorLandscape } from "../sets/houseExteriorLandscape";

const introSync = introJson as LipSyncData;
const outroSync = outroJson as LipSyncData;

// ---------------------------------------------------------------------------
// Reusable "door intro" and "door outro" shot timings.
// Both templates accept any WeatherPreset and either stage format; the voice
// lines are held in public/door/ and the Rhubarb cues in
// src/data/door-*-lipsync.json.
// ---------------------------------------------------------------------------

export const DOOR_INTRO_LINE_START = 3.6;
export const DOOR_INTRO_LINE_END = Number((DOOR_INTRO_LINE_START + introSync.metadata.duration).toFixed(2));
export const DOOR_INTRO_ENTER_START = 1.0;
export const DOOR_INTRO_CUT = 2.65;
export const DOOR_INTRO_TURN_START = 3.05;
export const DOOR_INTRO_TURN_END = 3.55;
export const DOOR_INTRO_DURATION = Number((DOOR_INTRO_LINE_END + 1.18).toFixed(2));

export const DOOR_OUTRO_LINE_START = 0.2;
export const DOOR_OUTRO_LINE_END = Number((DOOR_OUTRO_LINE_START + outroSync.metadata.duration).toFixed(2));
export const DOOR_OUTRO_CUT = 2.72;
export const DOOR_OUTRO_DOOR_START = 3.0;
export const DOOR_OUTRO_DOOR_END = 3.68;
export const DOOR_OUTRO_DURATION = 6.5;

export const DOOR_TOTAL_DURATION = Number((DOOR_INTRO_DURATION + DOOR_OUTRO_DURATION).toFixed(2));
export const DOOR_TOTAL_FRAMES = Math.round(DOOR_TOTAL_DURATION * FPS);

const FLOOD_COLOR = "#ffe2ad";

// ---------------------------------------------------------------------------
// Per-format staging: camera keys, presenter spot and doorway rect
// ---------------------------------------------------------------------------

interface DoorLayout {
  centerX: number;
  adultY: number;
  adultScale: number;
  introExtCamera: CameraKey[];
  introIntCamera: CameraKey[];
  outroIntCamera: CameraKey[];
  outroExtCamera: CameraKey[];
  doorwayGeek: { x: number; y: number; scale: number };
  doorRect: { x: number; y: number; w: number; h: number };
}

const DOOR_LAYOUTS: Record<StageFormat, DoorLayout> = {
  portrait: {
    centerX: 270,
    adultY: 700,
    adultScale: 1,
    introExtCamera: [
      { t: 0, x: 270, y: 480, zoom: 1.0 },
      { t: DOOR_INTRO_ENTER_START, x: 270, y: 478, zoom: 1.05, ease: easeInOut },
      { t: DOOR_INTRO_CUT, x: 270, y: 548, zoom: 2.44, ease: easeInOut },
    ],
    introIntCamera: [
      { t: 0, x: 270, y: 496, zoom: 1.07 },
      { t: 0.4, x: 270, y: 502, zoom: 1.1, ease: easeInOut },
      { t: 2.2, x: 270, y: 500, zoom: 1.2, ease: easeInOut },
      { t: DOOR_INTRO_DURATION - DOOR_INTRO_CUT, x: 270, y: 494, zoom: 1.26, ease: easeInOut },
    ],
    outroIntCamera: [
      { t: 0, x: 270, y: 488, zoom: 1.36 },
      { t: 0.45, x: 270, y: 492, zoom: 1.32, ease: easeInOut },
      { t: DOOR_OUTRO_CUT, x: 270, y: 504, zoom: 1.11, ease: easeInOut },
    ],
    outroExtCamera: [
      { t: 0, x: 270, y: 532, zoom: 2.36 },
      { t: 0.14, x: 270, y: 532, zoom: 2.36 },
      { t: 2.62, x: 270, y: 480, zoom: 1.0, ease: easeInOut },
      { t: DOOR_OUTRO_DURATION - DOOR_OUTRO_CUT, x: 270, y: 480, zoom: 1.0 },
    ],
    doorwayGeek: { x: 270, y: 670, scale: 0.42 },
    doorRect: HOUSE_DOOR,
  },
  landscape: {
    centerX: 480,
    adultY: 505,
    adultScale: 0.68,
    introExtCamera: [
      { t: 0, x: 480, y: 270, zoom: 1.0 },
      { t: DOOR_INTRO_ENTER_START, x: 480, y: 270, zoom: 1.04, ease: easeInOut },
      { t: DOOR_INTRO_CUT, x: 480, y: 383, zoom: 2.44, ease: easeInOut },
    ],
    introIntCamera: [
      { t: 0, x: 480, y: 280, zoom: 1.04 },
      { t: 0.4, x: 480, y: 288, zoom: 1.08, ease: easeInOut },
      { t: 2.2, x: 480, y: 292, zoom: 1.14, ease: easeInOut },
      { t: DOOR_INTRO_DURATION - DOOR_INTRO_CUT, x: 480, y: 298, zoom: 1.2, ease: easeInOut },
    ],
    outroIntCamera: [
      { t: 0, x: 480, y: 296, zoom: 1.16 },
      { t: 0.45, x: 480, y: 292, zoom: 1.13, ease: easeInOut },
      { t: DOOR_OUTRO_CUT, x: 480, y: 282, zoom: 1.06, ease: easeInOut },
    ],
    outroExtCamera: [
      { t: 0, x: 480, y: 383, zoom: 2.36 },
      { t: 0.14, x: 480, y: 383, zoom: 2.36 },
      { t: 2.62, x: 480, y: 270, zoom: 1.0, ease: easeInOut },
      { t: DOOR_OUTRO_DURATION - DOOR_OUTRO_CUT, x: 480, y: 270, zoom: 1.0 },
    ],
    doorwayGeek: { x: 480, y: 451, scale: 0.28 },
    doorRect: HOUSE_DOOR_LANDSCAPE,
  },
};

function drawExteriorWorld(
  ctx: Ctx,
  t: number,
  weather: WeatherPreset,
  door: number,
  beforeDoor: ((ctx: Ctx) => void) | undefined,
  format: StageFormat,
) {
  if (format === "landscape") {
    drawHouseExteriorLandscape(ctx, t, { weather, door, beforeDoor });
  } else {
    drawHouseExterior(ctx, t, { weather, door, beforeDoor });
  }
}

function drawInteriorWorld(ctx: Ctx, t: number, energy: number, weather: WeatherPreset, format: StageFormat) {
  if (format === "landscape") drawHouseSetLandscape(ctx, t, energy, weather);
  else drawHouseSet(ctx, t, energy, weather);
}

// ---------------------------------------------------------------------------
// Captions
// ---------------------------------------------------------------------------

const INTRO_CAPTION: CaptionLine = {
  start: DOOR_INTRO_LINE_START,
  end: DOOR_INTRO_LINE_END,
  text: "HEY THERE! COME ON IN!",
  accent: "COME ON IN",
};

const OUTRO_CAPTION: CaptionLine = {
  start: DOOR_OUTRO_LINE_START,
  end: DOOR_OUTRO_LINE_END,
  text: "THANKS FOR WATCHING! SEE YOU NEXT TIME!",
  accent: "SEE YOU NEXT TIME",
};

export function getDoorIntroCaption(t: number): CaptionLine | null {
  return t >= INTRO_CAPTION.start && t < INTRO_CAPTION.end ? INTRO_CAPTION : null;
}

export function getDoorOutroCaption(t: number): CaptionLine | null {
  return t >= OUTRO_CAPTION.start && t < OUTRO_CAPTION.end ? OUTRO_CAPTION : null;
}

/** Combined caption for a clip that plays the intro directly followed by the outro. */
export function getDoorCombinedCaption(t: number): CaptionLine | null {
  if (t < DOOR_INTRO_DURATION) return getDoorIntroCaption(t);
  const c = getDoorOutroCaption(t - DOOR_INTRO_DURATION);
  if (!c) return null;
  return {
    ...c,
    start: c.start + DOOR_INTRO_DURATION,
    end: c.end + DOOR_INTRO_DURATION,
  };
}

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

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

function fillFlood(ctx: Ctx, alpha: number, format: StageFormat) {
  if (alpha <= 0) return;
  const { stageW, stageH } = getFormat(format);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = clamp(alpha);
  ctx.fillStyle = FLOOD_COLOR;
  ctx.fillRect(0, 0, stageW, stageH);
  ctx.restore();
}

/** A little arc-and-sparkle flourish during a turn-around. */
function drawTurnSwoosh(ctx: Ctx, x: number, y: number, scale: number, turn: number) {
  const p = Math.sin(Math.PI * clamp(turn));
  if (p < 0.06) return;
  ctx.save();
  ctx.globalAlpha = p * 0.85;
  ctx.strokeStyle = "#bff7ff";
  ctx.lineWidth = 4.5;
  ctx.lineCap = "round";
  const cy = y - 300 * scale;
  for (const [r, spread] of [
    [132, 0.72],
    [154, 0.56],
  ] as const) {
    ctx.beginPath();
    ctx.arc(x, cy, r * scale, -spread, -0.16);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, cy, r * scale, Math.PI - spread, Math.PI - 0.16);
    ctx.stroke();
  }
  // Pixel sparkles on both sides.
  const sparks: Array<[number, number, string, number]> = [
    [-156, -330, "#ffe03c", 6],
    [-172, -292, "#2de2e6", 4],
    [158, -338, "#ff7ab8", 5],
    [174, -300, "#ffe03c", 4],
    [138, -408, "#ffffff", 4],
  ];
  for (const [sx, sy, col, sz] of sparks) {
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x + sx * scale - sz / 2), Math.round(y + sy * scale - 1.5), sz, 3);
    ctx.fillRect(Math.round(x + sx * scale - 1.5), Math.round(y + sy * scale - sz / 2), 3, sz);
  }
  ctx.restore();
}

function drawFloorPool(ctx: Ctx, x: number, y: number, color: string, radius: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius * 0.5, radius * 2, radius);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Door intro: exterior push-in -> doorway light -> geek at desk turns around
// ---------------------------------------------------------------------------

function introDoorOpen(t: number) {
  return easeInOut(clamp((t - 1.48) / 0.66));
}

function introGeekState(t: number, format: StageFormat): CharacterState {
  const L = DOOR_LAYOUTS[format];
  const talking = t >= DOOR_INTRO_LINE_START && t < DOOR_INTRO_LINE_END;
  const turn = 1 - easeInOut(clamp((t - DOOR_INTRO_TURN_START) / (DOOR_INTRO_TURN_END - DOOR_INTRO_TURN_START)));

  let gesture: Gesture = "type";
  if (t >= DOOR_INTRO_TURN_START - 0.1 && t < DOOR_INTRO_TURN_END - 0.05) gesture = "idle";
  else if (t >= DOOR_INTRO_TURN_END - 0.05 && t < 4.6) gesture = "wave";
  else if (t >= 4.6 && t < DOOR_INTRO_LINE_END) gesture = "explain";
  else if (t >= DOOR_INTRO_LINE_END && t < 5.88) gesture = "wave";
  else if (t >= 5.88) gesture = "idle";
  // While his back is turned he is typing at the monitor.
  if (turn > 0.55) gesture = "type";

  return {
    x: L.centerX,
    y: L.adultY,
    scale: L.adultScale,
    flip: 1,
    t,
    walkPhase: 0,
    walkAmount: 0,
    jumpT: null,
    gesture,
    mouth: mouthFrom(introSync, t - DOOR_INTRO_LINE_START, talking),
    blink: blinkAt(t, [2.86, 4.0, 4.38, 5.38, 5.72, 6.1]),
    lookX: 0.05,
    lookY: 0.02,
    browRaise: gesture === "wave" ? 0.45 : gesture === "explain" ? 0.2 : 0.06,
    browTilt: 0,
    headTilt: gesture === "wave" ? -0.025 : gesture === "explain" ? 0.012 : Math.sin(t * 1.7) * 0.008,
    lean: gesture === "type" ? 0.02 : gesture === "explain" ? -0.02 : 0.004,
    kind: "geek",
    turn,
  };
}

export function drawDoorIntro(
  ctx: Ctx,
  t: number,
  weather: WeatherPreset,
  kind: "geek" | "female" = "geek",
  format: StageFormat = "portrait",
) {
  const L = DOOR_LAYOUTS[format];
  const { stageW, stageH } = getFormat(format);

  if (t < DOOR_INTRO_CUT) {
    const cam = sampleCamera(L.introExtCamera, t);
    const door = introDoorOpen(t);
    const world = renderWorld(
      `shot-door-intro-ext-${format}`,
      (c) => {
        drawExteriorWorld(c, t, weather, door, undefined, format);
      },
      stageW,
      stageH,
    );
    blitWorld(ctx, world, cam, "#050814", stageW, stageH);

    // The warm doorway light swells until it fills the frame.
    const flood = smoothstep(clamp((t - (DOOR_INTRO_CUT - 0.36)) / 0.36));
    fillFlood(ctx, flood, format);
    return;
  }

  const local = t - DOOR_INTRO_CUT;
  const cam = sampleCamera(L.introIntCamera, local);
  const geek = introGeekState(t, format);
  if (kind === "female") {
    geek.kind = "female";
    geek.scale = L.adultScale * 0.98;
  }
  const world = renderWorld(
    `shot-door-intro-int-${format}`,
    (c) => {
      const energy = 0.34 + 0.16 * Math.sin(t * 2.1);
      drawInteriorWorld(c, t, energy, weather, format);
      drawFloorPool(c, geek.x, geek.y + 6, "rgba(120, 220, 255, 0.16)", 130 * geek.scale);
      drawCharacter(c, geek);
      drawTurnSwoosh(c, geek.x, geek.y, geek.scale, geek.turn ?? 0);
    },
    stageW,
    stageH,
  );
  blitWorld(ctx, world, cam, "#050814", stageW, stageH);

  const after = 1 - smoothstep(clamp(local / 0.4));
  fillFlood(ctx, after, format);
}

// ---------------------------------------------------------------------------
// Door outro: wave goodbye -> pull back through the door -> door shuts, wide
// ---------------------------------------------------------------------------

function outroGeekState(t: number, format: StageFormat): CharacterState {
  const L = DOOR_LAYOUTS[format];
  const talking = t >= DOOR_OUTRO_LINE_START && t < DOOR_OUTRO_LINE_END;
  let gesture: Gesture = "idle";
  if (t >= DOOR_OUTRO_LINE_START - 0.05 && t < 1.5) gesture = "wave";
  else if (t >= 1.5 && t < 2.34) gesture = "explain";
  else if (t >= 2.34 && t < DOOR_OUTRO_CUT + 0.1) gesture = "wave";

  return {
    x: L.centerX,
    y: L.adultY,
    scale: L.adultScale,
    flip: 1,
    t,
    walkPhase: 0,
    walkAmount: 0,
    jumpT: null,
    gesture,
    mouth: mouthFrom(outroSync, t - DOOR_OUTRO_LINE_START, talking),
    blink: blinkAt(t, [0.62, 1.82, 2.58, 4.2, 5.3]),
    lookX: 0.03,
    lookY: 0.02,
    browRaise: gesture === "wave" ? 0.45 : gesture === "explain" ? 0.2 : 0.06,
    browTilt: 0,
    headTilt: gesture === "wave" ? -0.025 : gesture === "explain" ? 0.012 : Math.sin(t * 1.7) * 0.008,
    lean: gesture === "explain" ? -0.02 : 0.004,
    kind: "geek",
  };
}

/** The little geek waving from inside the doorway while the exterior door shuts. */
function doorwayGeekState(t: number, format: StageFormat): CharacterState {
  const spot = DOOR_LAYOUTS[format].doorwayGeek;
  return {
    x: spot.x,
    y: spot.y,
    scale: spot.scale,
    flip: 1,
    t,
    walkPhase: 0,
    walkAmount: 0,
    jumpT: null,
    gesture: "wave",
    mouth: "X",
    blink: blinkAt(t, [3.3, 4.4, 5.3, 6.2]),
    lookX: 0.04,
    lookY: 0.02,
    browRaise: 0.4,
    browTilt: 0,
    headTilt: -0.025,
    lean: 0.005,
    kind: "geek",
  };
}

function outroDoorOpen(t: number) {
  return 1 - easeInOut(clamp((t - DOOR_OUTRO_DOOR_START) / (DOOR_OUTRO_DOOR_END - DOOR_OUTRO_DOOR_START)));
}

export function drawDoorOutro(ctx: Ctx, t: number, weather: WeatherPreset, format: StageFormat = "portrait") {
  const L = DOOR_LAYOUTS[format];
  const { stageW, stageH } = getFormat(format);

  if (t < DOOR_OUTRO_CUT) {
    const cam = sampleCamera(L.outroIntCamera, t);
    const geek = outroGeekState(t, format);
    const world = renderWorld(
      `shot-door-outro-int-${format}`,
      (c) => {
        const energy = 0.36 + 0.18 * Math.sin(t * 2.2);
        drawInteriorWorld(c, t, energy, weather, format);
        drawFloorPool(c, geek.x, geek.y + 6, "rgba(120, 220, 255, 0.17)", 130 * geek.scale);
        drawCharacter(c, geek);
      },
      stageW,
      stageH,
    );
    blitWorld(ctx, world, cam, "#050814", stageW, stageH);
    const flood = smoothstep(clamp((t - (DOOR_OUTRO_CUT - 0.26)) / 0.26));
    fillFlood(ctx, flood, format);
    return;
  }

  const local = t - DOOR_OUTRO_CUT;
  let cam = sampleCamera(L.outroExtCamera, local);
  const sinceShut = t - DOOR_OUTRO_DOOR_END;
  if (sinceShut >= 0 && sinceShut < 0.26) {
    cam = withShake(cam, local, 2.8 * (1 - sinceShut / 0.26), 46);
  }
  const door = outroDoorOpen(t);
  const geek = doorwayGeekState(t, format);
  const D = L.doorRect;

  const world = renderWorld(
    `shot-door-outro-ext-${format}`,
    (c) => {
      drawExteriorWorld(
        c,
        t,
        weather,
        door,
        (cc) => {
          cc.save();
          cc.beginPath();
          cc.rect(D.x, D.y, D.w, D.h + 1);
          cc.clip();
          drawCharacter(cc, geek);
          cc.restore();
        },
        format,
      );
    },
    stageW,
    stageH,
  );
  blitWorld(ctx, world, cam, "#050814", stageW, stageH);

  const after = 1 - smoothstep(clamp(local / 0.42));
  fillFlood(ctx, after, format);
}
