import { fillEllipse, hash, line, shapeEllipse, type Ctx } from "../engine/draw";
import type { WeatherPreset } from "../engine/weather";

const W = 960;
const H = 540;
const HORIZON = 196;

const ROW_YS = [204, 216, 232, 252, 276, 304, 336, 372, 412, 456, 504];

function bundTopY(x: number): number {
  const u = (x - W / 2) / (W / 2);
  return 390 - 12 * (1 - u * u);
}
function bundBottomY(x: number): number {
  const u = (x - W / 2) / (W / 2);
  return 472 + 12 * (1 - u * u);
}

/**
 * "paddy-field" landscape: the same Godavari morning recomposed for 16:9 —
 * wide paddy rows either side of a horizontal bund crossing the lower third.
 */
export function drawPaddyFieldLandscape(ctx: Ctx, t: number, energy = 0, _weather?: WeatherPreset) {
  drawSky(ctx, t);
  drawTreeline(ctx);
  drawField(ctx, t, energy);
  drawBund(ctx, t);
  drawTufts(ctx, t);
  drawForeground(ctx, t);
}

function drawSky(ctx: Ctx, t: number) {
  const g = ctx.createLinearGradient(0, 0, 0, HORIZON);
  g.addColorStop(0, "#5fb2e0");
  g.addColorStop(0.45, "#9fd7ef");
  g.addColorStop(0.8, "#d8edc8");
  g.addColorStop(1, "#f7e3ae");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, HORIZON + 2);

  const sx = 112;
  const sy = 60;
  fillEllipse(ctx, sx, sy, 40, 40, "rgba(255,240,170,0.5)");
  fillEllipse(ctx, sx, sy, 24, 24, "#ffdf6b");
  fillEllipse(ctx, sx, sy, 16, 16, "#fff3b0");

  const clouds: Array<[number, number, number, number]> = [
    [180, 52, 1, 7],
    [520, 96, 0.7, 5],
    [820, 40, 1.15, 9],
    [380, 138, 0.55, 4],
  ];
  for (const [bx, by, s, speed] of clouds) {
    const x = ((bx + t * speed) % (W + 260)) - 130;
    ctx.save();
    ctx.globalAlpha = 0.92;
    fillEllipse(ctx, x, by, 34 * s, 13 * s, "#ffffff");
    fillEllipse(ctx, x - 24 * s, by + 3 * s, 22 * s, 10 * s, "#ffffff");
    fillEllipse(ctx, x + 26 * s, by + 4 * s, 24 * s, 10 * s, "#eef6fb");
    fillEllipse(ctx, x, by + 8 * s, 38 * s, 8 * s, "#e2eef6");
    ctx.restore();
  }

  for (let i = 0; i < 3; i++) {
    const bx = ((120 + i * 300 + t * (10 + i * 4)) % (W + 60)) - 30;
    const by = 66 + i * 24 + Math.sin(t * 0.8 + i * 2) * 4;
    const flap = Math.sin(t * 6 + i * 1.7) * 4;
    line(ctx, bx - 11, by + flap, bx, by, "#33506b", 3);
    line(ctx, bx, by, bx + 11, by + flap, "#33506b", 3);
  }
}

function drawTreeline(ctx: Ctx) {
  for (let x = -10; x < W + 20; x += 28) {
    const hgt = 18 + hash(x * 0.7) * 18;
    fillEllipse(ctx, x + 14, HORIZON - hgt * 0.4, 26 + hash(x * 1.3) * 14, hgt * 0.62, "#2b6132");
  }
  ctx.fillStyle = "#2b6132";
  ctx.fillRect(0, HORIZON - 7, W, 9);
  for (let x = -6; x < W + 18; x += 36) {
    const hgt = 11 + hash(x * 2.1 + 5) * 12;
    fillEllipse(ctx, x + 18, HORIZON - hgt * 0.35, 28 + hash(x) * 12, hgt * 0.6, "#478c43");
  }
  ctx.fillStyle = "#478c43";
  ctx.fillRect(0, HORIZON - 3, W, 7);

  drawPalm(ctx, 18, HORIZON + 3, 86, 20, 1.7);
  drawPalm(ctx, 92, HORIZON + 1, 64, -10, 4.1);
  drawPalm(ctx, 946, HORIZON + 3, 92, -18, 2.6);
  drawPalm(ctx, 884, HORIZON + 1, 68, -9, 5.3);

  drawFarVillage(ctx);
}

function drawPalm(ctx: Ctx, x: number, baseY: number, hgt: number, lean: number, seed: number) {
  const cx = x + lean;
  const cy = baseY - hgt;
  ctx.save();
  ctx.strokeStyle = "#7a5a38";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.quadraticCurveTo(x + lean * 0.3, baseY - hgt * 0.55, cx, cy);
  ctx.stroke();
  ctx.strokeStyle = "#2f7038";
  ctx.lineWidth = 3.5;
  for (let f = 0; f < 7; f++) {
    const a = Math.PI * (0.08 + f * 0.145);
    const len = 36 + hash(seed + f) * 18;
    const sway = Math.sin(f * 1.3 + seed) * 3;
    const tx = cx + Math.cos(a) * len * (f % 2 === 0 ? 1 : -1) * 0.9;
    const ty = cy - Math.sin(a) * len * 0.35 + len * 0.42 + sway;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx + (tx - cx) * 0.5, cy - len * 0.28, tx, ty);
    ctx.stroke();
  }
  fillEllipse(ctx, cx - 4, cy + 4, 4, 4, "#5a4630");
  fillEllipse(ctx, cx + 4, cy + 6, 3.5, 3.5, "#6b5335");
  fillEllipse(ctx, cx, cy + 1, 3.5, 3.5, "#4c3a26");
  ctx.restore();
}

function drawFarVillage(ctx: Ctx) {
  for (const [hx, hw, col] of [
    [726, 34, "#e8dcc0"],
    [772, 26, "#dcc7a4"],
    [806, 30, "#efe3c8"],
  ] as const) {
    ctx.fillStyle = col;
    ctx.fillRect(hx, HORIZON - 18, hw, 18);
    ctx.fillStyle = "#b5533c";
    ctx.beginPath();
    ctx.moveTo(hx - 3, HORIZON - 17);
    ctx.lineTo(hx + hw / 2, HORIZON - 31);
    ctx.lineTo(hx + hw + 3, HORIZON - 17);
    ctx.closePath();
    ctx.fill();
  }
  const gx = 196;
  const tiers: Array<[number, number, string]> = [
    [38, 10, "#c9ae7d"],
    [31, 10, "#d9c9a8"],
    [24, 10, "#c9ae7d"],
    [17, 9, "#e3d3ac"],
    [10, 8, "#c9ae7d"],
  ];
  let gy = HORIZON;
  for (const [tw, th, col] of tiers) {
    gy -= th;
    ctx.fillStyle = col;
    ctx.fillRect(gx - tw / 2, gy, tw, th);
  }
  fillEllipse(ctx, gx, gy - 4, 4, 5, "#a97c50");

  drawHaystack(ctx, 250, 292, 30);
  drawHaystack(ctx, 724, 306, 26);
}

function drawHaystack(ctx: Ctx, x: number, baseY: number, hgt: number) {
  ctx.beginPath();
  ctx.moveTo(x - hgt * 0.62, baseY);
  ctx.quadraticCurveTo(x - hgt * 0.3, baseY - hgt * 0.75, x, baseY - hgt);
  ctx.quadraticCurveTo(x + hgt * 0.3, baseY - hgt * 0.75, x + hgt * 0.62, baseY);
  ctx.closePath();
  ctx.fillStyle = "#d9b45b";
  ctx.fill();
  ctx.strokeStyle = "rgba(146,108,32,0.55)";
  ctx.lineWidth = 2;
  for (const fx of [-0.35, -0.12, 0.12, 0.35]) {
    ctx.beginPath();
    ctx.moveTo(x + hgt * fx, baseY - 2);
    ctx.quadraticCurveTo(x + hgt * fx * 0.6, baseY - hgt * 0.55, x + hgt * fx * 0.4, baseY - hgt * 0.82);
    ctx.stroke();
  }
}

function drawField(ctx: Ctx, t: number, energy: number) {
  const g = ctx.createLinearGradient(0, HORIZON, 0, H);
  g.addColorStop(0, "#8cc84f");
  g.addColorStop(0.5, "#63a83e");
  g.addColorStop(1, "#4c8a34");
  ctx.fillStyle = g;
  ctx.fillRect(0, HORIZON, W, H - HORIZON);

  ctx.save();
  ctx.strokeStyle = "rgba(46,94,34,0.4)";
  ctx.lineWidth = 3;
  for (let k = -6; k <= 6; k++) {
    ctx.beginPath();
    ctx.moveTo(W / 2 + k * 18, HORIZON + 2);
    ctx.lineTo(W / 2 + k * 150, H);
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  for (const ry of ROW_YS) {
    const depth = (ry - HORIZON) / (H - HORIZON);
    ctx.globalAlpha = 0.18 + depth * 0.22 + energy * 0.05;
    ctx.fillStyle = "#cfeeff";
    ctx.fillRect(0, ry, W, 2 + depth * 4);
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = "#ffffff";
    for (let x = 14; x < W; x += 52) {
      if (hash(x * 0.9 + ry + Math.floor(t * 0.7)) > 0.45) continue;
      ctx.fillRect(x, ry + 1, 14 + depth * 18, 2);
    }
  }
  ctx.restore();
}

function drawBund(ctx: Ctx, t: number) {
  ctx.beginPath();
  ctx.moveTo(0, bundTopY(0));
  ctx.quadraticCurveTo(W / 2, bundTopY(W / 2) - 8, W, bundTopY(W));
  ctx.lineTo(W, bundBottomY(W));
  ctx.quadraticCurveTo(W / 2, bundBottomY(W / 2) + 8, 0, bundBottomY(0));
  ctx.closePath();
  const g = ctx.createLinearGradient(0, 380, 0, 484);
  g.addColorStop(0, "#b08354");
  g.addColorStop(1, "#966f42");
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = "#c69c68";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(0, bundTopY(0) + 16);
  ctx.quadraticCurveTo(W / 2, bundTopY(W / 2) + 10, W, bundTopY(W) + 16);
  ctx.stroke();
  ctx.globalAlpha = 0.35;
  ctx.strokeStyle = "#6e4f2c";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, bundTopY(0) + 3);
  ctx.quadraticCurveTo(W / 2, bundTopY(W / 2) - 5, W, bundTopY(W) + 3);
  ctx.stroke();
  ctx.restore();

  // Footprints along the walking line.
  for (let i = 0; i < 11; i++) {
    const x = 60 + i * 84;
    const y = 434 + (i % 2 === 0 ? -8 : 8);
    fillEllipse(ctx, x, y, 8, 5, "rgba(110,79,44,0.5)");
  }

  // Grass tufts along both bund edges.
  for (let x = 16; x < W; x += 36) {
    drawTuft(ctx, x, bundTopY(x) + 4, 12 + hash(x) * 8, t, x);
    drawTuft(ctx, x + 18, bundBottomY(x) - 2, 12 + hash(x * 1.7) * 8, t, x + 40);
  }
}

function drawTuft(ctx: Ctx, x: number, y: number, hgt: number, t: number, seed: number) {
  for (let b = -1; b <= 1; b++) {
    const sway = Math.sin(t * 1.7 + x * 0.06 + b * 1.3 + seed * 0.05) * 2.5;
    const col = b === 0 ? "#7cb84a" : "#5da244";
    line(ctx, x + b * 2, y, x + b * 3 + sway, y - hgt * (1 - Math.abs(b) * 0.25), col, Math.max(1.5, hgt * 0.16));
  }
}

function drawTufts(ctx: Ctx, t: number) {
  const greens = ["#8fce5a", "#d8e26a", "#5da244", "#a5c94e"];
  ROW_YS.forEach((ry, row) => {
    const depth = (ry - HORIZON) / (H - HORIZON);
    const spacing = 18 + depth * 40;
    const hgt = 7 + depth * 16;
    for (let x = 8 + hash(row * 31) * 10; x < W - 4; x += spacing * (0.75 + hash(x * 0.7 + row) * 0.55)) {
      if (ry > bundTopY(x) - 4 && ry < bundBottomY(x) + 4) continue;
      const h = hash(x * 1.31 + row * 7);
      const col = greens[Math.floor(h * greens.length) % greens.length];
      for (let b = -1; b <= 1; b++) {
        const sway = Math.sin(t * 1.7 + x * 0.06 + b * 1.3 + row * 0.7) * (1.2 + depth * 3);
        line(ctx, x + b * 2, ry, x + b * 3 + sway, ry - hgt * (1 - Math.abs(b) * 0.25), col, 1.4 + depth * 1.6);
      }
      if (h > 0.94) fillEllipse(ctx, x, ry - hgt - 1, 2 + depth * 2, 2 + depth * 2, "#ffffff");
      else if (h > 0.88) fillEllipse(ctx, x, ry - hgt - 1, 2 + depth * 2, 2 + depth * 2, "#ffd166");
    }
  });

  drawBanana(ctx, 96, 318, 1.1, 2.2, t);
  drawBanana(ctx, 884, 344, 1.2, 5.1, t);
}

function drawBanana(ctx: Ctx, x: number, baseY: number, s: number, seed: number, t: number) {
  ctx.save();
  ctx.fillStyle = "#5da244";
  ctx.fillRect(x - 5 * s, baseY - 26 * s, 10 * s, 26 * s);
  for (let i = 0; i < 5; i++) {
    const a = -0.5 + i * 0.42 + Math.sin(t * 1.4 + seed + i) * 0.03;
    ctx.save();
    ctx.translate(x, baseY - 26 * s);
    ctx.rotate(a);
    shapeEllipse(ctx, 0, -16 * s, 8 * s, 20 * s, i % 2 ? "#6cb54e" : "#4c8a34", "rgba(30,70,26,0.4)", 2);
    ctx.restore();
  }
  ctx.restore();
}

function drawForeground(ctx: Ctx, t: number) {
  for (let x = 8; x < W - 10; x += 26) drawTuft(ctx, x, H + 4, 22 + hash(x) * 16, t, x * 2.3);
  const bx = 700 + Math.sin(t * 0.7) * 60;
  const by = 500 + Math.sin(t * 1.3) * 14;
  const flap = Math.abs(Math.sin(t * 13));
  fillEllipse(ctx, bx - 5, by, 3 + flap * 4, 5, "#ff9f1c");
  fillEllipse(ctx, bx + 5, by, 3 + flap * 4, 5, "#ffb84d");
}
