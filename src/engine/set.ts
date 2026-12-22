import { clamp, fillEllipse, hash, line, type Ctx } from "./draw";
import { STAGE_H, STAGE_W } from "./constants";

const HORIZON = 622;

export function drawVoidSet(ctx: Ctx, t: number, energy = 0) {
  const W = STAGE_W;
  const H = STAGE_H;

  const sky = ctx.createLinearGradient(0, 0, 0, HORIZON);
  sky.addColorStop(0, "#06030e");
  sky.addColorStop(0.45, "#16092e");
  sky.addColorStop(0.8, "#2c0e47");
  sky.addColorStop(1, "#4a1355");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, HORIZON + 2);

  drawStars(ctx, t);
  drawSun(ctx, t, energy);
  drawCity(ctx, t);
  drawGround(ctx, t, energy);
  drawFloatingCode(ctx, t);
  drawHorizonGlow(ctx, energy);
}

function drawStars(ctx: Ctx, t: number) {
  for (let i = 0; i < 78; i++) {
    const x = hash(i * 3.1) * STAGE_W;
    const y = hash(i * 7.7 + 20) * (HORIZON - 70);
    const twinkle = 0.45 + 0.55 * Math.sin(t * (1.1 + hash(i) * 2.2) + i * 1.7);
    const big = hash(i * 11.3) > 0.88;
    ctx.globalAlpha = 0.18 + twinkle * 0.62;
    ctx.fillStyle = big ? "#bff7ff" : i % 5 === 0 ? "#ffb7e8" : "#ffffff";
    if (big) {
      ctx.fillRect(Math.round(x) - 1, Math.round(y), 3, 1);
      ctx.fillRect(Math.round(x), Math.round(y) - 1, 1, 3);
    } else {
      ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
  }
  ctx.globalAlpha = 1;
}

function drawSun(ctx: Ctx, t: number, energy: number) {
  const cx = STAGE_W / 2;
  const cy = 462;
  const r = 168;
  const pulse = 0.5 + 0.5 * Math.sin(t * 1.4) + energy * 0.4;

  const glow = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 1.7);
  glow.addColorStop(0, `rgba(255, 150, 80, ${0.22 + energy * 0.12})`);
  glow.addColorStop(0.55, `rgba(255, 45, 111, ${0.12 + energy * 0.08})`);
  glow.addColorStop(1, "rgba(255, 45, 111, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(cx - r * 2, cy - r * 2, r * 4, r * 4);

  const grad = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  grad.addColorStop(0, "#ffe36e");
  grad.addColorStop(0.42, "#ff9f1c");
  grad.addColorStop(0.75, "#ff3d81");
  grad.addColorStop(1, "#a4118a");

  for (let y = -r; y < r; y += 8) {
    if (y > 24 && Math.floor((y + 24) / 8) % 3 === 0) continue;
    const half = Math.sqrt(Math.max(0, r * r - y * y));
    ctx.fillStyle = grad;
    ctx.fillRect(cx - half, cy + y, half * 2, 8);
  }

  ctx.save();
  ctx.globalAlpha = 0.45 + pulse * 0.25;
  ctx.strokeStyle = "#ff7ab8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawCity(ctx: Ctx, t: number) {
  let x = -18;
  let i = 0;
  while (x < STAGE_W + 20) {
    const w = 24 + hash(i * 4.1 + 3) * 42;
    const h = 26 + hash(i * 8.3 + 7) * 118;
    const top = HORIZON - h;
    ctx.fillStyle = "#090512";
    ctx.fillRect(x, top, w, h + 24);
    ctx.fillStyle = "#120a20";
    ctx.fillRect(x, top, w, 5);

    if (hash(i * 5.9) > 0.4) {
      line(ctx, x + w / 2, top, x + w / 2, top - 16 - hash(i) * 22, "#120a20", 2);
      ctx.fillStyle = Math.sin(t * 3 + i) > 0.55 ? "#ff3d81" : "#3a1b3c";
      ctx.fillRect(x + w / 2 - 1, top - 18 - hash(i) * 22, 3, 3);
    }

    const cols = Math.max(1, Math.floor((w - 8) / 9));
    const rows = Math.max(1, Math.floor((h - 10) / 12));
    for (let wy = 0; wy < rows; wy++) {
      for (let wx = 0; wx < cols; wx++) {
        if (hash(i * 31 + wy * 7 + wx * 3) > 0.58) {
          ctx.fillStyle =
            hash(i * 17 + wy * 5 + wx) > 0.72 ? "rgba(255, 61, 129, 0.6)" : "rgba(45, 226, 230, 0.45)";
          ctx.fillRect(x + 5 + wx * 9, top + 10 + wy * 12, 4, 5);
        }
      }
    }
    x += w + 2 + hash(i * 3.3) * 8;
    i++;
  }
}

function drawGround(ctx: Ctx, t: number, energy: number) {
  const floor = ctx.createLinearGradient(0, HORIZON, 0, STAGE_H);
  floor.addColorStop(0, "#130a23");
  floor.addColorStop(0.45, "#0b0616");
  floor.addColorStop(1, "#05030b");
  ctx.fillStyle = floor;
  ctx.fillRect(0, HORIZON, STAGE_W, STAGE_H - HORIZON);

  // Vertical perspective lines.
  for (let k = -15; k <= 15; k++) {
    const bottomX = STAGE_W / 2 + k * 46;
    const alpha = 0.1 + (1 - Math.abs(k) / 16) * 0.08;
    line(ctx, STAGE_W / 2, HORIZON, bottomX, STAGE_H, `rgba(45, 226, 230, ${alpha})`, 1);
  }

  // Horizontal lines rolling toward the viewer.
  const phase = (t * 0.18) % 1;
  for (let i = 0; i < 23; i++) {
    const p = (i + phase) / 23;
    const y = HORIZON + Math.pow(p, 2.6) * (STAGE_H - HORIZON);
    const alpha = 0.05 + p * (0.24 + energy * 0.12);
    line(ctx, 0, y, STAGE_W, y, `rgba(255, 61, 129, ${alpha})`, 1 + p * 1.2);
  }

  // A couple of brighter cyan lines for depth.
  for (const k of [-6, 0, 6]) {
    const bottomX = STAGE_W / 2 + k * 46;
    line(ctx, STAGE_W / 2, HORIZON, bottomX, STAGE_H, "rgba(45, 226, 230, 0.16)", 2);
  }
}

function drawFloatingCode(ctx: Ctx, t: number) {
  const glyphs = ["{ }", "</>", "01", "=>", "#", "λ", "[ ]", "++", "0x1F", "//"];
  for (let i = 0; i < 16; i++) {
    const speed = 8 + hash(i * 3.7) * 18;
    const span = STAGE_H + 120;
    let y = (hash(i * 9.1 + 4) * span - t * speed) % span;
    if (y < 0) y += span;
    const x = 18 + hash(i * 5.3 + 9) * (STAGE_W - 36);
    const cyan = hash(i * 2.2) > 0.42;
    ctx.save();
    ctx.globalAlpha = 0.12 + hash(i * 7.1) * 0.16;
    ctx.fillStyle = cyan ? "#2de2e6" : "#ff3d81";
    ctx.font = `${9 + Math.floor(hash(i * 11.9) * 4)}px monospace`;
    ctx.textAlign = "center";
    ctx.fillText(glyphs[i % glyphs.length], x, y);
    ctx.restore();
  }
}

function drawHorizonGlow(ctx: Ctx, energy: number) {
  const g = ctx.createLinearGradient(0, HORIZON - 24, 0, HORIZON + 30);
  g.addColorStop(0, "rgba(255, 61, 129, 0)");
  g.addColorStop(0.45, `rgba(255, 61, 129, ${0.3 + energy * 0.15})`);
  g.addColorStop(0.55, `rgba(45, 226, 230, ${0.28 + energy * 0.1})`);
  g.addColorStop(1, "rgba(45, 226, 230, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, HORIZON - 24, STAGE_W, 56);
}

export function drawScreenOverlay(ctx: Ctx, t: number) {
  // Scanlines.
  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = "#000000";
  for (let y = 0; y < STAGE_H; y += 4) ctx.fillRect(0, y, STAGE_W, 1);
  ctx.restore();

  // Vignette.
  const v = ctx.createRadialGradient(STAGE_W / 2, STAGE_H * 0.45, 120, STAGE_W / 2, STAGE_H * 0.45, 620);
  v.addColorStop(0, "rgba(0, 0, 0, 0)");
  v.addColorStop(0.65, "rgba(0, 0, 0, 0.18)");
  v.addColorStop(1, "rgba(0, 0, 0, 0.62)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);

  // A little deterministic grain so flat areas feel like a CRT.
  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < 42; i++) {
    const x = Math.floor(hash(i * 2.1 + t * 17.3) * STAGE_W);
    const y = Math.floor(hash(i * 5.7 + t * 23.1) * STAGE_H);
    ctx.fillRect(x, y, 1, 1);
  }
  ctx.restore();
}

export function drawSpotlight(ctx: Ctx, x: number, y: number, radius: number, alpha = 0.16) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, `rgba(255, 224, 150, ${alpha})`);
  g.addColorStop(0.5, `rgba(255, 159, 28, ${alpha * 0.45})`);
  g.addColorStop(1, "rgba(255, 159, 28, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

export function drawFloorGlow(ctx: Ctx, x: number, y: number, energy = 0) {
  ctx.save();
  ctx.globalAlpha = 0.4 + energy * 0.2;
  fillEllipse(ctx, x, y + 8, 130, 22, "rgba(255, 159, 28, 0.18)");
  fillEllipse(ctx, x, y + 8, 72, 10, "rgba(255, 61, 129, 0.2)");
  ctx.restore();
}
