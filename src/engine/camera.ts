import { clamp, easeInOut, type Ctx } from "./draw";
import { STAGE_H, STAGE_W } from "./constants";

/**
 * 2D camera over a stage-sized "world" canvas (540x960 portrait, 960x540
 * landscape). Camera x/y is the world point shown at the centre of the stage;
 * zoom > 1 magnifies world pixels. Worlds are always rendered at stage
 * resolution and blitted nearest-neighbour, so zooming keeps chunky pixel-art
 * pixels instead of showing smooth vector edges.
 */
export interface Camera {
  x: number;
  y: number;
  zoom: number;
  rot?: number;
  snap?: boolean;
}

export type CameraEase = (u: number) => number;

export interface CameraKey extends Camera {
  t: number;
  ease?: CameraEase;
}

export const easeIn: CameraEase = (u) => u * u * u;
export const linear: CameraEase = (u) => u;

/** Sample a keyframed camera path. Keys must be sorted by `t`. */
export function sampleCamera(keys: CameraKey[], t: number): Camera {
  if (keys.length === 0) return { x: STAGE_W / 2, y: STAGE_H / 2, zoom: 1 };
  if (t <= keys[0].t) return cameraOf(keys[0]);
  const last = keys[keys.length - 1];
  if (t >= last.t) return cameraOf(last);

  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1].t) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const u = clamp((t - a.t) / Math.max(0.0001, b.t - a.t));
  const e = (b.ease ?? easeInOut)(u);
  return {
    x: a.x + (b.x - a.x) * e,
    y: a.y + (b.y - a.y) * e,
    zoom: a.zoom + (b.zoom - a.zoom) * e,
    rot: (a.rot ?? 0) + ((b.rot ?? 0) - (a.rot ?? 0)) * e,
  };
}

function cameraOf(k: CameraKey): Camera {
  return { x: k.x, y: k.y, zoom: k.zoom, rot: k.rot ?? 0 };
}

/** Add a little deterministic handheld / impact shake, in screen pixels. */
export function withShake(cam: Camera, t: number, amp: number, freq = 42): Camera {
  if (amp <= 0) return cam;
  const z = Math.max(0.001, cam.zoom);
  return {
    ...cam,
    x: cam.x + (Math.sin(t * freq) * 0.6 + Math.sin(t * freq * 1.71 + 1.3) * 0.4) * (amp / z),
    y: cam.y + (Math.cos(t * freq * 1.13) * 0.6 + Math.sin(t * freq * 1.87 + 0.4) * 0.4) * (amp / z),
    rot: (cam.rot ?? 0) + Math.sin(t * freq * 0.91) * amp * 0.0009,
  };
}

/**
 * Blit a world canvas through the camera onto the stage.
 * The centre is snapped to whole stage pixels so a steady shot never shimmers.
 */
export function blitWorld(
  ctx: Ctx,
  world: HTMLCanvasElement,
  cam: Camera,
  background = "#05030b",
  stageW = STAGE_W,
  stageH = STAGE_H,
) {
  const z = Math.max(0.01, cam.zoom);
  const cx = cam.snap === false ? cam.x : Math.round(cam.x * z) / z;
  const cy = cam.snap === false ? cam.y : Math.round(cam.y * z) / z;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, stageW, stageH);
  ctx.imageSmoothingEnabled = false;
  ctx.translate(stageW / 2, stageH / 2);
  if (cam.rot) ctx.rotate(cam.rot);
  ctx.scale(z, z);
  ctx.translate(-cx, -cy);
  ctx.drawImage(world, 0, 0);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Small world-canvas pool so every frame reuses the same offscreen buffers.
// ---------------------------------------------------------------------------

const worlds = new Map<string, HTMLCanvasElement>();

export function getWorld(id: string, w = STAGE_W, h = STAGE_H): HTMLCanvasElement {
  const key = `${id}:${w}x${h}`;
  let c = worlds.get(key);
  if (!c) {
    c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    worlds.set(key, c);
  }
  return c;
}

/** Clear the world canvas and draw the scene into it in world coordinates. */
export function renderWorld(id: string, draw: (ctx: Ctx) => void, w = STAGE_W, h = STAGE_H): HTMLCanvasElement {
  const canvas = getWorld(id, w, h);
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = false;
    ctx.save();
    draw(ctx);
    ctx.restore();
  }
  return canvas;
}
