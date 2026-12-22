import { drawCharacter } from "./character";
import { STAGE_H, STAGE_W } from "./constants";
import { getDemoState } from "./demoTimeline";
import type { Ctx } from "./draw";
import { drawConfetti } from "./pixelfx";
import { drawFloorGlow, drawScreenOverlay, drawSpotlight, drawVoidSet } from "./set";

export function drawDemo(ctx: Ctx, t: number) {
  const state = getDemoState(t);

  drawVoidSet(ctx, t, state.energy);
  drawSpotlight(ctx, state.character.x, 510, 280, 0.1 + state.energy * 0.05);
  drawFloorGlow(ctx, state.character.x, 720, state.energy);
  drawCharacter(ctx, state.character);
  drawConfetti(ctx, t, 6.5, 3.4);
  drawScreenOverlay(ctx, t);

  // Thin neon frame around the stage.
  ctx.save();
  ctx.strokeStyle = "rgba(45, 226, 230, 0.28)";
  ctx.lineWidth = 2;
  ctx.strokeRect(8, 8, STAGE_W - 16, STAGE_H - 16);
  ctx.restore();
}
