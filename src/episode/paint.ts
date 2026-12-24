import { drawCharacter } from "../engine/character";
import { clamp, easeOut, hash, smoothstep, type Ctx } from "../engine/draw";
import { getFormat, type StageFormat } from "../engine/format";
import { drawVoidSet } from "../engine/set";
import type {
  CharacterKind,
  CharacterState,
  Gesture,
  LipSyncData,
  MouthShape,
} from "../engine/types";
import { drawSet, type SetId } from "../sets";
import type { DiagramColor } from "./types";

export const PIXEL_FONT = '"Press Start 2P", monospace';

export const PALETTE = {
  ink: "#17111f",
  paper: "#fff8ee",
  cyan: "#2de2e6",
  pink: "#ff2d6f",
  yellow: "#ffe03c",
  green: "#7cfc9e",
  muted: "#b9c8e8",
  dim: "#7f8db3",
  bg: "#0b0716",
  panel: "rgba(10, 7, 22, 0.92)",
} as const;

export const DIAGRAM_COLORS: Record<DiagramColor, { main: string; soft: string; shine: string }> = {
  cyan: { main: "#2de2e6", soft: "rgba(45, 226, 230, 0.14)", shine: "rgba(45, 226, 230, 0.28)" },
  pink: { main: "#ff2d6f", soft: "rgba(255, 45, 111, 0.14)", shine: "rgba(255, 45, 111, 0.28)" },
  yellow: { main: "#ffe03c", soft: "rgba(255, 224, 60, 0.14)", shine: "rgba(255, 224, 60, 0.28)" },
  green: { main: "#7cfc9e", soft: "rgba(124, 252, 158, 0.14)", shine: "rgba(124, 252, 158, 0.28)" },
};

export function paletteFor(color: DiagramColor | undefined, fallback: DiagramColor = "cyan") {
  return DIAGRAM_COLORS[color ?? fallback] ?? DIAGRAM_COLORS[fallback];
}

// ---------------------------------------------------------------------------
// Pixel text
// ---------------------------------------------------------------------------

export function setPixelFont(ctx: Ctx, size: number) {
  ctx.font = `${size}px ${PIXEL_FONT}`;
}

export function measurePix(ctx: Ctx, text: string, size: number): number {
  ctx.save();
  setPixelFont(ctx, size);
  const w = ctx.measureText(text).width;
  ctx.restore();
  return w;
}

/** Largest integer font size (<= maxSize, >= minSize) at which every line fits maxWidth. */
export function fitFontSize(
  ctx: Ctx,
  texts: string | string[],
  maxWidth: number,
  maxSize: number,
  minSize = 6,
): number {
  const arr = Array.isArray(texts) ? texts : [texts];
  let size = Math.max(minSize, Math.floor(maxSize));
  ctx.save();
  for (let pass = 0; pass < 2; pass++) {
    for (const t of arr) {
      setPixelFont(ctx, size);
      const w = ctx.measureText(t).width;
      if (w > maxWidth && w > 0) {
        size = Math.max(minSize, Math.floor((size * maxWidth) / w));
      }
    }
  }
  ctx.restore();
  return Math.max(minSize, size);
}

export function wrapLines(ctx: Ctx, text: string, maxWidth: number, size: number): string[] {
  ctx.save();
  setPixelFont(ctx, size);
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (const word of words) {
    const test = cur ? `${cur} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth || !cur) {
      cur = test;
    } else {
      lines.push(cur);
      cur = word;
    }
  }
  if (cur) lines.push(cur);
  ctx.restore();
  return lines.length ? lines : [""];
}

/** Largest font size so the text wraps into <= maxLines at maxWidth. */
export function fitWrappedSize(
  ctx: Ctx,
  text: string,
  maxWidth: number,
  maxLines: number,
  maxSize: number,
  minSize = 7,
): number {
  let size = Math.max(minSize, Math.floor(maxSize));
  while (size > minSize && wrapLines(ctx, text, maxWidth, size).length > maxLines) size--;
  return size;
}

export interface PixTextOpts {
  size: number;
  color: string;
  align?: CanvasTextAlign;
  /** "middle" by default so y is the vertical centre of the glyph box. */
  baseline?: CanvasTextBaseline;
  shadow?: boolean;
  shadowOffset?: number;
  alpha?: number;
}

export function drawPixText(ctx: Ctx, text: string, x: number, y: number, opts: PixTextOpts) {
  ctx.save();
  ctx.globalAlpha *= clamp(opts.alpha ?? 1);
  setPixelFont(ctx, opts.size);
  ctx.textAlign = opts.align ?? "left";
  ctx.textBaseline = opts.baseline ?? "middle";
  const so = opts.shadowOffset ?? Math.max(2, Math.round(opts.size * 0.16));
  if (opts.shadow !== false) {
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(text, Math.round(x + so), Math.round(y + so));
  }
  ctx.fillStyle = opts.color;
  ctx.fillText(text, Math.round(x), Math.round(y));
  ctx.restore();
}

export interface WrappedTextOpts {
  size: number;
  color: string;
  align?: CanvasTextAlign;
  /** Line box height in stage px. */
  lineHeight?: number;
  shadow?: boolean;
  alpha?: number;
  maxLines?: number;
}

/** Draws wrapped text from the top of the block; returns the block height in stage px. */
export function drawWrappedText(
  ctx: Ctx,
  text: string,
  x: number,
  yTop: number,
  maxWidth: number,
  opts: WrappedTextOpts,
): number {
  const lines = wrapLines(ctx, text, maxWidth, opts.size).slice(0, opts.maxLines ?? 99);
  const lh = opts.lineHeight ?? Math.round(opts.size * 1.55);
  lines.forEach((line, i) => {
    drawPixText(ctx, line, x, yTop + i * lh + lh / 2, {
      size: opts.size,
      color: opts.color,
      align: opts.align ?? "left",
      shadow: opts.shadow ?? true,
      alpha: opts.alpha,
    });
  });
  return lines.length * lh;
}

// ---------------------------------------------------------------------------
// Panels / decoration
// ---------------------------------------------------------------------------

export interface PanelOpts {
  fill: string;
  border?: string;
  borderW?: number;
  shadow?: string;
  shadowOff?: number;
  alpha?: number;
}

export function drawPanel(ctx: Ctx, x: number, y: number, w: number, h: number, opts: PanelOpts) {
  ctx.save();
  ctx.globalAlpha *= clamp(opts.alpha ?? 1);
  const X = Math.round(x);
  const Y = Math.round(y);
  const W = Math.round(w);
  const H = Math.round(h);
  const sh = opts.shadowOff ?? 6;
  if (opts.shadow) {
    ctx.fillStyle = opts.shadow;
    ctx.fillRect(X + sh, Y + sh, W, H);
  }
  ctx.fillStyle = opts.fill;
  ctx.fillRect(X, Y, W, H);
  if (opts.border) {
    const bw = opts.borderW ?? 3;
    ctx.strokeStyle = opts.border;
    ctx.lineWidth = bw;
    ctx.strokeRect(X + bw / 2, Y + bw / 2, W - bw, H - bw);
  }
  ctx.restore();
}

export function drawCornerBrackets(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  len: number,
  color: string,
  lw = 3,
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = "square";
  const X = Math.round(x);
  const Y = Math.round(y);
  const R = Math.round(x + w);
  const B = Math.round(y + h);
  // top-left
  ctx.beginPath();
  ctx.moveTo(X, Y + len);
  ctx.lineTo(X, Y);
  ctx.lineTo(X + len, Y);
  // top-right
  ctx.moveTo(R - len, Y);
  ctx.lineTo(R, Y);
  ctx.lineTo(R, Y + len);
  // bottom-right
  ctx.moveTo(R, B - len);
  ctx.lineTo(R, B);
  ctx.lineTo(R - len, B);
  // bottom-left
  ctx.moveTo(X + len, B);
  ctx.lineTo(X, B);
  ctx.lineTo(X, B - len);
  ctx.stroke();
  ctx.restore();
}

export function drawBlueprintGrid(ctx: Ctx, format: StageFormat, color = "rgba(45, 226, 230, 0.055)") {
  const { stageW: W, stageH: H } = getFormat(format);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  const step = 28;
  ctx.beginPath();
  for (let x = step; x < W; x += step) {
    ctx.moveTo(Math.round(x) + 0.5, 0);
    ctx.lineTo(Math.round(x) + 0.5, H);
  }
  for (let y = step; y < H; y += step) {
    ctx.moveTo(0, Math.round(y) + 0.5);
    ctx.lineTo(W, Math.round(y) + 0.5);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawStageBackdrop(
  ctx: Ctx,
  t: number,
  format: StageFormat,
  opts: { set?: SetId; energy?: number; dim?: number; grid?: boolean } = {},
) {
  const { stageW: W, stageH: H } = getFormat(format);
  const energy = opts.energy ?? 0.28;
  if (opts.set) drawSet(ctx, opts.set, t, { energy, format });
  else drawVoidSet(ctx, t, energy, format);
  if (opts.dim && opts.dim > 0) {
    ctx.fillStyle = `rgba(5, 3, 14, ${clamp(opts.dim)})`;
    ctx.fillRect(0, 0, W, H);
  }
  if (opts.grid) drawBlueprintGrid(ctx, format);
}

export function drawGlitchBars(ctx: Ctx, t: number, format: StageFormat, alpha = 1) {
  const { stageW: W, stageH: H } = getFormat(format);
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const y = Math.floor(hash(i * 7.1 + 2) * H);
    const bw = 60 + hash(i * 3.3 + Math.floor(t * 9)) * 220;
    const travel = (t * (90 + i * 45) + hash(i * 5.7) * W) % (W + bw);
    const x = i % 2 === 0 ? travel - bw : W - travel;
    ctx.globalAlpha = alpha * (0.05 + hash(i * 2.9) * 0.07) * clamp(t * 2);
    ctx.fillStyle = i % 2 === 0 ? PALETTE.cyan : PALETTE.pink;
    ctx.fillRect(Math.round(x), y, Math.round(bw), 3);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Pixel mascot (geek character) helpers
// ---------------------------------------------------------------------------

const FALLBACK_MOUTHS: MouthShape[] = ["A", "C", "B", "D", "B", "C", "A", "F"];

/** Deterministic periodic blink. */
export function idleBlink(t: number, seed = 0): number {
  const period = 2.6 + hash(seed * 3.1 + 0.5) * 1.9;
  const phase = hash(seed * 7.3 + 1) * period;
  const x = (t + phase) % period;
  const d = Math.abs(x - 0.09);
  return d < 0.075 ? smoothstep(clamp(1 - d / 0.075)) : 0;
}

export function lipMouth(
  lipsync: LipSyncData | null | undefined,
  voiceT: number,
  talking: boolean,
): MouthShape {
  if (!talking) return "X";
  if (lipsync) {
    const cue = lipsync.mouthCues.find((c) => voiceT >= c.start && voiceT < c.end);
    if (cue) return cue.value;
  }
  return FALLBACK_MOUTHS[Math.floor(Math.max(0, voiceT) * 11) % FALLBACK_MOUTHS.length];
}

export interface VoiceSpan {
  start: number;
  end: number;
}

/** Vary presenter gestures across the VO so a monologue never looks frozen. */
export function talkGesture(t: number, span: VoiceSpan, base: string): Gesture {
  if (t < span.start || t >= span.end) return "idle";
  const u = (t - span.start) / Math.max(0.001, span.end - span.start);
  switch (base) {
    case "explain":
      if (u < 0.26) return "explain";
      if (u < 0.46) return "point";
      if (u < 0.72) return "explain";
      if (u < 0.86) return "point";
      return "adjust";
    case "point":
      return u < 0.6 ? "point" : "explain";
    case "wave":
      return u < 0.75 ? "wave" : "explain";
    case "think":
      return "think";
    case "hips":
    case "count":
    case "laugh":
      // Regional poses hold for the whole line (the rig animates them).
      return base as Gesture;
    default:
      return base as Gesture;
  }
}

export interface MascotOpts {
  t: number;
  x: number;
  y: number;
  scale: number;
  gesture: Gesture;
  flip?: 1 | -1;
  mouth?: MouthShape;
  kind?: CharacterKind;
  seed?: number;
  lookX?: number;
  lookY?: number;
  browRaise?: number;
  browTilt?: number;
  headTilt?: number;
  jumpT?: number | null;
  turn?: number;
  walkAmount?: number;
  lean?: number;
}

export function drawMascot(ctx: Ctx, o: MascotOpts) {
  const state: CharacterState = {
    x: o.x,
    y: o.y,
    scale: o.scale,
    flip: o.flip ?? 1,
    t: o.t,
    walkPhase: 0,
    walkAmount: o.walkAmount ?? 0,
    jumpT: o.jumpT ?? null,
    gesture: o.gesture,
    mouth: o.mouth ?? "X",
    blink: idleBlink(o.t, o.seed ?? 0),
    lookX: o.lookX ?? 0.05,
    lookY: o.lookY ?? 0,
    browRaise: o.browRaise ?? 0.06,
    browTilt: o.browTilt ?? 0,
    headTilt: (o.headTilt ?? 0) + Math.sin(o.t * 1.7 + (o.seed ?? 0)) * 0.008,
    lean: o.lean ?? 0,
    kind: o.kind ?? "geek",
    turn: o.turn,
  };
  drawCharacter(ctx, state);
}

/** Small "▶" style pop-in helper for staggered reveals. */
export function popAt(t: number, start: number, dur = 0.22): number {
  if (t < start) return 0;
  return easeOut(clamp((t - start) / dur));
}
