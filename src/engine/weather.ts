import { hash, type Ctx } from "./draw";

/**
 * Seasonal / weather presets. Everything is deterministic pixel-step animation
 * (squares, leaves, gust lines) rather than smooth alpha fades, matching the
 * discrete weather-accumulation approach used by pixel-art weather engines.
 */
export type WeatherPreset = "clear-night" | "snowy" | "windy" | "autumn";

export const WEATHER_PRESETS: WeatherPreset[] = ["clear-night", "snowy", "windy", "autumn"];

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function drawWeather(ctx: Ctx, preset: WeatherPreset, t: number, rect: Rect, scale = 1) {
  const area = (rect.w * rect.h) / (540 * 960);
  switch (preset) {
    case "snowy":
      drawWindStreaks(ctx, t, rect, Math.round(7 * scale), 0.1);
      drawSnowfall(ctx, t, rect, Math.round((110 + 80 * area) * scale), { wind: 24, settle: 0.06 });
      break;
    case "windy":
      drawWindStreaks(ctx, t, rect, Math.round((22 + 14 * area) * scale), 0.26);
      drawLeaves(ctx, t, rect, Math.round((8 + 10 * area) * scale), { wind: 150, swirl: 14 });
      break;
    case "autumn":
      drawWindStreaks(ctx, t, rect, Math.round(5 * scale), 0.08);
      drawLeaves(ctx, t, rect, Math.round((26 + 26 * area) * scale), { wind: 62, swirl: 22 });
      break;
    default:
      break;
  }
}

export interface SnowOpts {
  wind?: number;
  /** 0..1 share of flakes that settle on the bottom edge as little snow caps. */
  settle?: number;
  minSize?: number;
}

export function drawSnowfall(ctx: Ctx, t: number, rect: Rect, count: number, opts: SnowOpts = {}) {
  const wind = opts.wind ?? 16;
  const pad = 14;
  ctx.save();
  ctx.beginPath();
  ctx.rect(rect.x, rect.y, rect.w, rect.h);
  ctx.clip();

  for (let i = 0; i < count; i++) {
    const depth = hash(i * 2.7 + 3);
    const speed = 26 + depth * 64;
    const wobble = Math.sin(t * (0.9 + depth * 1.8) + i * 1.9) * (5 + depth * 8);
    const span = rect.h + pad * 2;
    const y = rect.y - pad + ((hash(i * 11.3 + 5) * span + t * speed * (0.85 + depth * 0.35)) % span);
    const spanX = rect.w + pad * 2;
    const x = rect.x - pad + ((((hash(i * 7.7 + 1) * spanX + t * wind * (0.5 + depth) + wobble) % spanX) + spanX) % spanX);
    const size = (opts.minSize ?? 1) + Math.floor(hash(i * 5.1 + 9) * 2.4);
    ctx.globalAlpha = 0.5 + depth * 0.45;
    ctx.fillStyle = i % 9 === 0 ? "#d7f1ff" : "#f6fcff";
    ctx.fillRect(Math.round(x), Math.round(y), size, size);
  }

  // A few flakes settle on the bottom edge as tiny pixel caps.
  const settle = opts.settle ?? 0;
  if (settle > 0) {
    const n = Math.round(count * settle);
    for (let i = 0; i < n; i++) {
      const x = rect.x + hash(i * 13.7 + 2) * rect.w;
      const w = 4 + Math.floor(hash(i * 4.1) * 8);
      const cycle = (t * 0.22 + hash(i * 6.9)) % 1;
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = "#eaf7ff";
      ctx.fillRect(Math.round(x), rect.y + rect.h - 2 - Math.floor(cycle * 2), w, 2);
    }
  }
  ctx.restore();
}

export function drawWindStreaks(ctx: Ctx, t: number, rect: Rect, count: number, alpha = 0.24) {
  if (count <= 0) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(rect.x, rect.y, rect.w, rect.h);
  ctx.clip();
  for (let i = 0; i < count; i++) {
    const depth = hash(i * 4.7 + 1);
    const speed = 190 + depth * 300;
    const len = 26 + depth * 78;
    const y = rect.y + hash(i * 8.3 + 5) * rect.h;
    const span = rect.w + len + 80;
    const x = rect.x - len - 40 + ((hash(i * 3.9 + 7) * span + t * speed) % span);
    const bend = (hash(i * 6.1) - 0.5) * 12;
    ctx.globalAlpha = alpha * (0.45 + depth * 0.55);
    ctx.strokeStyle = i % 5 === 0 ? "#ffffff" : "#cfe9ff";
    ctx.lineWidth = 1 + (depth > 0.7 ? 1 : 0);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(Math.round(x), Math.round(y));
    ctx.quadraticCurveTo(Math.round(x + len * 0.5), Math.round(y + bend), Math.round(x + len), Math.round(y));
    ctx.stroke();
  }
  ctx.restore();
}

export interface LeafOpts {
  /** Horizontal travel in px per second. */
  wind?: number;
  /** Sideways scallop width. */
  swirl?: number;
  /** Leaf size multiplier. */
  size?: number;
}

const LEAF_COLORS = ["#ff9f1c", "#e85d2a", "#c9372c", "#ffd166", "#b5651d", "#f4845f"];

export function drawLeaves(ctx: Ctx, t: number, rect: Rect, count: number, opts: LeafOpts = {}) {
  const wind = opts.wind ?? 50;
  const swirl = opts.swirl ?? 20;
  const sz = opts.size ?? 1;
  const pad = 20;
  ctx.save();
  ctx.beginPath();
  ctx.rect(rect.x, rect.y, rect.w, rect.h);
  ctx.clip();

  for (let i = 0; i < count; i++) {
    const depth = hash(i * 3.1 + 8);
    const fall = 22 + depth * 44;
    const cycle = 5.5 + hash(i * 7.3) * 4.5;
    const u = ((t / cycle + hash(i * 5.9 + 3)) % 1 + 1) % 1;
    const y = rect.y - pad + u * (rect.h + pad * 2);
    const spanX = rect.w + pad * 2;
    const x =
      rect.x -
      pad +
      ((((hash(i * 9.7 + 2) * spanX + t * wind * (0.35 + depth * 0.65) + Math.sin(t * (1.4 + depth) + i * 1.3) * swirl) % spanX) + spanX) % spanX);
    const s = (2.4 + depth * 2.2) * sz;
    const spin = t * (2.6 + depth * 3.2) + i * 1.7;
    const flip = Math.cos(spin * 1.3);
    const alphaFade = Math.min(1, u * 8) * Math.min(1, (1 - u) * 7);
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(Math.sin(spin) * 0.9);
    ctx.scale(Math.max(0.25, Math.abs(flip)), 1);
    ctx.globalAlpha = (0.55 + depth * 0.4) * alphaFade;
    ctx.fillStyle = LEAF_COLORS[i % LEAF_COLORS.length];
    ctx.fillRect(-s, -s * 0.45, s * 2, s * 0.9);
    ctx.fillRect(-s * 0.35, -s * 0.95, s * 0.7, s * 1.9);
    ctx.fillStyle = "rgba(60, 25, 10, 0.55)";
    ctx.fillRect(-s * 0.15, -s * 0.2, s * 0.3, s * 0.4);
    ctx.restore();
    void fall;
  }
  ctx.restore();
}

/** Static fallen leaves for autumn ground / sills. Deterministic. */
export function drawLeafLitter(ctx: Ctx, t: number, rect: Rect, count: number, seed = 0) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(rect.x, rect.y, rect.w, rect.h);
  ctx.clip();
  for (let i = 0; i < count; i++) {
    const x = rect.x + hash(i * 7.1 + seed) * rect.w;
    const y = rect.y + hash(i * 3.3 + seed + 2) * rect.h;
    const s = 2 + Math.floor(hash(i * 5.7 + seed) * 2);
    const flick = Math.sin(t * 1.3 + i) * 0.5 + 0.5;
    ctx.globalAlpha = 0.65 + flick * 0.2;
    ctx.fillStyle = LEAF_COLORS[i % LEAF_COLORS.length];
    ctx.fillRect(Math.round(x), Math.round(y), s * 2, s);
    ctx.fillRect(Math.round(x + s * 0.5), Math.round(y - s * 0.5), s, s * 2);
  }
  ctx.restore();
}
