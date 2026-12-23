import { drawCharacter } from "./character";
import { getDemoState } from "./demoTimeline";
import type { Ctx } from "./draw";
import { getFormat, type StageFormat } from "./format";
import { drawConfetti } from "./pixelfx";
import { drawFloorGlow, drawScreenOverlay, drawSpotlight, drawVoidSet } from "./set";

export function drawDemo(ctx: Ctx, t: number, format: StageFormat = "portrait") {
  const { stageW: W, stageH: H } = getFormat(format);
  const state = getDemoState(t, format);
  const c = state.character;

  drawVoidSet(ctx, t, state.energy, format);
  const spotY = c.y - 210 * c.scale;
  drawSpotlight(ctx, c.x, spotY, 280 * c.scale, 0.1 + state.energy * 0.05);
  drawFloorGlow(ctx, c.x, c.y + 8 * c.scale, state.energy);
  drawCharacter(ctx, c);
  drawConfetti(ctx, t, 6.5, 3.4, W, H);
  drawScreenOverlay(ctx, t, W, H);

  // Thin neon frame around the stage.
  ctx.save();
  ctx.strokeStyle = "rgba(45, 226, 230, 0.28)";
  ctx.lineWidth = 2;
  ctx.strokeRect(8, 8, W - 16, H - 16);
  ctx.restore();
}
