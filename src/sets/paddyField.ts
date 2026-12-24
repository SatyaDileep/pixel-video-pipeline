import { fillEllipse, hash, line, shapeEllipse, type Ctx } from "../engine/draw";
import type { WeatherPreset } from "../engine/weather";

const W = 540;
const H = 960;
const HORIZON = 338;
const BUND_TOP_Y = 560;

const ROW_YS = [352, 364, 380, 400, 424, 454, 490, 532, 582, 642, 714, 800, 898];

function bundHalfAt(y: number): number {
  const u = Math.min(1, Math.max(0, (y - BUND_TOP_Y) / (H - BUND_TOP_Y)));
  return 34 + u * 88;
}

/**
 * "paddy-field": a bright East Godavari morning — coconut palms and a tiny
 * village on the horizon, young paddy rows running to the bund (mud path)
 * the presenter stands on, water glints between the rows.
 */
export function drawPaddyField(ctx: Ctx, t: number, energy = 0, _weather?: WeatherPreset) {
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

  // Morning sun, top right.
  const sx = 452;
  const sy = 84;
  fillEllipse(ctx, sx, sy, 44, 44, "rgba(255,240,170,0.5)");
  fillEllipse(ctx, sx, sy, 27, 27, "#ffdf6b");
  fillEllipse(ctx, sx, sy, 18, 18, "#fff3b0");

  // Drifting pixel clouds.
  const clouds: Array<[number, number, number, number]> = [
    [60, 70, 1, 7],
    [300, 128, 0.7, 5],
    [520, 44, 1.2, 9],
    [180, 190, 0.55, 4],
  ];
  for (const [bx, by, s, speed] of clouds) {
    const x = ((bx + t * speed) % (W + 220)) - 110;
    ctx.save();
    ctx.globalAlpha = 0.92;
    fillEllipse(ctx, x, by, 34 * s, 13 * s, "#ffffff");
    fillEllipse(ctx, x - 24 * s, by + 3 * s, 22 * s, 10 * s, "#ffffff");
    fillEllipse(ctx, x + 26 * s, by + 4 * s, 24 * s, 10 * s, "#eef6fb");
    fillEllipse(ctx, x, by + 8 * s, 38 * s, 8 * s, "#e2eef6");
    ctx.restore();
  }

  // Distant birds.
  for (let i = 0; i < 3; i++) {
    const bx = ((40 + i * 170 + t * (10 + i * 4)) % (W + 60)) - 30;
    const by = 96 + i * 30 + Math.sin(t * 0.8 + i * 2) * 4;
    const flap = Math.sin(t * 6 + i * 1.7) * 4;
    line(ctx, bx - 11, by + flap, bx, by, "#33506b", 3);
    line(ctx, bx, by, bx + 11, by + flap, "#33506b", 3);
  }
}

function drawTreeline(ctx: Ctx) {
  // Back canopy layer.
  ctx.fillStyle = "#2b6132";
  for (let x = -10; x < W + 20; x += 26) {
    const hgt = 22 + hash(x * 0.7) * 20;
    fillEllipse(ctx, x + 13, HORIZON - hgt * 0.4, 24 + hash(x * 1.3) * 14, hgt * 0.62, "#2b6132");
  }
  ctx.fillRect(0, HORIZON - 8, W, 10);

  // Nearer, lighter tree line.
  for (let x = -6; x < W + 16; x += 34) {
    const hgt = 14 + hash(x * 2.1 + 5) * 14;
    fillEllipse(ctx, x + 17, HORIZON - hgt * 0.35, 26 + hash(x) * 12, hgt * 0.6, "#478c43");
  }
  ctx.fillStyle = "#478c43";
  ctx.fillRect(0, HORIZON - 4, W, 8);

  // Coconut palms on the horizon edges.
  drawPalm(ctx, 6, HORIZON + 4, 118, 26, 1.7);
  drawPalm(ctx, 78, HORIZON + 2, 88, -14, 4.1);
  drawPalm(ctx, 484, HORIZON + 4, 126, -24, 2.6);
  drawPalm(ctx, 536, HORIZON + 2, 94, -12, 5.3);

  drawFarVillage(ctx);
}

function drawPalm(ctx: Ctx, x: number, baseY: number, hgt: number, lean: number, seed: number) {
  const cx = x + lean;
  const cy = baseY - hgt;
  ctx.save();
  ctx.strokeStyle = "#7a5a38";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.quadraticCurveTo(x + lean * 0.3, baseY - hgt * 0.55, cx, cy);
  ctx.stroke();
  ctx.strokeStyle = "rgba(60,40,22,0.5)";
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    const lx = x + lean * 0.3 * (i / 4);
    const ly = baseY - hgt * (i / 4);
    line(ctx, lx - 4, ly, lx + 4, ly, "rgba(60,40,22,0.5)", 2);
  }
  // Fronds.
  ctx.strokeStyle = "#2f7038";
  ctx.lineWidth = 4;
  for (let f = 0; f < 7; f++) {
    const a = Math.PI * (0.08 + f * 0.145);
    const len = 44 + hash(seed + f) * 22;
    const sway = Math.sin(f * 1.3 + seed) * 3;
    const tx = cx + Math.cos(a) * len * (f % 2 === 0 ? 1 : -1) * 0.9;
    const ty = cy - Math.sin(a) * len * 0.35 + len * 0.42 + sway;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx + (tx - cx) * 0.5, cy - len * 0.28, tx, ty);
    ctx.stroke();
  }
  // Coconuts.
  fillEllipse(ctx, cx - 5, cy + 5, 4.5, 4.5, "#5a4630");
  fillEllipse(ctx, cx + 4, cy + 7, 4, 4, "#6b5335");
  fillEllipse(ctx, cx, cy + 1, 4, 4, "#4c3a26");
  ctx.restore();
}

function drawFarVillage(ctx: Ctx) {
  // Tiny houses, left horizon.
  for (const [hx, hw, col] of [
    [22, 26, "#e8dcc0"],
    [58, 20, "#dcc7a4"],
    [86, 24, "#efe3c8"],
  ] as const) {
    ctx.fillStyle = col;
    ctx.fillRect(hx, HORIZON - 16, hw, 16);
    ctx.fillStyle = "#b5533c";
    ctx.beginPath();
    ctx.moveTo(hx - 3, HORIZON - 15);
    ctx.lineTo(hx + hw / 2, HORIZON - 27);
    ctx.lineTo(hx + hw + 3, HORIZON - 15);
    ctx.closePath();
    ctx.fill();
  }
  // Small gopuram silhouette, centre-left.
  const gx = 150;
  const tiers: Array<[number, number, string]> = [
    [36, 10, "#c9ae7d"],
    [30, 10, "#d9c9a8"],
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

  // Haystacks in the mid field.
  drawHaystack(ctx, 428, 404, 34);
  drawHaystack(ctx, 92, 458, 26);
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

  // Perspective crop rows from the vanishing point.
  ctx.save();
  ctx.strokeStyle = "rgba(46,94,34,0.4)";
  ctx.lineWidth = 3;
  for (let k = -6; k <= 6; k++) {
    ctx.beginPath();
    ctx.moveTo(W / 2 + k * 14, HORIZON + 2);
    ctx.lineTo(W / 2 + k * 98, H);
    ctx.stroke();
  }
  ctx.restore();

  // Water glints between row bands.
  ctx.save();
  for (const ry of ROW_YS) {
    const depth = (ry - HORIZON) / (H - HORIZON);
    ctx.globalAlpha = 0.18 + depth * 0.22 + energy * 0.05;
    ctx.fillStyle = "#cfeeff";
    ctx.fillRect(0, ry, W, 2 + depth * 5);
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = "#ffffff";
    for (let x = 14; x < W; x += 46) {
      if (hash(x * 0.9 + ry + Math.floor(t * 0.7)) > 0.45) continue;
      ctx.fillRect(x, ry + 1, 14 + depth * 20, 2);
    }
  }
  ctx.restore();
}

function drawBund(ctx: Ctx, t: number) {
  const topHalf = bundHalfAt(BUND_TOP_Y);
  const botHalf = bundHalfAt(H);
  ctx.beginPath();
  ctx.moveTo(W / 2 - topHalf, BUND_TOP_Y);
  ctx.lineTo(W / 2 + topHalf, BUND_TOP_Y);
  ctx.lineTo(W / 2 + botHalf, H);
  ctx.lineTo(W / 2 - botHalf, H);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, BUND_TOP_Y, 0, H);
  g.addColorStop(0, "#b08354");
  g.addColorStop(1, "#966f42");
  ctx.fillStyle = g;
  ctx.fill();

  // Worn centre + edge shade.
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = "#c69c68";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(W / 2, BUND_TOP_Y + 6);
  ctx.lineTo(W / 2, H);
  ctx.stroke();
  ctx.globalAlpha = 0.35;
  ctx.strokeStyle = "#6e4f2c";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - topHalf + 3, BUND_TOP_Y);
  ctx.lineTo(W / 2 - botHalf + 4, H);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(W / 2 + topHalf - 3, BUND_TOP_Y);
  ctx.lineTo(W / 2 + botHalf - 4, H);
  ctx.stroke();
  ctx.restore();

  // Footprints up the bund.
  ctx.save();
  ctx.fillStyle = "rgba(110,79,44,0.55)";
  for (let i = 0; i < 9; i++) {
    const y = BUND_TOP_Y + 46 + i * 44;
    const side = i % 2 === 0 ? -1 : 1;
    const s = 0.5 + (y - BUND_TOP_Y) / (H - BUND_TOP_Y) * 0.7;
    fillEllipse(ctx, W / 2 + side * 13 * s, y, 6 * s, 9 * s, "rgba(110,79,44,0.55)");
  }
  ctx.restore();

  // Grass tufts along both bund edges.
  for (let y = BUND_TOP_Y + 12; y < H; y += 30) {
    drawTuft(ctx, W / 2 - bundHalfAt(y) - 2, y, 10 + hash(y) * 8, t, y);
    drawTuft(ctx, W / 2 + bundHalfAt(y) + 2, y + 14, 10 + hash(y * 1.7) * 8, t, y + 40);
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
    const spacing = 16 + depth * 44;
    const hgt = 7 + depth * 18;
    for (let x = 8 + hash(row * 31) * 10; x < W - 4; x += spacing * (0.75 + hash(x * 0.7 + row) * 0.55)) {
      if (ry > BUND_TOP_Y - 14 && Math.abs(x - W / 2) < bundHalfAt(ry) + 8) continue;
      const h = hash(x * 1.31 + row * 7);
      const col = greens[Math.floor(h * greens.length) % greens.length];
      for (let b = -1; b <= 1; b++) {
        const sway = Math.sin(t * 1.7 + x * 0.06 + b * 1.3 + row * 0.7) * (1.2 + depth * 3);
        line(ctx, x + b * 2, ry, x + b * 3 + sway, ry - hgt * (1 - Math.abs(b) * 0.25), col, 1.4 + depth * 1.8);
      }
      if (h > 0.94) fillEllipse(ctx, x, ry - hgt - 1, 2 + depth * 2, 2 + depth * 2, "#ffffff");
      else if (h > 0.88) fillEllipse(ctx, x, ry - hgt - 1, 2 + depth * 2, 2 + depth * 2, "#ffd166");
    }
  });

  // Banana clumps flanking the mid field.
  drawBanana(ctx, 58, 446, 1, 2.2, t);
  drawBanana(ctx, 492, 486, 1.15, 5.1, t);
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
  // Tall grass blades in the bottom corners.
  for (let x = 6; x < 90; x += 13) drawTuft(ctx, x, H + 4, 34 + hash(x) * 26, t, x * 2.3);
  for (let x = W - 84; x < W - 4; x += 13) drawTuft(ctx, x, H + 4, 34 + hash(x * 1.4) * 26, t, x * 3.1);

  // A butterfly looping over the foreground flowers.
  const bx = 128 + Math.sin(t * 0.7) * 44;
  const by = 812 + Math.sin(t * 1.3) * 22;
  const flap = Math.abs(Math.sin(t * 13));
  ctx.save();
  fillEllipse(ctx, bx - 5, by, 3 + flap * 4, 5, "#ff9f1c");
  fillEllipse(ctx, bx + 5, by, 3 + flap * 4, 5, "#ffb84d");
  ctx.restore();
}
