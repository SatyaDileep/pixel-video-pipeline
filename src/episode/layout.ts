import type { StageFormat } from "../engine/format";

/** A rectangle in stage pixels (portrait 540x960 / landscape 960x540). */
export interface StageRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ClipLayout {
  /** Browser chrome outer rect (includes the 2px border + title bar). */
  frame: StageRect;
  barH: number;
  /** Video window inside the chrome. */
  screen: StageRect;
  /** Field-notes column (stacked under the frame in portrait, right side in landscape). */
  notes: StageRect;
}

export interface TalkLayout {
  /** CRT monitor bezel. */
  outer: StageRect;
  bezel: number;
  /** Footage window inside the bezel. */
  screen: StageRect;
  /** Lower-third nameplate bar under the monitor. */
  nameplate: StageRect;
  /** Small pixel host reacting to the real footage. */
  mascot: { x: number; y: number; scale: number };
}

export const CLIP_LAYOUTS: Record<StageFormat, ClipLayout> = {
  portrait: {
    frame: { x: 28, y: 118, w: 484, h: 306 },
    barH: 32,
    screen: { x: 30, y: 152, w: 480, h: 270 },
    notes: { x: 28, y: 446, w: 484, h: 340 },
  },
  landscape: {
    frame: { x: 48, y: 54, w: 620, h: 382 },
    barH: 32,
    screen: { x: 50, y: 88, w: 616, h: 346 },
    notes: { x: 696, y: 54, w: 220, h: 440 },
  },
};

export const TALK_LAYOUTS: Record<StageFormat, TalkLayout> = {
  portrait: {
    outer: { x: 30, y: 128, w: 480, h: 362 },
    bezel: 22,
    screen: { x: 52, y: 150, w: 436, h: 318 },
    nameplate: { x: 54, y: 500, w: 432, h: 46 },
    mascot: { x: 270, y: 806, scale: 0.56 },
  },
  landscape: {
    outer: { x: 208, y: 50, w: 544, h: 327 },
    bezel: 22,
    screen: { x: 230, y: 72, w: 500, h: 283 },
    nameplate: { x: 230, y: 392, w: 500, h: 44 },
    mascot: { x: 104, y: 500, scale: 0.6 },
  },
};
