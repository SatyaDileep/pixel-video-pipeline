import * as confetti from "pixelfx/fx/ui/confetti";
import { composite, createFrame, createFx } from "pixelfx";
import { STAGE_H, STAGE_W } from "./constants";
import type { Ctx } from "./draw";

let off: HTMLCanvasElement | null = null;
let offCtx: CanvasRenderingContext2D | null = null;
let offW = 0;
let offH = 0;

/**
 * Draw a pixelfx effect over the stage. Effects render at 1x, so we draw into a
 * half-resolution buffer and upscale it 2x with smoothing off. That keeps the
 * effect's pixels the same size as the rest of the world, in either format.
 */
export function drawConfetti(
  ctx: Ctx,
  t: number,
  start: number,
  duration: number,
  stageW: number = STAGE_W,
  stageH: number = STAGE_H,
) {
  const local = t - start;
  if (local < 0 || local > duration) return;

  const scale = 2;
  const fw = Math.max(1, Math.round(stageW / scale));
  const fh = Math.max(1, Math.round(stageH / scale));

  if (!off || offW !== fw || offH !== fh) {
    off = document.createElement("canvas");
    off.width = fw;
    off.height = fh;
    offCtx = off.getContext("2d");
    offW = fw;
    offH = fh;
  }
  if (!offCtx) return;

  const frame = createFrame(fw, fh);
  const fx = createFx(confetti, {
    x: fw / 2,
    y: fh - 44,
    seed: 11,
    light: 1.1,
  });

  const steps = Math.max(1, Math.round(local * 60));
  for (let i = 0; i < steps; i++) fx.update(1 / 60);

  fx.draw(frame, "back");
  fx.draw(frame, "front");

  const out = new Uint8ClampedArray(fw * fh * 4);
  composite(frame, out, null);

  const image = new ImageData(out, fw, fh);
  offCtx.clearRect(0, 0, fw, fh);
  offCtx.putImageData(image, 0, 0);

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(off, 0, 0, fw, fh, 0, 0, stageW, stageH);
  ctx.restore();
}
