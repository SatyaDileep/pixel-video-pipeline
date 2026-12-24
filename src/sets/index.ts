import library from "../data/library.json";
import type { Ctx } from "../engine/draw";
import type { StageFormat } from "../engine/format";
import { drawHouseSet } from "../engine/houseSet";
import { drawHouseSetLandscape } from "../engine/houseSetLandscape";
import type { WeatherPreset } from "../engine/weather";
import { drawCozyKitchen } from "./cozyKitchen";
import { drawCozyKitchenLandscape } from "./cozyKitchenLandscape";
import { drawHouseExterior } from "./houseExterior";
import { drawHouseExteriorLandscape } from "./houseExteriorLandscape";
import { drawPaddyField } from "./paddyField";
import { drawPaddyFieldLandscape } from "./paddyFieldLandscape";
import { drawServerRoom } from "./serverRoom";
import { drawServerRoomLandscape } from "./serverRoomLandscape";
import { drawWhiteboardRoom } from "./whiteboardRoom";
import { drawWhiteboardRoomLandscape } from "./whiteboardRoomLandscape";

/**
 * Background / set registry.
 *
 * Metadata (labels, descriptions, supported weather, floor lines, camera /
 * character placement for both 9:16 and 16:9) lives in the compact manifest
 * `src/data/library.json`; this module attaches the draw functions and exposes
 * a tiny typed API:
 *
 *   drawSet(ctx, "server-room", t, { energy })
 *   drawSet(ctx, "house-office", t, { energy, format: "landscape" })
 *   drawSet(ctx, "house-exterior", t, { weather: "snowy", door: 0.6, beforeDoor })
 *   getSetLayout("cozy-kitchen", "landscape").charPos
 */

export type SetId =
  | "house-office"
  | "house-exterior"
  | "whiteboard-room"
  | "server-room"
  | "cozy-kitchen"
  | "paddy-field";

export interface SetDrawOptions {
  /** 0..1 liveliness hint (screen glow, ambient pulse). */
  energy?: number;
  /** Weather preset for sets that animate weather (window/outdoors). */
  weather?: WeatherPreset;
  /** Exterior only: door open amount, 0 shut .. 1 fully open. */
  door?: number;
  /** Exterior only: porch/window lights. */
  lightsOn?: boolean;
  /** Exterior only: draw inside the doorway before the door leaf. */
  beforeDoor?: (ctx: Ctx) => void;
  /** Stage format: portrait (540x960) or landscape (960x540). Default portrait. */
  format?: StageFormat;
}

export interface SetLayout {
  /** Suggested stage-y floor line for character placement. */
  floorY: number;
  /** Suggested feet position for a single presenter. */
  charPos: [number, number];
  /** Exterior only: clickable doorway rect in stage coordinates. */
  door?: { x: number; y: number; w: number; h: number };
}

export interface SetDef extends SetLayout {
  id: SetId;
  label: string;
  desc: string;
  /** Weather presets that change this set's rendering; "all" or a list. */
  weather: WeatherPreset[] | "all";
  module: string;
  /** Native 16:9 layout metadata (floor line, presenter spot, doorway rect). */
  landscape: SetLayout;
  draw: (ctx: Ctx, t: number, opts?: SetDrawOptions) => void;
}

type Drawer = (ctx: Ctx, t: number, opts: SetDrawOptions) => void;

const DRAWERS: Record<SetId, Drawer> = {
  "house-office": (ctx, t, o) => drawHouseSet(ctx, t, o.energy ?? 0.3, o.weather),
  "house-exterior": (ctx, t, o) =>
    drawHouseExterior(ctx, t, {
      weather: o.weather ?? "clear-night",
      door: o.door,
      lightsOn: o.lightsOn,
      beforeDoor: o.beforeDoor,
    }),
  "whiteboard-room": (ctx, t, o) => drawWhiteboardRoom(ctx, t, o.energy ?? 0.3, o.weather),
  "server-room": (ctx, t, o) => drawServerRoom(ctx, t, o.energy ?? 0.3, o.weather),
  "cozy-kitchen": (ctx, t, o) => drawCozyKitchen(ctx, t, o.energy ?? 0.3, o.weather),
  "paddy-field": (ctx, t, o) => drawPaddyField(ctx, t, o.energy ?? 0.3, o.weather),
};

const LANDSCAPE_DRAWERS: Record<SetId, Drawer> = {
  "house-office": (ctx, t, o) => drawHouseSetLandscape(ctx, t, o.energy ?? 0.3, o.weather),
  "house-exterior": (ctx, t, o) =>
    drawHouseExteriorLandscape(ctx, t, {
      weather: o.weather ?? "clear-night",
      door: o.door,
      lightsOn: o.lightsOn,
      beforeDoor: o.beforeDoor,
    }),
  "whiteboard-room": (ctx, t, o) => drawWhiteboardRoomLandscape(ctx, t, o.energy ?? 0.3, o.weather),
  "server-room": (ctx, t, o) => drawServerRoomLandscape(ctx, t, o.energy ?? 0.3, o.weather),
  "cozy-kitchen": (ctx, t, o) => drawCozyKitchenLandscape(ctx, t, o.energy ?? 0.3, o.weather),
  "paddy-field": (ctx, t, o) => drawPaddyFieldLandscape(ctx, t, o.energy ?? 0.3, o.weather),
};

interface ManifestSet {
  id: SetId;
  label: string;
  desc: string;
  weather: string[] | "all";
  floorY: number;
  charPos: [number, number];
  door?: { x: number; y: number; w: number; h: number };
  landscape: SetLayout;
  module: string;
}

export const SETS: SetDef[] = (library.sets as unknown as ManifestSet[]).map((s) => ({
  ...s,
  weather: s.weather === "all" ? "all" : (s.weather as WeatherPreset[]),
  draw: (ctx, t, opts = {}) => DRAWERS[s.id](ctx, t, opts),
}));

export const SET_IDS: SetId[] = SETS.map((s) => s.id);

const BY_ID = new Map<SetId, SetDef>(SETS.map((s) => [s.id, s]));

export function getSet(id: SetId): SetDef {
  const def = BY_ID.get(id);
  if (!def) throw new Error(`Unknown set id: ${id}`);
  return def;
}

/** Floor line, presenter spot and doorway rect for the requested format. */
export function getSetLayout(id: SetId, format: StageFormat = "portrait"): SetLayout {
  const def = getSet(id);
  if (format === "landscape") return def.landscape;
  return { floorY: def.floorY, charPos: def.charPos, door: def.door };
}

export function drawSet(ctx: Ctx, id: SetId, t: number, opts: SetDrawOptions = {}) {
  const def = BY_ID.get(id);
  if (!def) throw new Error(`Unknown set id: ${id}`);
  const drawer = opts.format === "landscape" ? LANDSCAPE_DRAWERS[id] : DRAWERS[id];
  drawer(ctx, t, opts);
}

/** Does this set visibly react to the given weather preset? */
export function setSupportsWeather(id: SetId, weather: WeatherPreset): boolean {
  const def = BY_ID.get(id);
  if (!def) return false;
  return def.weather === "all" || def.weather.includes(weather);
}
