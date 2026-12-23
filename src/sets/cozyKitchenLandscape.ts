import { fillEllipse, hash, line, shapeEllipse, shapeRR, type Ctx } from "../engine/draw";
import { drawSnowfall, type WeatherPreset } from "../engine/weather";

/**
 * Landscape (960x540) recomposition of the cozy night kitchen: range + hood
 * on the left, open shelves in the middle, gingham-curtained weather window
 * and farmhouse sink on the right, warm checkerboard floor and a long braided
 * rug in front of the counter.
 */
const W = 960;
const H = 540;
export const KITCHEN_LANDSCAPE_FLOOR_Y = 384;
const FLOOR_Y = KITCHEN_LANDSCAPE_FLOOR_Y;

export function drawCozyKitchenLandscape(ctx: Ctx, t: number, energy = 0, weather: WeatherPreset = "snowy") {
  drawWall(ctx);
  drawTile(ctx);
  drawWindow(ctx, t, weather);
  drawShelves(ctx, t);
  drawHood(ctx, t);
  drawPendants(ctx, t);
  drawFloor(ctx);
  drawCabinets(ctx);
  drawStove(ctx, t);
  drawCounterAndSink(ctx, t);
  drawRug(ctx);
  drawAmbient(ctx, t, energy);
}

function drawWall(ctx: Ctx) {
  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  wall.addColorStop(0, "#efd7b6");
  wall.addColorStop(0.55, "#e7c9a2");
  wall.addColorStop(1, "#d8b388");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, FLOOR_Y);

  // Subtle wallpaper stripes + tiny leaf sprigs.
  ctx.save();
  for (let x = 14; x < W; x += 46) {
    line(ctx, x, 0, x, 198, "rgba(255, 245, 224, 0.34)", 4);
    line(ctx, x + 23, 0, x + 23, 198, "rgba(150, 100, 60, 0.08)", 2);
  }
  for (let i = 0; i < 42; i++) {
    const x = 24 + (i % 16) * 60 + ((Math.floor(i / 16) % 2) * 30);
    const y = 34 + Math.floor(i / 16) * 44;
    fillEllipse(ctx, x, y, 4.5, 2.5, "rgba(122, 88, 62, 0.16)");
    fillEllipse(ctx, x + 7, y - 4, 4.5, 2.5, "rgba(122, 88, 62, 0.14)");
    fillEllipse(ctx, x - 6, y + 5, 3.5, 2, "rgba(122, 88, 62, 0.12)");
  }
  ctx.restore();

  // Ceiling shadow.
  const ceil = ctx.createLinearGradient(0, 0, 0, 80);
  ceil.addColorStop(0, "rgba(70, 40, 30, 0.32)");
  ceil.addColorStop(1, "rgba(70, 40, 30, 0)");
  ctx.fillStyle = ceil;
  ctx.fillRect(0, 0, W, 80);
}

function drawTile(ctx: Ctx) {
  // Backsplash field.
  ctx.fillStyle = "#f0e3cd";
  ctx.fillRect(0, 198, W, 66);
  const tw = 24;
  const th = 22;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < Math.ceil(W / tw) + 1; c++) {
      const x = c * tw + (r % 2 ? -tw / 2 : 0);
      const y = 198 + r * th;
      const accent = (c * 3 + r * 5) % 17 === 0;
      ctx.fillStyle = accent ? "#8fbcb8" : (c + r) % 2 === 0 ? "#f4e9d7" : "#ead9bf";
      ctx.fillRect(x + 1, y + 1, tw - 2, th - 2);
      ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
      ctx.fillRect(x + 2, y + 2, tw - 4, 2);
    }
  }
  // Tile border.
  shapeRR(ctx, 0, 191, W, 8, 2, "#cfb590", "#7d6048", 3);
  line(ctx, 0, 264, W, 264, "rgba(80, 55, 40, 0.35)", 3);
}

function drawWindow(ctx: Ctx, t: number, weather: WeatherPreset) {
  const x = 716;
  const y = 46;
  const w = 184;
  const h = 198;

  // Outer frame.
  shapeRR(ctx, x - 8, y - 8, w + 16, h + 16, 6, "#f7ecda", "#26333b", 5);

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  // Night sky.
  if (weather === "autumn") {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, "#432048");
    g.addColorStop(0.6, "#a14a55");
    g.addColorStop(1, "#e99662");
    ctx.fillStyle = g;
  } else if (weather === "clear-night") {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, "#07122f");
    g.addColorStop(0.7, "#183366");
    g.addColorStop(1, "#31548f");
    ctx.fillStyle = g;
  } else {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, "#0c1a44");
    g.addColorStop(0.6, "#25427f");
    g.addColorStop(1, "#5d7db5");
    ctx.fillStyle = g;
  }
  ctx.fillRect(x, y, w, h);

  // Stars.
  for (let i = 0; i < 26; i++) {
    const sx = x + hash(i * 3.3 + 4) * w;
    const sy = y + hash(i * 7.7 + 1) * h * 0.62;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.8 + hash(i) * 1.6) + i));
    ctx.save();
    ctx.globalAlpha = tw * (weather === "autumn" ? 0.35 : 0.8);
    fillEllipse(ctx, sx, sy, 1.6, 1.6, "#ffffff");
    ctx.restore();
  }

  // Moon.
  const mx = x + 128;
  const my = y + 42;
  const mg = ctx.createRadialGradient(mx, my, 2, mx, my, 46);
  mg.addColorStop(0, "rgba(255, 248, 220, 0.5)");
  mg.addColorStop(1, "rgba(255, 248, 220, 0)");
  ctx.fillStyle = mg;
  ctx.fillRect(x, y, w, h);
  fillEllipse(ctx, mx, my, 18, 18, "#fff5d2");
  fillEllipse(ctx, mx + 6, my - 4, 14, 14, weather === "autumn" ? "#8e4557" : weather === "clear-night" ? "#11234a" : "#1d3364");

  // Distant snowy hills + pines.
  ctx.fillStyle = weather === "autumn" ? "#5a3448" : "#7f9cc9";
  ctx.beginPath();
  ctx.moveTo(x, y + h - 44);
  ctx.quadraticCurveTo(x + 48, y + h - 72, x + 108, y + h - 50);
  ctx.quadraticCurveTo(x + 150, y + h - 68, x + w, y + h - 46);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = weather === "autumn" ? "#3c2438" : "#2d446d";
  // Pine silhouettes.
  for (const [px, ph] of [
    [x + 28, 46],
    [x + 48, 32],
    [x + 150, 42],
  ] as const) {
    const base = y + h - 36;
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.moveTo(px, base - ph + k * ph * 0.26);
      ctx.lineTo(px - 11 + k * 2, base - ph * 0.36 + k * ph * 0.28);
      ctx.lineTo(px + 11 - k * 2, base - ph * 0.36 + k * ph * 0.28);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = weather === "autumn" ? "#3c2438" : "#2d446d";
  }
  // Snow bank.
  ctx.fillStyle = "#e9f3ff";
  ctx.beginPath();
  ctx.moveTo(x, y + h - 24);
  ctx.quadraticCurveTo(x + 58, y + h - 42, x + 124, y + h - 26);
  ctx.quadraticCurveTo(x + 160, y + h - 36, x + w, y + h - 24);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();

  // Weather seen through the glass.
  const rect = { x, y, w, h };
  if (weather === "snowy") {
    drawSnowfall(ctx, t, rect, 30, { wind: 7, minSize: 1 });
    shapeRR(ctx, x + 8, y + h - 7, 52, 7, 3.5, "#f6fbff", "transparent", 0);
    shapeRR(ctx, x + 116, y + h - 8, 46, 8, 4, "#f6fbff", "transparent", 0);
  } else if (weather === "windy" || weather === "autumn") {
    for (let i = 0; i < 4; i++) {
      const u = ((t * 0.35 + i * 0.27) % 1 + 1) % 1;
      const fx = x + u * (w + 20) - 10;
      const fy = y + 40 + hash(i * 3.7) * (h - 80) + Math.sin(t * 2 + i) * 8;
      fillEllipse(ctx, fx, fy, 5.5, 3.2, ["#e0632a", "#f2b33d", "#c9412c"][i % 3]);
    }
  }
  ctx.restore();

  // Mullions.
  ctx.fillStyle = "#f7ecda";
  ctx.fillRect(x + w / 2 - 3, y, 6, h);
  ctx.fillRect(x, y + h * 0.45 - 3, w, 6);
  ctx.strokeStyle = "rgba(38, 51, 59, 0.35)";
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);

  // Curtain rod + checked curtains.
  line(ctx, x - 22, y - 16, x + w + 22, y - 16, "#26333b", 6);
  line(ctx, x - 22, y - 17, x + w + 22, y - 17, "#c9965f", 3);
  fillEllipse(ctx, x - 24, y - 16, 5, 5, "#c9965f");
  fillEllipse(ctx, x + w + 24, y - 16, 5, 5, "#c9965f");
  for (const side of [-1, 1] as const) {
    const cx = side === -1 ? x - 10 : x + w + 10;
    ctx.beginPath();
    ctx.moveTo(cx - side * 10, y - 14);
    ctx.lineTo(cx + side * 20, y - 14);
    ctx.quadraticCurveTo(cx + side * 11, y + h * 0.5, cx + side * 6, y + h + 16);
    ctx.lineTo(cx - side * 24, y + h + 16);
    ctx.quadraticCurveTo(cx - side * 2, y + h * 0.45, cx - side * 10, y - 14);
    ctx.closePath();
    ctx.fillStyle = "#c96b4b";
    ctx.fill();
    ctx.strokeStyle = "#26333b";
    ctx.lineWidth = 4;
    ctx.lineJoin = "round";
    ctx.stroke();
    // Gingham checks.
    ctx.save();
    ctx.clip();
    ctx.globalAlpha = 0.24;
    ctx.fillStyle = "#fff3df";
    for (let gy = y - 8; gy < y + h + 20; gy += 14) ctx.fillRect(cx - 34, gy, 72, 5);
    for (let gx = cx - 34; gx < cx + 38; gx += 14) ctx.fillRect(gx, y - 16, 5, h + 36);
    ctx.restore();
    // Tie-back.
    shapeRR(ctx, cx - side * 14 - 9, y + h * 0.56, 18, 9, 4, "#f2c14e", "#26333b", 3);
  }

  // Sill + little potted herb.
  shapeRR(ctx, x - 14, y + h + 8, w + 28, 12, 4, "#d7a06b", "#26333b", 4);
  shapeRR(ctx, x + 24, y + h - 12, 28, 22, 5, "#c96b4b", "#26333b", 4);
  for (let i = 0; i < 5; i++) {
    const lx = x + 30 + i * 4.5;
    const sway = Math.sin(t * 1.9 + i * 0.8) * 2.5;
    line(ctx, lx, y + h - 12, lx + sway, y + h - 30 - (i % 2) * 6, "#3f7a58", 4);
    fillEllipse(ctx, lx + sway, y + h - 32 - (i % 2) * 6, 4, 3, "#5da57a");
  }
}

function drawShelves(ctx: Ctx, t: number) {
  const x = 286;
  const w = 300;
  const topY = 118;
  const lowY = 170;
  for (const sy of [topY, lowY]) {
    shapeRR(ctx, x, sy, w, 9, 3, "#a86c45", "#26333b", 4);
    line(ctx, x + 4, sy + 2, x + w - 4, sy + 2, "#d19a6b", 2);
    for (const bx of [x + 26, x + w - 42]) {
      line(ctx, bx, sy + 9, bx, sy + 20, "#26333b", 4);
      line(ctx, bx + 8, sy + 9, bx, sy + 20, "#26333b", 4);
    }
  }
  // Top shelf: plates, jars, mug, trailing plant.
  for (let i = 0; i < 3; i++) {
    shapeEllipse(ctx, x + 26, topY - 8 - i * 7, 20, 6, i % 2 ? "#f5eee2" : "#e9c7b7", "#26333b", 3);
  }
  for (const [jx, fill, hgt] of [
    [x + 58, "#e9a64b", 36],
    [x + 88, "#c9533f", 30],
    [x + 118, "#8a6a4a", 34],
    [x + 148, "#8fbcb8", 28],
  ] as const) {
    shapeRR(ctx, jx, topY - hgt, 24, hgt, 5, fill, "#26333b", 3.5);
    shapeRR(ctx, jx + 3, topY - hgt - 7, 18, 8, 3, "#d8c7a8", "#26333b", 3);
    ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
    ctx.fillRect(jx + 4, topY - hgt + 5, 4, hgt - 12);
  }
  // Mug + hanging little plant.
  shapeRR(ctx, x + 190, topY - 20, 18, 18, 4, "#3d8b8f", "#26333b", 3);
  ctx.strokeStyle = "#26333b";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(x + 210, topY - 11, 5, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  const sway = Math.sin(t * 1.5) * 2;
  line(ctx, x + 238, topY, x + 240 + sway, topY + 18, "#3f7a58", 3);
  fillEllipse(ctx, x + 236 + sway, topY + 19, 7, 5, "#4a9a70");
  fillEllipse(ctx, x + 245 + sway, topY + 23, 6, 4.5, "#5da57a");
  // Little cookie jar on the far right.
  shapeRR(ctx, x + 262, topY - 26, 24, 26, 6, "#e8dcc6", "#26333b", 3.5);
  shapeRR(ctx, x + 265, topY - 32, 18, 8, 3, "#c9965f", "#26333b", 3);
  fillEllipse(ctx, x + 274, topY - 12, 5, 5, "#c9533f");

  // Lower shelf: bowls, canister, teapot, cookbook, plates.
  for (let i = 0; i < 2; i++) {
    shapeEllipse(ctx, x + 26, lowY - 8 - i * 7, 19, 7, i ? "#e9c7b7" : "#f4ede0", "#26333b", 3);
  }
  shapeRR(ctx, x + 58, lowY - 36, 26, 36, 5, "#e8dcc6", "#26333b", 3.5);
  shapeRR(ctx, x + 61, lowY - 42, 20, 8, 3, "#c9965f", "#26333b", 3);
  ctx.save();
  ctx.fillStyle = "#8a6a4a";
  ctx.font = "bold 9px monospace";
  ctx.textAlign = "center";
  ctx.fillText("FLOUR", x + 71, lowY - 13);
  ctx.restore();
  // Teapot.
  shapeEllipse(ctx, x + 126, lowY - 14, 18, 15, "#3d8b8f", "#26333b", 4);
  shapeRR(ctx, x + 117, lowY - 35, 18, 8, 3, "#317176", "#26333b", 3);
  fillEllipse(ctx, x + 126, lowY - 39, 4, 4, "#f2c14e");
  ctx.beginPath();
  ctx.moveTo(x + 142, lowY - 16);
  ctx.lineTo(x + 154, lowY - 24);
  ctx.lineTo(x + 148, lowY - 10);
  ctx.closePath();
  ctx.fillStyle = "#3d8b8f";
  ctx.fill();
  ctx.strokeStyle = "#26333b";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 108, lowY - 14, 8, Math.PI * 0.5, Math.PI * 1.5);
  ctx.strokeStyle = "#26333b";
  ctx.lineWidth = 4;
  ctx.stroke();
  // Cookbook.
  shapeRR(ctx, x + 166, lowY - 38, 26, 38, 3, "#c9533f", "#26333b", 3.5);
  ctx.fillStyle = "#f7e9d0";
  ctx.fillRect(x + 171, lowY - 30, 16, 4);
  ctx.fillRect(x + 171, lowY - 22, 11, 3);
  fillEllipse(ctx, x + 179, lowY - 8, 5, 5, "#f2c14e");
  // Stacked bowls + plate.
  for (let i = 0; i < 3; i++) {
    shapeEllipse(ctx, x + 222, lowY - 6 - i * 7, 22, 7, ["#f4ede0", "#e0a45e", "#f4ede0"][i], "#26333b", 3);
  }
  shapeEllipse(ctx, x + 268, lowY - 16, 15, 15, "#d9534a", "#26333b", 3.5);
  shapeEllipse(ctx, x + 268, lowY - 16, 10, 10, "#f4ede0", "#26333b", 2.5);
  fillEllipse(ctx, x + 268, lowY - 16, 4.5, 4.5, "#f2c14e");
}

function drawHood(ctx: Ctx, t: number) {
  // Chimney + hood over the range.
  shapeRR(ctx, 82, 20, 52, 142, 3, "#c8c2b8", "#26333b", 5);
  line(ctx, 86, 26, 86, 160, "#e6e1d8", 3);
  shapeRR(ctx, 76, 16, 64, 12, 4, "#b4aea5", "#26333b", 4);
  ctx.beginPath();
  ctx.moveTo(64, 152);
  ctx.lineTo(152, 152);
  ctx.lineTo(180, 224);
  ctx.lineTo(34, 224);
  ctx.closePath();
  ctx.fillStyle = "#d8d2c6";
  ctx.fill();
  ctx.strokeStyle = "#26333b";
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";
  ctx.stroke();
  line(ctx, 76, 158, 44, 218, "#f0ece4", 3);
  // Vent slots + under-light.
  for (let i = 0; i < 5; i++) {
    shapeRR(ctx, 76 + i * 13, 166, 8, 22, 3, "#89847c", "#26333b", 2.5);
  }
  shapeRR(ctx, 48, 220, 118, 7, 3, "#fff2c4", "#26333b", 3);
  const lamp = ctx.createRadialGradient(104, 226, 2, 104, 226, 76);
  lamp.addColorStop(0, "rgba(255, 226, 150, 0.38)");
  lamp.addColorStop(1, "rgba(255, 226, 150, 0)");
  ctx.fillStyle = lamp;
  ctx.fillRect(20, 194, 170, 120);
  void t;
}

function drawPendants(ctx: Ctx, t: number) {
  for (const [px, drop, col] of [
    [418, 30, "#e6a65a"],
    [668, 26, "#3d8b8f"],
  ] as const) {
    line(ctx, px, 0, px, drop, "#26333b", 4);
    ctx.beginPath();
    ctx.moveTo(px - 28, drop + 30);
    ctx.lineTo(px - 11, drop);
    ctx.lineTo(px + 11, drop);
    ctx.lineTo(px + 28, drop + 30);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
    ctx.strokeStyle = "#26333b";
    ctx.lineWidth = 4;
    ctx.lineJoin = "round";
    ctx.stroke();
    line(ctx, px - 15, drop + 6, px - 4, drop + 6, "rgba(255, 255, 255, 0.35)", 3);
    shapeRR(ctx, px - 8, drop + 26, 16, 11, 5, "#fff3c4", "#26333b", 3);
    const pulse = 0.85 + 0.15 * Math.sin(t * 2 + px);
    const glow = ctx.createRadialGradient(px, drop + 36, 2, px, drop + 36, 90);
    glow.addColorStop(0, `rgba(255, 226, 150, ${0.3 * pulse})`);
    glow.addColorStop(1, "rgba(255, 226, 150, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(px - 92, drop - 48, 184, 184);
  }
}

function drawFloor(ctx: Ctx) {
  // Warm checkerboard tiles in perspective.
  ctx.fillStyle = "#3b2a27";
  ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
  const vpX = 480;
  const vpY = 310;
  const rows = [0, 8, 20, 36, 56, 82, 114, 156];
  const cols = 18;
  for (let r = 0; r < rows.length - 1; r++) {
    const y0 = FLOOR_Y + rows[r];
    const y1 = FLOOR_Y + rows[r + 1];
    const f0 = (y0 - vpY) / (H - vpY);
    const f1 = (y1 - vpY) / (H - vpY);
    for (let c = -2; c < cols; c++) {
      const bx0 = c * 62 - 24;
      const bx1 = bx0 + 62;
      const x00 = vpX + (bx0 - vpX) * f0;
      const x10 = vpX + (bx1 - vpX) * f0;
      const x01 = vpX + (bx0 - vpX) * f1;
      const x11 = vpX + (bx1 - vpX) * f1;
      const light = (r + c) % 2 === 0;
      ctx.beginPath();
      ctx.moveTo(x00, y0);
      ctx.lineTo(x10, y0);
      ctx.lineTo(x11, y1);
      ctx.lineTo(x01, y1);
      ctx.closePath();
      ctx.fillStyle = light ? "#b8815f" : "#8b5a45";
      ctx.fill();
      ctx.strokeStyle = "rgba(40, 24, 22, 0.36)";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  // Warm sheen near the counter.
  const sheen = ctx.createLinearGradient(0, FLOOR_Y, 0, FLOOR_Y + 70);
  sheen.addColorStop(0, "rgba(255, 208, 140, 0.22)");
  sheen.addColorStop(1, "rgba(255, 208, 140, 0)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, FLOOR_Y, W, 70);
}

function drawCabinets(ctx: Ctx) {
  // Base cabinet carcasses running from the range to the right wall.
  shapeRR(ctx, 182, 282, 760, 102, 2, "#3d7476", "#26333b", 5);
  // Toe kicks.
  shapeRR(ctx, 182, 366, 760, 16, 2, "#1e3338", "#26333b", 3);

  // Drawer row.
  for (const [dx, dw] of [
    [192, 172],
    [372, 172],
    [552, 172],
    [732, 196],
  ] as const) {
    shapeRR(ctx, dx, 288, dw, 28, 4, "#4a8587", "#26333b", 4);
    line(ctx, dx + 12, 295, dx + dw - 12, 295, "rgba(255, 255, 255, 0.25)", 2);
    fillEllipse(ctx, dx + dw / 2, 306, 13, 4.5, "#26333b");
    fillEllipse(ctx, dx + dw / 2, 305, 12, 3.5, "#f2c14e");
  }

  // Door run under the drawers.
  for (const [dx, dw] of [
    [192, 84],
    [280, 84],
    [372, 84],
    [460, 84],
    [552, 84],
    [640, 84],
    [732, 98],
    [834, 94],
  ] as const) {
    shapeRR(ctx, dx, 322, dw, 44, 4, "#3a6f72", "#26333b", 4);
    shapeRR(ctx, dx + 8, 328, dw - 16, 32, 3, "transparent", "#2b575a", 3);
    const kx = dx + (dx % 168 < 84 ? dw - 12 : 12);
    fillEllipse(ctx, kx, 344, 5, 5, "#26333b");
    fillEllipse(ctx, kx, 344, 3.5, 3.5, "#f2c14e");
  }
  // Little apron detail under the sink.
  shapeRR(ctx, 722, 282, 210, 8, 3, "#cfe0da", "#26333b", 3);
}

function drawStove(ctx: Ctx, t: number) {
  // Range body.
  shapeRR(ctx, 38, 250, 140, 126, 6, "#31494f", "#253136", 5);
  shapeRR(ctx, 44, 352, 128, 22, 4, "#3a555b", "#253136", 4);
  fillEllipse(ctx, 108, 364, 14, 4, "#253136");
  fillEllipse(ctx, 108, 363, 13, 3.2, "#f2c14e");

  // Cooktop.
  shapeRR(ctx, 34, 240, 148, 18, 5, "#1d2b30", "#253136", 4);
  for (const cx of [76, 142]) {
    shapeEllipse(ctx, cx, 249, 25, 6, "#131e22", "#43575d", 2.5);
    shapeEllipse(ctx, cx, 249, 15, 3.5, "#2b3a3f", "#5a7077", 1.5);
  }

  // Kettle on the left burner.
  const steam = Math.sin(t * 1.7) * 3;
  for (let i = 0; i < 3; i++) {
    const sy = 210 - i * 13;
    ctx.save();
    ctx.globalAlpha = 0.25 - i * 0.05;
    ctx.strokeStyle = "#fff7ea";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(74 + steam * (i + 1) * 0.5, sy);
    ctx.quadraticCurveTo(68 - steam * (i + 1), sy - 8, 76 + steam * (i + 1) * 0.8, sy - 15);
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(74, 222, 13, Math.PI, Math.PI * 2);
  ctx.strokeStyle = "#253136";
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = "#d9534a";
  ctx.lineWidth = 3;
  ctx.stroke();
  shapeRR(ctx, 58, 222, 36, 20, 8, "#e05a4e", "#253136", 4);
  ctx.beginPath();
  ctx.moveTo(92, 228);
  ctx.lineTo(106, 220);
  ctx.lineTo(98, 236);
  ctx.closePath();
  ctx.fillStyle = "#e05a4e";
  ctx.fill();
  ctx.strokeStyle = "#253136";
  ctx.lineWidth = 3.5;
  ctx.lineJoin = "round";
  ctx.stroke();
  shapeRR(ctx, 67, 217, 16, 7, 3, "#c9463e", "#253136", 3);
  fillEllipse(ctx, 75, 214, 4, 3, "#f2c14e");

  // Red pot on the right burner.
  shapeRR(ctx, 124, 220, 42, 22, 6, "#c9533f", "#253136", 4);
  shapeRR(ctx, 120, 218, 50, 7, 3, "#e07a5f", "#253136", 3);
  fillEllipse(ctx, 145, 215, 5, 4, "#253136");
  fillEllipse(ctx, 145, 214, 3, 2.5, "#f2c14e");
  line(ctx, 116, 232, 126, 232, "#253136", 5);
  line(ctx, 164, 232, 174, 232, "#253136", 5);

  // Knobs + oven door.
  for (let i = 0; i < 4; i++) shapeEllipse(ctx, 60 + i * 28, 274, 6, 6, "#e2d6c2", "#253136", 3);
  shapeRR(ctx, 48, 286, 120, 72, 6, "#3b575d", "#253136", 4);
  shapeRR(ctx, 64, 298, 88, 42, 5, "#16252a", "#253136", 4);
  ctx.save();
  ctx.beginPath();
  ctx.rect(66, 300, 84, 38);
  ctx.clip();
  const glow = ctx.createLinearGradient(0, 300, 0, 338);
  glow.addColorStop(0, "rgba(255, 180, 100, 0.35)");
  glow.addColorStop(1, "rgba(255, 140, 80, 0.12)");
  ctx.fillStyle = glow;
  ctx.fillRect(66, 300, 84, 38);
  fillEllipse(ctx, 108, 326, 28, 10, "#6b3b2c");
  fillEllipse(ctx, 108, 322, 24, 7, "#e0a45e");
  line(ctx, 86, 320, 130, 320, "#b5763e", 2);
  ctx.restore();
  shapeRR(ctx, 58, 290, 100, 8, 4, "#253136", "#253136", 2);
  line(ctx, 62, 293, 154, 293, "#e2d6c2", 3);
  // Oven light.
  fillEllipse(ctx, 154, 294, 2.5, 2.5, "#ffd166");
}

function drawCounterAndSink(ctx: Ctx, t: number) {
  // Butcher-block countertop from the stove edge around to the right wall.
  shapeRR(ctx, 180, 262, 770, 20, 5, "#b97b4c", "#26333b", 5);
  line(ctx, 188, 266, 942, 266, "#dfa673", 3);
  ctx.save();
  ctx.globalAlpha = 0.2;
  for (let i = 0; i < 18; i++) {
    line(ctx, 198 + i * 42, 271 + (i % 2) * 3, 218 + i * 42, 271 + (i % 2) * 3, "#5e3a24", 2);
  }
  ctx.restore();

  // Farmhouse sink.
  shapeRR(ctx, 756, 262, 124, 25, 6, "#c7d2d6", "#26333b", 5);
  shapeRR(ctx, 764, 265, 108, 17, 4, "#8fa3ac", "#26333b", 3);
  line(ctx, 772, 270, 864, 270, "#dfeaee", 2.5);
  fillEllipse(ctx, 820, 283, 5, 3, "#26333b");
  // Faucet.
  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = "#26333b";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(896, 262);
  ctx.lineTo(896, 210);
  ctx.quadraticCurveTo(896, 188, 872, 188);
  ctx.lineTo(856, 188);
  ctx.quadraticCurveTo(842, 188, 842, 204);
  ctx.lineTo(842, 220);
  ctx.stroke();
  ctx.strokeStyle = "#d9c08a";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(896, 262);
  ctx.lineTo(896, 210);
  ctx.quadraticCurveTo(896, 188, 872, 188);
  ctx.lineTo(856, 188);
  ctx.quadraticCurveTo(842, 188, 842, 204);
  ctx.lineTo(842, 220);
  ctx.stroke();
  ctx.restore();
  // Little drip.
  const drip = (t * 0.9) % 1;
  ctx.save();
  ctx.globalAlpha = 0.7 * (1 - drip);
  fillEllipse(ctx, 842, 226 + drip * 20, 2.5, 3.5, "#bfe7f2");
  ctx.restore();
  // Soap bottle.
  shapeRR(ctx, 722, 232, 16, 30, 5, "#8fbfae", "#26333b", 3.5);
  shapeRR(ctx, 727, 224, 6, 10, 2, "#d9c08a", "#26333b", 2.5);

  // Cutting board + bread + tomatoes.
  shapeRR(ctx, 300, 252, 94, 14, 4, "#9a623d", "#26333b", 4);
  shapeEllipse(ctx, 334, 243, 26, 14, "#e0a45e", "#26333b", 4, -0.08);
  line(ctx, 320, 239, 328, 247, "#b5763e", 2.5);
  line(ctx, 334, 235, 342, 245, "#b5763e", 2.5);
  line(ctx, 348, 235, 356, 245, "#b5763e", 2.5);
  for (const [tx, ty] of [
    [374, 251],
    [386, 254],
  ] as const) {
    shapeEllipse(ctx, tx, ty, 7.5, 6.5, "#d9534a", "#26333b", 3);
    fillEllipse(ctx, tx - 2, ty - 2, 2, 1.5, "#ff9a8a");
  }
  // Fruit bowl.
  ctx.beginPath();
  ctx.moveTo(452, 250);
  ctx.quadraticCurveTo(454, 270, 494, 270);
  ctx.quadraticCurveTo(534, 270, 536, 250);
  ctx.closePath();
  ctx.fillStyle = "#e6c79c";
  ctx.fill();
  ctx.strokeStyle = "#26333b";
  ctx.lineWidth = 4;
  ctx.lineJoin = "round";
  ctx.stroke();
  shapeEllipse(ctx, 474, 243, 12, 11, "#f08a3c", "#26333b", 3.5);
  shapeEllipse(ctx, 498, 242, 12, 11, "#d9534a", "#26333b", 3.5);
  shapeEllipse(ctx, 514, 246, 11, 10, "#f2b33d", "#26333b", 3.5);
  shapeEllipse(ctx, 488, 234, 11, 10, "#8fbf6a", "#26333b", 3.5);
  line(ctx, 474, 233, 477, 228, "#5b3a24", 2.5);
  line(ctx, 498, 232, 501, 228, "#5b3a24", 2.5);
  const shine = 0.5 + 0.5 * Math.sin(t * 2.1);
  ctx.save();
  ctx.globalAlpha = 0.25 + shine * 0.2;
  fillEllipse(ctx, 483, 240, 3, 2, "#ffffff");
  ctx.restore();

  // Utensil crock + wooden spoons.
  shapeRR(ctx, 206, 232, 22, 32, 5, "#e9dcc7", "#26333b", 3.5);
  line(ctx, 214, 232, 210, 208, "#26333b", 5);
  line(ctx, 214, 232, 210, 208, "#b97b4c", 2.5);
  shapeEllipse(ctx, 209, 205, 6, 8, "#b97b4c", "#26333b", 3);
  line(ctx, 220, 232, 224, 210, "#26333b", 5);
  line(ctx, 220, 232, 224, 210, "#b97b4c", 2.5);
  shapeRR(ctx, 220, 202, 9, 10, 2, "#d9c08a", "#26333b", 2.5);

  // Tea towel hanging over oven handle.
  ctx.beginPath();
  ctx.moveTo(112, 293);
  ctx.lineTo(136, 293);
  ctx.lineTo(138, 336);
  ctx.lineTo(124, 330);
  ctx.lineTo(112, 338);
  ctx.closePath();
  ctx.fillStyle = "#f4ede0";
  ctx.fill();
  ctx.strokeStyle = "#26333b";
  ctx.lineWidth = 3.5;
  ctx.lineJoin = "round";
  ctx.stroke();
  line(ctx, 115, 312, 135, 312, "#c9533f", 3);
  line(ctx, 115, 321, 136, 321, "#c9533f", 3);
}

function drawRug(ctx: Ctx) {
  const cx = 500;
  const cy = 470;
  const bands: Array<[number, number, string]> = [
    [290, 44, "#2b2024"],
    [282, 41, "#8f3f45"],
    [246, 35, "#e2b56d"],
    [208, 29, "#a64b45"],
    [164, 23, "#f0dcb8"],
    [112, 16, "#3d7476"],
  ];
  for (const [rx, ry, col] of bands) {
    shapeEllipse(ctx, cx, cy, rx, ry, col, "#2b2024", col === "#2b2024" ? 0 : 3);
  }
  // Woven ring texture.
  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.strokeStyle = "#2b2024";
  ctx.setLineDash([6, 8]);
  ctx.lineWidth = 2;
  for (const [rx, ry] of [
    [266, 38],
    [228, 32],
    [186, 26],
    [138, 20],
  ] as const) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawAmbient(ctx: Ctx, t: number, energy: number) {
  // Warm lamp wash + cool window light.
  const warm = ctx.createRadialGradient(480, 250, 30, 480, 290, 480);
  warm.addColorStop(0, `rgba(255, 184, 100, ${0.14 + energy * 0.03})`);
  warm.addColorStop(1, "rgba(255, 184, 100, 0)");
  ctx.fillStyle = warm;
  ctx.fillRect(0, 0, W, H);

  const cool = ctx.createRadialGradient(808, 140, 20, 808, 190, 230);
  cool.addColorStop(0, "rgba(140, 190, 255, 0.14)");
  cool.addColorStop(1, "rgba(140, 190, 255, 0)");
  ctx.fillStyle = cool;
  ctx.fillRect(560, 0, 400, 420);

  // Floating flour / dust motes in the lamp light.
  for (let i = 0; i < 12; i++) {
    const x = 160 + hash(i * 4.3) * 640 + Math.sin(t * 0.5 + i) * 12;
    const y = 130 + hash(i * 7.1 + 3) * 280 + Math.cos(t * 0.4 + i * 1.6) * 9;
    ctx.save();
    ctx.globalAlpha = 0.16 + hash(i * 2.7) * 0.14;
    fillEllipse(ctx, x, y, 2, 2, "#fff6dc");
    ctx.restore();
  }
}
