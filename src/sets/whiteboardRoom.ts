import { clamp, fillEllipse, hash, line, shapeEllipse, shapeRR, type Ctx } from "../engine/draw";
import type { WeatherPreset } from "../engine/weather";

const W = 540;
const H = 960;
const FLOOR_Y = 660;

/**
 * "whiteboard-room": a bright studio / classroom with a big explainer board
 * (animated flow chart, growing bar chart, sticky notes), a daylight window,
 * bookshelf, pendants, rug and plant. Good for point/explain monologues.
 */
export function drawWhiteboardRoom(ctx: Ctx, t: number, energy = 0, _weather?: WeatherPreset) {
  drawWall(ctx);
  drawWindow(ctx, t);
  drawBunting(ctx, t);
  drawPendants(ctx, t);
  drawWhiteboard(ctx, t, energy);
  drawBookshelf(ctx, t);
  drawFloor(ctx, t);
  drawRug(ctx);
  drawPlant(ctx, t);
  drawSunbeam(ctx, t);
}

function drawWall(ctx: Ctx) {
  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  wall.addColorStop(0, "#e9f0ea");
  wall.addColorStop(0.55, "#d2e0dc");
  wall.addColorStop(1, "#b9cfcc");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, FLOOR_Y);

  // Faint vertical panelling.
  for (let x = 30; x < W; x += 64) {
    line(ctx, x, 0, x, FLOOR_Y, "rgba(255, 255, 255, 0.22)", 2);
  }

  // Lower wainscot band.
  ctx.fillStyle = "#3b6a70";
  ctx.fillRect(0, 604, W, FLOOR_Y - 604);
  ctx.fillStyle = "#315b62";
  ctx.fillRect(0, 604, W, 6);
  for (let x = 24; x < W; x += 48) {
    line(ctx, x, 614, x, FLOOR_Y - 10, "rgba(10, 30, 36, 0.28)", 2);
    line(ctx, x + 3, 614, x + 3, FLOOR_Y - 10, "rgba(255, 255, 255, 0.08)", 1);
  }
  // Baseboard.
  ctx.fillStyle = "#1d323b";
  ctx.fillRect(0, FLOOR_Y - 12, W, 12);
  line(ctx, 0, FLOOR_Y - 12, W, FLOOR_Y - 12, "#4c7b80", 2);

  // Soft ceiling shadow.
  const ceil = ctx.createLinearGradient(0, 0, 0, 120);
  ceil.addColorStop(0, "rgba(25, 42, 52, 0.34)");
  ceil.addColorStop(1, "rgba(25, 42, 52, 0)");
  ctx.fillStyle = ceil;
  ctx.fillRect(0, 0, W, 120);
}

function drawWindow(ctx: Ctx, t: number) {
  const x = 20;
  const y = 126;
  const w = 92;
  const h = 218;

  // Frame.
  shapeRR(ctx, x - 8, y - 8, w + 16, h + 16, 6, "#f6f1e4", "#27333f", 5);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  // Daylight sky.
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, "#3d8fd6");
  sky.addColorStop(0.6, "#8bd8ef");
  sky.addColorStop(1, "#ffe6b0");
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);

  // Sun + glow.
  const sx = x + w - 22;
  const sy = y + 42;
  const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, 54);
  g.addColorStop(0, "rgba(255, 250, 210, 0.95)");
  g.addColorStop(0.35, "rgba(255, 236, 160, 0.45)");
  g.addColorStop(1, "rgba(255, 236, 160, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  fillEllipse(ctx, sx, sy, 11, 11, "#fff7cf");

  // Drifting clouds.
  for (let i = 0; i < 3; i++) {
    const cx = x + ((hash(i * 3.1) * w + t * (2.4 + i * 1.2)) % (w + 40)) - 18;
    const cy = y + 34 + i * 32;
    ctx.save();
    ctx.globalAlpha = 0.82;
    fillEllipse(ctx, cx, cy, 24, 9, "#ffffff");
    fillEllipse(ctx, cx - 9, cy + 4, 16, 7, "#f2fbff");
    fillEllipse(ctx, cx + 11, cy + 3, 16, 7, "#ffffff");
    ctx.restore();
  }

  // Distant rooftops.
  let bx = x - 4;
  let i = 0;
  while (bx < x + w + 8) {
    const bw = 16 + hash(i * 4.7 + 2) * 18;
    const bh = 18 + hash(i * 7.3 + 5) * 26;
    ctx.fillStyle = i % 2 ? "#5b7e98" : "#4d708c";
    ctx.fillRect(bx, y + h - bh, bw, bh);
    ctx.fillStyle = "#6f93ab";
    ctx.fillRect(bx, y + h - bh, bw, 3);
    if (hash(i * 9.1) > 0.5) {
      ctx.fillStyle = "rgba(255, 240, 180, 0.8)";
      ctx.fillRect(bx + 5, y + h - bh + 8, 4, 4);
    }
    bx += bw + 3;
    i++;
  }
  // Tree crown in the corner.
  fillEllipse(ctx, x + 14, y + h - 22, 24, 20, "#2e6e55");
  fillEllipse(ctx, x + 6, y + h - 12, 18, 14, "#3e8a68");
  ctx.restore();

  // Mullions.
  ctx.fillStyle = "#f6f1e4";
  ctx.fillRect(x + w / 2 - 3, y, 6, h);
  ctx.fillRect(x, y + h / 2 - 3, w, 6);
  line(ctx, x, y, x + w, y, "rgba(255, 255, 255, 0.4)", 2);

  // Sill + tiny herb pot.
  shapeRR(ctx, x - 14, y + h + 8, w + 28, 12, 4, "#f6f1e4", "#27333f", 4);
  shapeRR(ctx, x + 12, y + h - 20, 26, 22, 5, "#d97748", "#27333f", 4);
  for (let i = 0; i < 4; i++) {
    const lx = x + 18 + i * 5;
    const sway = Math.sin(t * 1.8 + i) * 3;
    line(ctx, lx, y + h - 20, lx - 4 + sway, y + h - 38 - (i % 2) * 6, "#357a58", 4);
    fillEllipse(ctx, lx - 5 + sway, y + h - 40 - (i % 2) * 6, 4, 3, "#4da678");
  }
}

function drawBunting(ctx: Ctx, t: number) {
  const colors = ["#2f8f8c", "#ffd166", "#ff7a9c", "#5aa9e6", "#f4a259"];
  const x0 = 118;
  const x1 = 524;
  const y0 = 82;
  const sag = 22;
  ctx.save();
  ctx.strokeStyle = "#3c4e57";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, y0 + sag * 2, x1, y0);
  ctx.stroke();
  const n = 12;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const x = x0 + (x1 - x0) * u;
    const y = y0 + sag * 2 * (2 * u * (1 - u)) * 0.5 + 4;
    const sway = Math.sin(t * 1.9 + i * 0.8) * 2.5;
    ctx.beginPath();
    ctx.moveTo(x - 11, y);
    ctx.lineTo(x + 11, y);
    ctx.lineTo(x + sway, y + 23);
    ctx.closePath();
    ctx.fillStyle = colors[i % colors.length];
    ctx.fill();
    ctx.strokeStyle = "#27333f";
    ctx.lineWidth = 2.5;
    ctx.lineJoin = "round";
    ctx.stroke();
  }
  ctx.restore();
}

function drawPendants(ctx: Ctx, t: number) {
  for (const [px, drop, col] of [
    [126, 96, "#2f8f8c"],
    [420, 72, "#f08a5d"],
  ] as const) {
    line(ctx, px, 0, px, drop, "#26323d", 4);
    ctx.beginPath();
    ctx.moveTo(px - 30, drop + 34);
    ctx.lineTo(px - 12, drop);
    ctx.lineTo(px + 12, drop);
    ctx.lineTo(px + 30, drop + 34);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
    ctx.strokeStyle = "#26323d";
    ctx.lineWidth = 4;
    ctx.lineJoin = "round";
    ctx.stroke();
    shapeRR(ctx, px - 8, drop + 30, 16, 12, 5, "#fff3c4", "#26323d", 3);
    const pulse = 0.82 + 0.18 * Math.sin(t * 2.4 + px);
    const glow = ctx.createRadialGradient(px, drop + 40, 2, px, drop + 40, 88);
    glow.addColorStop(0, `rgba(255, 230, 150, ${0.3 * pulse})`);
    glow.addColorStop(1, "rgba(255, 230, 150, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(px - 90, drop - 50, 180, 180);
  }
}

function drawWhiteboard(ctx: Ctx, t: number, energy: number) {
  const bx = 132;
  const by = 126;
  const bw = 386;
  const bh = 282;

  // Drop shadow.
  ctx.save();
  ctx.globalAlpha = 0.16;
  shapeRR(ctx, bx + 8, by + 10, bw, bh, 10, "#0e1f2b", "transparent", 0);
  ctx.restore();

  // Frame + board.
  shapeRR(ctx, bx, by, bw, bh, 10, "#c9965f", "#27333f", 6);
  line(ctx, bx + 8, by + 6, bx + bw - 8, by + 6, "#e3bd8c", 3);
  shapeRR(ctx, bx + 10, by + 10, bw - 20, bh - 20, 5, "#f8f9f3", "#dfe4d9", 3);

  // Faint dot grid.
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = "#d6dfda";
  for (let gx = bx + 24; gx < bx + bw - 14; gx += 22) {
    for (let gy = by + 22; gy < by + bh - 14; gy += 22) {
      ctx.fillRect(gx, gy, 2, 2);
    }
  }
  ctx.restore();

  const ink = "#243447";
  const left = bx + 22;
  const top = by + 20;

  // Title + underline (animated sweep).
  ctx.save();
  ctx.fillStyle = ink;
  ctx.font = "bold 15px monospace";
  ctx.textAlign = "left";
  ctx.fillText("HOW IT WORKS", left, top + 18);
  const sweep = clamp((t % 6) / 1.2);
  ctx.globalAlpha = 0.85;
  line(ctx, left, top + 24, left + 138 * (0.3 + 0.7 * sweep), top + 24, "#f08a5d", 4);
  ctx.restore();

  // --- Flow: IDEA -> BUILD -> SHIP -----------------------------------------
  const boxes = [
    { x: left, w: 78, label: "IDEA", fill: "#d8f1ea", edge: "#2f7f79" },
    { x: left + 98, w: 78, label: "BUILD", fill: "#ffe8ae", edge: "#b07f2c" },
    { x: left + 196, w: 86, label: "SHIP", fill: "#ffd6e1", edge: "#ad4468" },
  ];
  const boxY = top + 38;
  const boxH = 42;
  const cycle = Math.floor(t / 1.35) % 4;
  boxes.forEach((b, i) => {
    const active = cycle === i;
    const done = cycle > i;
    const pulse = active ? 1 + 0.03 * Math.sin(t * 9) : 1;
    ctx.save();
    ctx.translate(b.x + b.w / 2, boxY + boxH / 2);
    ctx.scale(pulse, pulse);
    if (active) {
      ctx.save();
      ctx.globalAlpha = 0.35 + energy * 0.2;
      shapeRR(ctx, -b.w / 2 - 5, -boxH / 2 - 5, b.w + 10, boxH + 10, 9, "#ffe9a8", "transparent", 0);
      ctx.restore();
    }
    shapeRR(ctx, -b.w / 2, -boxH / 2, b.w, boxH, 7, b.fill, b.edge, 4.5);
    ctx.fillStyle = ink;
    ctx.font = "bold 12px monospace";
    ctx.textAlign = "center";
    ctx.fillText(b.label, 0, 4);
    // Little status dot.
    fillEllipse(ctx, -b.w / 2 + 10, -boxH / 2 + 9, 3.5, 3.5, done ? "#2f9e6b" : active ? "#f08a5d" : "#c4cdc9");
    if (done) {
      line(ctx, 8, 10, 13, 15, "#2f9e6b", 3);
      line(ctx, 13, 15, 22, 4, "#2f9e6b", 3);
    }
    ctx.restore();
  });
  // Arrows between boxes.
  for (const ax of [left + 82, left + 180]) {
    const ay = boxY + boxH / 2;
    line(ctx, ax, ay, ax + 12, ay, "#4a5c66", 3.5);
    ctx.beginPath();
    ctx.moveTo(ax + 16, ay);
    ctx.lineTo(ax + 9, ay - 5);
    ctx.lineTo(ax + 9, ay + 5);
    ctx.closePath();
    ctx.fillStyle = "#4a5c66";
    ctx.fill();
  }

  // --- Sticky notes cluster (right) ----------------------------------------
  const stickies: Array<[number, number, string, number, number]> = [
    [bx + bw - 62, top - 8, "#ffe27a", -0.07, 34],
    [bx + bw - 60, top + 32, "#ffc2d4", 0.05, 32],
    [bx + bw - 56, top + 70, "#a8e6ea", -0.04, 24],
  ];
  for (const [sx, sy, col, rot, hgt] of stickies) {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(rot + Math.sin(t * 1.5 + sx) * 0.015);
    shapeRR(ctx, 0, 0, 36, hgt, 2, col, "#27333f", 3.5);
    ctx.fillStyle = "rgba(40, 45, 60, 0.45)";
    ctx.fillRect(7, 10, 22, 3);
    ctx.fillRect(7, 17, 16, 3);
    if (hgt > 30) ctx.fillRect(7, 24, 19, 3);
    ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
    ctx.fillRect(3, 2, 30, 3);
    ctx.restore();
  }

  // --- Bar chart (bottom left) ---------------------------------------------
  const chartX = left + 6;
  const baseY = by + bh - 40;
  ctx.save();
  ctx.fillStyle = "#516673";
  ctx.font = "bold 10px monospace";
  ctx.textAlign = "left";
  ctx.fillText("GROWTH", chartX, by + 132);
  ctx.restore();
  line(ctx, chartX, baseY, chartX + 154, baseY, "#516673", 3);
  line(ctx, chartX, baseY - 86, chartX, baseY, "#516673", 3);
  const grow = 0.62 + 0.38 * clamp((t - 0.4) / 2.4);
  const bars = [34, 52, 42, 68, 84];
  const barCols = ["#5aa9d6", "#5fc2b3", "#ffd166", "#f4a259", "#f07a9a"];
  bars.forEach((h, i) => {
    const bh2 = h * grow * (1 + 0.03 * Math.sin(t * 2.2 + i));
    const x = chartX + 16 + i * 27;
    shapeRR(ctx, x, baseY - bh2, 18, bh2, 3, barCols[i], "#27333f", 3);
    ctx.save();
    ctx.globalAlpha = 0.35;
    fillEllipse(ctx, x + 5, baseY - bh2 + 9, 3, bh2 * 0.3, "#ffffff");
    ctx.restore();
  });
  // Little trend arrow over the bars.
  ctx.save();
  ctx.globalAlpha = 0.75;
  ctx.strokeStyle = "#2c7a77";
  ctx.lineWidth = 3;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(chartX + 16, baseY - 46);
  ctx.quadraticCurveTo(chartX + 70, baseY - 58, chartX + 144, baseY - 98);
  ctx.stroke();
  ctx.restore();
  line(ctx, chartX + 132, baseY - 100, chartX + 146, baseY - 100, "#2c7a77", 3.5);
  line(ctx, chartX + 146, baseY - 88, chartX + 146, baseY - 100, "#2c7a77", 3.5);

  // --- Line graph (bottom right) -------------------------------------------
  const gx = left + 184;
  const gy = baseY;
  const gw = 142;
  const gh = 62;
  ctx.save();
  ctx.fillStyle = "#516673";
  ctx.font = "bold 10px monospace";
  ctx.fillText("TRACTION", gx, by + 132);
  ctx.restore();
  // Plot panel.
  shapeRR(ctx, gx, gy - gh - 12, gw, gh + 12, 5, "#eef6f5", "#b9cbcc", 3);
  line(ctx, gx + 8, gy - 16, gx + gw - 8, gy - 16, "#c8d7d8", 2);
  line(ctx, gx + 8, gy - 34, gx + gw - 8, gy - 34, "#c8d7d8", 2);
  line(ctx, gx + 8, gy - 52, gx + gw - 8, gy - 52, "#c8d7d8", 2);
  const pts: Array<[number, number]> = [
    [gx + 10, gy - 20],
    [gx + 32, gy - 27],
    [gx + 52, gy - 23],
    [gx + 74, gy - 42],
    [gx + 96, gy - 38],
    [gx + 116, gy - 56],
    [gx + 132, gy - 66],
  ];
  const progress = clamp((t - 0.6) / 2.6);
  const nPts = Math.max(2, Math.floor(progress * (pts.length - 1)) + 1);
  ctx.save();
  ctx.strokeStyle = "#f07a9a";
  ctx.lineWidth = 4;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < nPts; i++) {
    const [x, y] = pts[i];
    ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
  for (let i = 0; i < nPts; i++) {
    const [x, y] = pts[i];
    fillEllipse(ctx, x, y, 4.5, 4.5, i === nPts - 1 ? "#2c7a77" : "#ffffff");
    ctx.save();
    ctx.strokeStyle = "#27333f";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  // Pulsing highlight on the latest point.
  const [lx, ly] = pts[nPts - 1];
  const pulse = 6 + Math.sin(t * 5) * 2.5;
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = "#f07a9a";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(lx, ly, pulse + 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Marker tray + markers.
  shapeRR(ctx, bx + 66, by + bh - 2, 224, 12, 4, "#a97a4a", "#27333f", 4);
  const markers: Array<[number, string]> = [
    [bx + 86, "#2f8f8c"],
    [bx + 132, "#f08a5d"],
    [bx + 178, "#ffd166"],
    [bx + 224, "#f07a9a"],
  ];
  for (const [mx, col] of markers) {
    shapeRR(ctx, mx, by + bh - 10, 34, 9, 4, col, "#27333f", 3);
    shapeRR(ctx, mx + 28, by + bh - 9, 8, 7, 2, "#f3efe3", "#27333f", 2);
  }
}

function drawBookshelf(ctx: Ctx, t: number) {
  // Low shelf under the window.
  const x = 18;
  const y = 474;
  const w = 98;
  const h = 180;
  shapeRR(ctx, x, y, w, h, 5, "#8a6248", "#27333f", 5);
  shapeRR(ctx, x + 7, y + 8, w - 14, h - 16, 3, "#5a3d31", "#27333f", 3);

  // Shelf boards.
  const shelfY = [y + 62, y + 120];
  for (const sy of shelfY) {
    shapeRR(ctx, x + 5, sy, w - 10, 8, 2, "#b98a5e", "#27333f", 3);
  }
  // Books on top shelf, with one leaning.
  const bookCols = ["#f07a9a", "#ffd166", "#5aa9d6", "#5fc2b3", "#f4a259", "#b79cf0"];
  let bx = x + 12;
  for (let i = 0; i < 7; i++) {
    const bw = 8 + (i % 3) * 2;
    const bh = 34 + ((i * 7) % 13);
    const lean = i === 5 ? 0.2 : 0;
    ctx.save();
    ctx.translate(bx, y + 54);
    ctx.rotate(lean);
    shapeRR(ctx, 0, -bh, bw, bh, 2, bookCols[i % bookCols.length], "#27333f", 3);
    ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
    ctx.fillRect(2, -bh + 5, bw - 4, 3);
    ctx.restore();
    bx += bw + 2;
  }
  // Middle shelf: small plant + stacked books.
  shapeRR(ctx, x + 14, y + 104, 35, 8, 2, "#5aa9d6", "#27333f", 3);
  shapeRR(ctx, x + 18, y + 96, 30, 8, 2, "#ffd166", "#27333f", 3);
  shapeRR(ctx, x + 62, y + 88, 22, 24, 4, "#d97748", "#27333f", 3);
  for (let i = 0; i < 4; i++) {
    const sway = Math.sin(t * 1.7 + i * 0.9) * 2;
    line(ctx, x + 73, y + 88, x + 66 + i * 5 + sway, y + 66 - (i % 2) * 4, "#357a58", 4);
    fillEllipse(ctx, x + 66 + i * 5 + sway, y + 64 - (i % 2) * 4, 4, 3, "#4da678");
  }
  // Bottom shelf: basket + trophy.
  shapeRR(ctx, x + 12, y + 132, 38, 32, 5, "#c9965f", "#27333f", 3);
  line(ctx, x + 15, y + 142, x + 47, y + 142, "#8a6248", 2);
  line(ctx, x + 15, y + 154, x + 47, y + 154, "#8a6248", 2);
  shapeRR(ctx, x + 64, y + 144, 18, 16, 3, "#ffd166", "#27333f", 3);
  line(ctx, x + 73, y + 160, x + 73, y + 166, "#27333f", 3);
  shapeRR(ctx, x + 65, y + 164, 16, 6, 2, "#ffd166", "#27333f", 3);
  line(ctx, x + 64, y + 144, x + 59, y + 149, "#ffd166", 3);
  line(ctx, x + 82, y + 144, x + 87, y + 149, "#ffd166", 3);
}

function drawFloor(ctx: Ctx, t: number) {
  const g = ctx.createLinearGradient(0, FLOOR_Y, 0, H);
  g.addColorStop(0, "#805c49");
  g.addColorStop(0.5, "#5a3f37");
  g.addColorStop(1, "#352524");
  ctx.fillStyle = g;
  ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);

  // Plank rows in perspective.
  const rows = [0, 16, 38, 66, 102, 146, 200, 264];
  for (let r = 0; r < rows.length; r++) {
    const y = FLOOR_Y + rows[r];
    line(ctx, 0, y, W, y, "rgba(30, 16, 20, 0.32)", 2);
    line(ctx, 0, y + 2, W, y + 2, "rgba(255, 220, 190, 0.06)", 1);
    const seam = (r * 53 + 40) % 150;
    for (let x = seam; x < W; x += 140 + r * 10) {
      line(ctx, x, y, x - 5, y + (rows[r + 1] ?? 64) - rows[r], "rgba(30, 16, 20, 0.3)", 2);
    }
  }
  // Soft sheen.
  const sheen = ctx.createLinearGradient(0, FLOOR_Y, 0, FLOOR_Y + 80);
  sheen.addColorStop(0, "rgba(255, 236, 180, 0.1)");
  sheen.addColorStop(1, "rgba(255, 236, 180, 0)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, FLOOR_Y, W, 80);

  // Dust in the air.
  for (let i = 0; i < 14; i++) {
    const x = 30 + hash(i * 4.1) * 420 + Math.sin(t * 0.5 + i) * 10;
    const y = 200 + hash(i * 7.3) * 440 + Math.cos(t * 0.4 + i * 1.7) * 9;
    ctx.save();
    ctx.globalAlpha = 0.14 + hash(i * 2.2) * 0.15;
    fillEllipse(ctx, x, y, 2, 2, "#fff6d8");
    ctx.restore();
  }
}

function drawRug(ctx: Ctx) {
  shapeRR(ctx, 108, 694, 324, 108, 28, "#1f4049", "transparent", 0);
  shapeRR(ctx, 112, 696, 316, 102, 26, "#2f6b73", "#16333c", 5);
  shapeRR(ctx, 128, 706, 284, 82, 18, "#3a7d82", "transparent", 0);
  ctx.save();
  ctx.strokeStyle = "#f2e3c2";
  ctx.lineWidth = 3;
  shapeRR(ctx, 128, 706, 284, 82, 18, "transparent", "#f2e3c2", 3);
  ctx.restore();
  // Diamond bands.
  const cols = ["#ffd166", "#f08a5d", "#f2e3c2"];
  for (let i = 0; i < 9; i++) {
    const x = 152 + i * 30;
    const y = 747;
    ctx.beginPath();
    ctx.moveTo(x, y - 13);
    ctx.lineTo(x + 11, y);
    ctx.lineTo(x, y + 13);
    ctx.lineTo(x - 11, y);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? cols[i % 3] : "#3a7d82";
    ctx.fill();
    ctx.strokeStyle = "rgba(22, 51, 60, 0.5)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // Fringe on the short ends.
  for (let i = 0; i < 7; i++) {
    const y = 706 + i * 13;
    line(ctx, 100, y, 110, y + 3, "#e7d5b3", 2.5);
    line(ctx, 430, y, 440, y + 3, "#e7d5b3", 2.5);
  }
}

function drawPlant(ctx: Ctx, t: number) {
  const px = 492;
  const py = 716;

  // Shadow.
  ctx.save();
  ctx.globalAlpha = 0.24;
  fillEllipse(ctx, px, py + 2, 46, 12, "#1a1014");
  ctx.restore();

  // Big leaves (behind pot lip).
  const sway = Math.sin(t * 1.35) * 0.05;
  const leaves: Array<[number, number, number, string]> = [
    [-2.4, 96, 22, "#2f7a5c"],
    [-1.85, 126, 24, "#3b9270"],
    [-1.25, 112, 22, "#2f7a5c"],
    [-0.72, 136, 24, "#4aa97f"],
    [-0.2, 104, 21, "#3b9270"],
  ];
  for (const [ang, len, wide, col] of leaves) {
    const a = ang + sway;
    const ex = px + Math.cos(a) * len;
    const ey = py - 76 + Math.sin(a) * len;
    ctx.save();
    ctx.strokeStyle = "#1c2b2c";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(px, py - 72);
    ctx.quadraticCurveTo(px + Math.cos(a) * len * 0.5, py - 76 + Math.sin(a) * len * 0.55, ex, ey);
    ctx.stroke();
    ctx.strokeStyle = col;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px, py - 72);
    ctx.quadraticCurveTo(px + Math.cos(a) * len * 0.5, py - 76 + Math.sin(a) * len * 0.55, ex, ey);
    ctx.stroke();
    ctx.translate(ex, ey);
    ctx.rotate(a + Math.PI / 2);
    shapeEllipse(ctx, 0, 0, wide, wide * 1.25, col, "#1c2b2c", 4);
    line(ctx, 0, -wide * 0.8, 0, wide * 0.9, "rgba(220, 255, 235, 0.35)", 2.5);
    ctx.restore();
  }

  // Pot.
  ctx.beginPath();
  ctx.moveTo(px - 34, py - 70);
  ctx.lineTo(px + 34, py - 70);
  ctx.lineTo(px + 24, py);
  ctx.lineTo(px - 24, py);
  ctx.closePath();
  ctx.fillStyle = "#c97048";
  ctx.fill();
  ctx.strokeStyle = "#27333f";
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";
  ctx.stroke();
  shapeRR(ctx, px - 39, py - 80, 78, 16, 5, "#de8a5e", "#27333f", 5);
  line(ctx, px - 28, py - 54, px - 20, py - 12, "rgba(255, 235, 210, 0.3)", 3);
  // Zigzag band.
  ctx.save();
  ctx.strokeStyle = "#f6e3c2";
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i <= 6; i++) {
    const zx = px - 26 + i * 9;
    const zy = py - 38 + (i % 2 ? 7 : -7);
    if (i === 0) ctx.moveTo(zx, zy);
    else ctx.lineTo(zx, zy);
  }
  ctx.stroke();
  ctx.restore();
}

function drawSunbeam(ctx: Ctx, t: number) {
  // Light spilling from the left window across the floor.
  const beam = ctx.createLinearGradient(60, 150, 280, 790);
  beam.addColorStop(0, "rgba(255, 244, 200, 0.28)");
  beam.addColorStop(0.6, "rgba(255, 238, 180, 0.12)");
  beam.addColorStop(1, "rgba(255, 238, 180, 0)");
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(22, 132);
  ctx.lineTo(110, 132);
  ctx.lineTo(336, 792);
  ctx.lineTo(108, 792);
  ctx.closePath();
  ctx.fill();
  // Window mullion shadows in the patch of light on the floor.
  ctx.globalAlpha = 0.34;
  ctx.strokeStyle = "rgba(30, 30, 40, 0.45)";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(196, 690);
  ctx.lineTo(228, 794);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(112, 734);
  ctx.lineTo(326, 750);
  ctx.stroke();
  ctx.restore();
  void t;
}
