import library from "../data/library.json";
import type { Ctx } from "../engine/draw";
import { drawHouseSet } from "../engine/houseSet";
import type { WeatherPreset } from "../engine/weather";
import { drawCozyKitchen } from "./cozyKitchen";
import { drawHouseExterior } from "./houseExterior";
import { drawServerRoom } from "./serverRoom";
import { drawWhiteboardRoom } from "./whiteboardRoom";

/**
 * Background / set registry.
 *
 * Metadata (labels, descriptions, supported weather, floor lines) lives in the
 * compact manifest `src/data/library.json`; this module attaches the draw
 * functions and exposes a tiny typed API:
 *
 *   drawSet(ctx, "server-room", t, { energy })
 *   drawSet(ctx, "house-exterior", t, { weather: "snowy", door: 0.6, beforeDoor })
 *   getSet("cozy-kitchen").floorY
 */

export type SetId =
  | "house-office"
  | "house-exterior"
  | "whiteboard-room"
  | "server-room"
  | "cozy-kitchen";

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
}

export interface SetDef {
  id: SetId;
  label: string;
  desc: string;
  /** Weather presets that change this set's rendering; "all" or a list. */
  weather: WeatherPreset[] | "all";
  /** Suggested stage-y floor line for character placement. */
  floorY: number;
  /** Suggested feet position for a single presenter. */
  charPos: [number, number];
  module: string;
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
};

interface ManifestSet {
  id: SetId;
  label: string;
  desc: string;
  weather: string[] | "all";
  floorY: number;
  charPos: [number, number];
  module: string;
}

export const SETS: SetDef[] = (library.sets as ManifestSet[]).map((s) => ({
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

export function drawSet(ctx: Ctx, id: SetId, t: number, opts: SetDrawOptions = {}) {
  const def = BY_ID.get(id);
  if (!def) throw new Error(`Unknown set id: ${id}`);
  def.draw(ctx, t, opts);
}

/** Does this set visibly react to the given weather preset? */
export function setSupportsWeather(id: SetId, weather: WeatherPreset): boolean {
  const def = BY_ID.get(id);
  if (!def) return false;
  return def.weather === "all" || def.weather.includes(weather);
}
