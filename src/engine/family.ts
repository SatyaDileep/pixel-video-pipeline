import { drawCharacter } from "./character";
import type { Ctx } from "./draw";
import { getFamilyState } from "./familyTimeline";
import { getFormat, type StageFormat } from "./format";
import { drawHouseSet } from "./houseSet";
import { drawHouseSetLandscape } from "./houseSetLandscape";
import { drawScreenOverlay } from "./set";

export function drawFamily(ctx: Ctx, t: number, format: StageFormat = "portrait") {
  const { stageW: W, stageH: H } = getFormat(format);
  const state = getFamilyState(t, format);

  if (format === "landscape") drawHouseSetLandscape(ctx, t, state.energy);
  else drawHouseSet(ctx, t, state.energy);

  // Warm pools under the adults, cooler under the baby, so the cast reads.
  const [geek, female, baby] = state.characters;
  drawGroundLight(ctx, geek.x, geek.y + 8 * geek.scale, "rgba(255, 180, 90, 0.16)", 96 * geek.scale);
  drawGroundLight(ctx, female.x, female.y + 8 * female.scale, "rgba(255, 140, 180, 0.13)", 90 * female.scale);
  drawGroundLight(ctx, baby.x, baby.y + 6 * baby.scale, "rgba(120, 240, 255, 0.16)", 70 * baby.scale);

  drawCharacter(ctx, geek);
  drawCharacter(ctx, female);
  drawCharacter(ctx, baby);

  drawScreenOverlay(ctx, t, W, H);

  // Thin neon frame around the stage.
  ctx.save();
  ctx.strokeStyle = "rgba(45, 226, 230, 0.24)";
  ctx.lineWidth = 2;
  ctx.strokeRect(8, 8, W - 16, H - 16);
  ctx.restore();
}

function drawGroundLight(ctx: Ctx, x: number, y: number, color: string, radius: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius * 0.5, radius * 2, radius);
  ctx.restore();
}
