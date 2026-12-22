import { fillEllipse, fillRR, hash, line, shapeEllipse, shapeRR, type Ctx } from "../engine/draw";
import { drawSnowfall, type WeatherPreset } from "../engine/weather";

const W = 540;
const H = 960;
const FLOOR_Y = 656;

/**
 * "cozy-kitchen": a warm, lived-in kitchen at night — snowy window over the
 * sink, steaming kettle on the range, open shelves of crockery, checkered
 * floor and a braided rug. Pairs well with the family cast.
 */
export function drawCozyKitchen(ctx: Ctx, t: number, energy = 0, weather: WeatherPreset = "snowy") {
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
    line(ctx, x, 0, x, 360, "rgba(255, 245, 224, 0.34)", 4);
    line(ctx, x + 23, 0, x + 23, 360, "rgba(150, 100, 60, 0.08)", 2);
  }
  for (let i = 0; i < 34; i++) {
    const x = 24 + (i % 9) * 58 + ((Math.floor(i / 9) % 2) * 28);
    const y = 44 + Math.floor(i / 9) * 68;
    const sway = Math.sin(201 + Math.sin(0) + i * 1.7) * 0 + 0;
    fillEllipse(ctx, x, y, 4.5, 2.5, "rgba(122, 88, 62, 0.16)");
    fillEllipse(ctx, x + 7 + sway, y - 4, 4.5, 2.5, "rgba(122, 88, 62, 0.14)");
    fillEllipse(ctx, x - 6, y + 5, 3.5, 2, "rgba(122, 88, 62, 0.12)");
  }
  ctx.restore();

  // Ceiling shadow.
  const ceil = ctx.createLinearGradient(0, 0, 0, 110);
  ceil.addColorStop(0, "rgba(70, 40, 30, 0.32)");
  ceil.addColorStop(1, "rgba(70, 40, 30, 0)");
  ctx.fillStyle = ceil;
  ctx.fillRect(0, 0, W, 110);
}

function drawTile(ctx: Ctx) {
  // Backsplash field.
  ctx.fillStyle = "#f0e3cd";
  ctx.fillRect(0, 356, W, 112);
  const tw = 22;
  const th = 24;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < Math.ceil(W / tw) + 1; c++) {
      const x = c * tw + (r % 2 ? -tw / 2 : 0);
      const y = 356 + r * th;
      const accent = (c * 3 + r * 5) % 17 === 0;
      ctx.fillStyle = accent ? "#8fbcb8" : (c + r) % 2 === 0 ? "#f4e9d7" : "#ead9bf";
      ctx.fillRect(x + 1, y + 1, tw - 2, th - 2);
      ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
      ctx.fillRect(x + 2, y + 2, tw - 4, 2);
    }
  }
  // Tile border.
  shapeRR(ctx, 0, 350, W, 8, 2, "#cfb590", "#7d6048", 3);
  line(ctx, 0, 466, W, 466, "rgba(80, 55, 40, 0.35)", 3);
}

function drawWindow(ctx: Ctx, t: number, weather: WeatherPreset) {
  const x = 352;
  const y = 138;
  const w = 140;
  const h = 204;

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
  for (let i = 0; i < 20; i++) {
    const sx = x + hash(i * 3.3 + 4) * w;
    const sy = y + hash(i * 7.7 + 1) * h * 0.62;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.8 + hash(i) * 1.6) + i));
    ctx.save();
    ctx.globalAlpha = tw * (weather === "autumn" ? 0.35 : 0.8);
    fillEllipse(ctx, sx, sy, 1.6, 1.6, "#ffffff");
    ctx.restore();
  }

  // Moon.
  const mx = x + 98;
  const my = y + 44;
  const mg = ctx.createRadialGradient(mx, my, 2, mx, my, 40);
  mg.addColorStop(0, "rgba(255, 248, 220, 0.5)");
  mg.addColorStop(1, "rgba(255, 248, 220, 0)");
  ctx.fillStyle = mg;
  ctx.fillRect(x, y, w, h);
  fillEllipse(ctx, mx, my, 17, 17, "#fff5d2");
  fillEllipse(ctx, mx + 6, my - 4, 13, 13, weather === "autumn" ? "#8e4557" : weather === "clear-night" ? "#11234a" : "#1d3364");

  // Distant snowy hills + pines.
  ctx.fillStyle = weather === "autumn" ? "#5a3448" : "#7f9cc9";
  ctx.beginPath();
  ctx.moveTo(x, y + h - 42);
  ctx.quadraticCurveTo(x + 38, y + h - 66, x + 82, y + h - 48);
  ctx.quadraticCurveTo(x + 114, y + h - 62, x + w, y + h - 44);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = weather === "autumn" ? "#3c2438" : "#2d446d";
  // Pine silhouettes.
  for (const [px, ph] of [
    [x + 22, 42],
    [x + 38, 30],
    [x + 118, 38],
  ] as const) {
    const base = y + h - 34;
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.moveTo(px, base - ph + k * ph * 0.26);
      ctx.lineTo(px - 10 + k * 2, base - ph * 0.36 + k * ph * 0.28);
      ctx.lineTo(px + 10 - k * 2, base - ph * 0.36 + k * ph * 0.28);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = weather === "autumn" ? "#3c2438" : "#2d446d";
  }
  // Snow bank.
  ctx.fillStyle = "#e9f3ff";
  ctx.beginPath();
  ctx.moveTo(x, y + h - 22);
  ctx.quadraticCurveTo(x + 46, y + h - 38, x + 96, y + h - 24);
  ctx.quadraticCurveTo(x + 124, y + h - 34, x + w, y + h - 22);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();

  // Weather seen through the glass.
  const rect = { x, y, w, h };
  if (weather === "snowy") {
    drawSnowfall(ctx, t, rect, 26, { wind: 7, minSize: 1 });
    // Snow settled on the bottom of the pane.
    shapeRR(ctx, x + 8, y + h - 7, 42, 7, 3.5, "#f6fbff", "transparent", 0);
    shapeRR(ctx, x + 92, y + h - 8, 38, 8, 4, "#f6fbff", "transparent", 0);
  } else if (weather === "windy" || weather === "autumn") {
    // A few blowing leaves past the window.
    for (let i = 0; i < 4; i++) {
      const u = ((t * 0.35 + i * 0.27) % 1 + 1) % 1;
      const fx = x + u * (w + 20) - 10;
      const fy = y + 40 + hash(i * 3.7) * (h - 80) + Math.sin(t * 2 + i) * 8;
      fillEllipse(ctx, fx, fy, 5, 3, ["#e0632a", "#f2b33d", "#c9412c"][i % 3]);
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
  line(ctx, x - 20, y - 16, x + w + 20, y - 16, "#26333b", 6);
  line(ctx, x - 20, y - 17, x + w + 20, y - 17, "#c9965f", 3);
  fillEllipse(ctx, x - 22, y - 16, 5, 5, "#c9965f");
  fillEllipse(ctx, x + w + 22, y - 16, 5, 5, "#c9965f");
  for (const side of [-1, 1] as const) {
    const cx = side === -1 ? x - 10 : x + w + 10;
    ctx.beginPath();
    ctx.moveTo(cx - side * 10, y - 14);
    ctx.lineTo(cx + side * 18, y - 14);
    ctx.quadraticCurveTo(cx + side * 10, y + h * 0.5, cx + side * 6, y + h + 16);
    ctx.lineTo(cx - side * 22, y + h + 16);
    ctx.quadraticCurveTo(cx - side * 2, y + h * 0.45, cx - side * 10, y - 14);
    ctx.closePath();
    ctx.fillStyle = side === -1 ? "#c96b4b" : "#c96b4b";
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
    for (let gy = y - 8; gy < y + h + 20; gy += 14) ctx.fillRect(cx - 30, gy, 64, 5);
    for (let gx = cx - 30; gx < cx + 34; gx += 14) ctx.fillRect(gx, y - 16, 5, h + 36);
    ctx.restore();
    // Tie-back.
    shapeRR(ctx, cx - side * 14 - 9, y + h * 0.56, 18, 9, 4, "#f2c14e", "#26333b", 3);
  }

  // Sill + little potted herb.
  shapeRR(ctx, x - 14, y + h + 8, w + 28, 12, 4, "#d7a06b", "#26333b", 4);
  shapeRR(ctx, x + 18, y + h - 12, 26, 22, 5, "#c96b4b", "#26333b", 4);
  for (let i = 0; i < 5; i++) {
    const lx = x + 23 + i * 4;
    const sway = Math.sin(t * 1.9 + i * 0.8) * 2.5;
    line(ctx, lx, y + h - 12, lx + sway, y + h - 30 - (i % 2) * 6, "#3f7a58", 4);
    fillEllipse(ctx, lx + sway, y + h - 32 - (i % 2) * 6, 4, 3, "#5da57a");
  }
}

function drawShelves(ctx: Ctx, t: number) {
  const x = 162;
  const w = 162;
  for (const sy of [232, 288]) {
    shapeRR(ctx, x, sy, w, 9, 3, "#a86c45", "#26333b", 4);
    line(ctx, x + 4, sy + 2, x + w - 4, sy + 2, "#d19a6b", 2);
    for (const bx of [x + 22, x + w - 30]) {
      line(ctx, bx, sy + 9, bx, sy + 20, "#26333b", 4);
      line(ctx, bx + 8, sy + 9, bx, sy + 20, "#26333b", 4);
    }
  }
  // Top shelf: plates, jars, mug, plant.
  for (let i = 0; i < 3; i++) {
    shapeEllipse(ctx, x + 24, 224 - i * 7, 18, 6, i % 2 ? "#f5eee2" : "#e9c7b7", "#26333b", 3);
  }
  // Jars.
  for (const [jx, fill, hgt] of [
    [x + 56, "#e9a64b", 34],
    [x + 82, "#c9533f", 28],
    [x + 106, "#8a6a4a", 32],
  ] as const) {
    shapeRR(ctx, jx, 232 - hgt, 22, hgt, 5, fill, "#26333b", 3.5);
    shapeRR(ctx, jx + 3, 232 - hgt - 7, 16, 8, 3, "#d8c7a8", "#26333b", 3);
    ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
    ctx.fillRect(jx + 4, 232 - hgt + 5, 4, hgt - 12);
  }
  // Mug + hanging little plant.
  shapeRR(ctx, x + 134, 214, 18, 18, 4, "#3d8b8f", "#26333b", 3);
  ctx.strokeStyle = "#26333b";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(x + 154, 223, 5, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  const sway = Math.sin(t * 1.5) * 2;
  line(ctx, x + 144, 232, x + 146 + sway, 250, "#3f7a58", 3);
  fillEllipse(ctx, x + 142 + sway, 251, 7, 5, "#4a9a70");
  fillEllipse(ctx, x + 151 + sway, 255, 6, 4.5, "#5da57a");

  // Lower shelf: bowls, canister, teapot, cookbook.
  for (let i = 0; i < 2; i++) {
    shapeEllipse(ctx, x + 22, 279 - i * 7, 17, 7, i ? "#e9c7b7" : "#f4ede0", "#26333b", 3);
  }
  shapeRR(ctx, x + 48, 252, 24, 36, 5, "#e8dcc6", "#26333b", 3.5);
  shapeRR(ctx, x + 51, 246, 18, 8, 3, "#c9965f", "#26333b", 3);
  ctx.save();
  ctx.fillStyle = "#8a6a4a";
  ctx.font = "bold 9px monospace";
  ctx.textAlign = "center";
  ctx.fillText("FLOUR", x + 60, 274);
  ctx.restore();
  // Teapot.
  shapeEllipse(ctx, x + 98, 274, 17, 14, "#3d8b8f", "#26333b", 4);
  shapeRR(ctx, x + 90, 253, 16, 8, 3, "#317176", "#26333b", 3);
  fillEllipse(ctx, x + 98, 249, 4, 4, "#f2c14e");
  ctx.beginPath();
  ctx.moveTo(x + 113, 272);
  ctx.lineTo(x + 124, 264);
  ctx.lineTo(x + 118, 278);
  ctx.closePath();
  ctx.fillStyle = "#3d8b8f";
  ctx.fill();
  ctx.strokeStyle = "#26333b";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 82, 274, 8, Math.PI * 0.5, Math.PI * 1.5);
  ctx.strokeStyle = "#26333b";
  ctx.lineWidth = 4;
  ctx.stroke();
  // Cookbook.
  shapeRR(ctx, x + 132, 250, 24, 38, 3, "#c9533f", "#26333b", 3.5);
  ctx.fillStyle = "#f7e9d0";
  ctx.fillRect(x + 137, 258, 14, 4);
  ctx.fillRect(x + 137, 266, 10, 3);
  fillEllipse(ctx, x + 144, 280, 5, 5, "#f2c14e");
}

function drawHood(ctx: Ctx, t: number) {
  // Chimney + hood over the range.
  shapeRR(ctx, 64, 104, 44, 196, 3, "#c8c2b8", "#26333b", 5);
  line(ctx, 68, 110, 68, 296, "#e6e1d8", 3);
  shapeRR(ctx, 58, 100, 56, 12, 4, "#b4aea5", "#26333b", 4);
  ctx.beginPath();
  ctx.moveTo(40, 300);
  ctx.lineTo(132, 300);
  ctx.lineTo(152, 360);
  ctx.lineTo(20, 360);
  ctx.closePath();
  ctx.fillStyle = "#d8d2c6";
  ctx.fill();
  ctx.strokeStyle = "#26333b";
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";
  ctx.stroke();
  line(ctx, 52, 306, 28, 354, "#f0ece4", 3);
  // Vent slots + under-light.
  for (let i = 0; i < 5; i++) {
    shapeRR(ctx, 58 + i * 13, 314, 8, 22, 3, "#89847c", "#26333b", 2.5);
  }
  shapeRR(ctx, 34, 356, 104, 7, 3, "#fff2c4", "#26333b", 3);
  const lamp = ctx.createRadialGradient(86, 362, 2, 86, 362, 86);
  lamp.addColorStop(0, "rgba(255, 226, 150, 0.38)");
  lamp.addColorStop(1, "rgba(255, 226, 150, 0)");
  ctx.fillStyle = lamp;
  ctx.fillRect(0, 330, 180, 140);
  void t;
}

function drawPendants(ctx: Ctx, t: number) {
  for (const [px, drop, col] of [
    [236, 96, "#e6a65a"],
    [432, 70, "#3d8b8f"],
  ] as const) {
    line(ctx, px, 0, px, drop, "#26333b", 4);
    ctx.beginPath();
    ctx.moveTo(px - 30, drop + 32);
    ctx.lineTo(px - 12, drop);
    ctx.lineTo(px + 12, drop);
    ctx.lineTo(px + 30, drop + 32);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
    ctx.strokeStyle = "#26333b";
    ctx.lineWidth = 4;
    ctx.lineJoin = "round";
    ctx.stroke();
    line(ctx, px - 16, drop + 6, px - 4, drop + 6, "rgba(255, 255, 255, 0.35)", 3);
    shapeRR(ctx, px - 8, drop + 28, 16, 11, 5, "#fff3c4", "#26333b", 3);
    const pulse = 0.85 + 0.15 * Math.sin(t * 2 + px);
    const glow = ctx.createRadialGradient(px, drop + 38, 2, px, drop + 38, 96);
    glow.addColorStop(0, `rgba(255, 226, 150, ${0.3 * pulse})`);
    glow.addColorStop(1, "rgba(255, 226, 150, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(px - 98, drop - 50, 196, 196);
  }
}

function drawFloor(ctx: Ctx) {
  // Warm checkerboard tiles in perspective.
  ctx.fillStyle = "#3b2a27";
  ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
  const vpX = 270;
  const vpY = 500;
  const rows = [0, 14, 34, 60, 96, 144, 206, 288, 386];
  const cols = 18;
  const bottomW = (H - vpY) / (FLOOR_Y - vpY);
  for (let r = 0; r < rows.length - 1; r++) {
    const y0 = FLOOR_Y + rows[r];
    const y1 = FLOOR_Y + rows[r + 1];
    const f0 = (y0 - vpY) / (H - vpY);
    const f1 = (y1 - vpY) / (H - vpY);
    for (let c = -1; c < cols; c++) {
      const bx0 = c * 62 - 20;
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
      ctx.fillStyle = light ? "rgba(255, 232, 200, 0.12)" : "rgba(0, 0, 0, 0.08)";
      ctx.fillRect((x00 + x10) / 2, y0 + 1, 2, y1 - y0 - 2);
    }
  }
  void bottomW;
  // Warm sheen near the counter.
  const sheen = ctx.createLinearGradient(0, FLOOR_Y, 0, FLOOR_Y + 100);
  sheen.addColorStop(0, "rgba(255, 208, 140, 0.22)");
  sheen.addColorStop(1, "rgba(255, 208, 140, 0)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, FLOOR_Y, W, 100);
}

function drawCabinets(ctx: Ctx) {
  // Base cabinet carcasses running along the wall (stove overlays the left).
  // Left filler beside the range.
  shapeRR(ctx, 0, 486, 16, 176, 2, "#33666a", "#26333b", 4);
  // Center run.
  shapeRR(ctx, 152, 486, 192, 176, 2, "#3d7476", "#26333b", 5);
  // Sink run.
  shapeRR(ctx, 344, 486, 196, 176, 2, "#3d7476", "#26333b", 5);

  // Toe kicks.
  shapeRR(ctx, 152, 646, 192, 14, 2, "#1e3338", "#26333b", 3);
  shapeRR(ctx, 344, 646, 196, 14, 2, "#1e3338", "#26333b", 3);

  // Center drawer + doors.
  shapeRR(ctx, 164, 494, 168, 38, 4, "#4a8587", "#26333b", 4);
  line(ctx, 176, 502, 320, 502, "rgba(255, 255, 255, 0.25)", 2);
  fillEllipse(ctx, 248, 516, 13, 4.5, "#26333b");
  fillEllipse(ctx, 248, 515, 12, 3.5, "#f2c14e");
  for (const [dx, dw] of [
    [164, 82],
    [252, 82],
  ] as const) {
    shapeRR(ctx, dx, 542, dw, 98, 4, "#3a6f72", "#26333b", 4);
    shapeRR(ctx, dx + 8, 550, dw - 16, 82, 3, "transparent", "#2b575a", 3);
    fillEllipse(ctx, dx + (dx < 248 ? dw - 12 : 12), 588, 5, 5, "#26333b");
    fillEllipse(ctx, dx + (dx < 248 ? dw - 12 : 12), 588, 3.5, 3.5, "#f2c14e");
  }

  // Sink cabinet doors.
  for (const [dx, dw] of [
    [352, 84],
    [444, 88],
  ] as const) {
    shapeRR(ctx, dx, 498, dw, 140, 4, "#3a6f72", "#26333b", 4);
    shapeRR(ctx, dx + 9, 508, dw - 18, 120, 3, "transparent", "#2b575a", 3);
    fillEllipse(ctx, dx + (dx < 444 ? dw - 12 : 12), 566, 5, 5, "#26333b");
    fillEllipse(ctx, dx + (dx < 444 ? dw - 12 : 12), 566, 3.5, 3.5, "#f2c14e");
  }
  // Little apron detail under the sink.
  shapeRR(ctx, 348, 486, 184, 10, 3, "#cfe0da", "#26333b", 3);

  // Under-sink plumbing peeking along the top of the cabinet? (subtle)
  line(ctx, 348, 490, 532, 490, "rgba(20, 40, 45, 0.35)", 2);
}

function drawStove(ctx: Ctx, t: number) {
  // Range body.
  shapeRR(ctx, 14, 456, 138, 202, 6, "#31494f", "#253136", 5);
  shapeRR(ctx, 20, 620, 126, 32, 4, "#3a555b", "#253136", 4);
  fillEllipse(ctx, 83, 636, 14, 4, "#253136");
  fillEllipse(ctx, 83, 635, 13, 3.2, "#f2c14e");

  // Cooktop.
  shapeRR(ctx, 13, 454, 140, 18, 5, "#1d2b30", "#253136", 4);
  for (const cx of [54, 112]) {
    shapeEllipse(ctx, cx, 463, 24, 6, "#131e22", "#43575d", 2.5);
    shapeEllipse(ctx, cx, 463, 14, 3.5, "#2b3a3f", "#5a7077", 1.5);
  }

  // Kettle on the left burner.
  const steam = Math.sin(t * 1.7) * 3;
  for (let i = 0; i < 3; i++) {
    const sy = 420 - i * 14;
    ctx.save();
    ctx.globalAlpha = 0.25 - i * 0.05;
    ctx.strokeStyle = "#fff7ea";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(52 + steam * (i + 1) * 0.5, sy);
    ctx.quadraticCurveTo(46 - steam * (i + 1), sy - 8, 54 + steam * (i + 1) * 0.8, sy - 16);
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(50, 430, 13, Math.PI, Math.PI * 2);
  ctx.strokeStyle = "#253136";
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = "#d9534a";
  ctx.lineWidth = 3;
  ctx.stroke();
  shapeRR(ctx, 36, 432, 34, 24, 8, "#e05a4e", "#253136", 4);
  ctx.beginPath();
  ctx.moveTo(68, 438);
  ctx.lineTo(82, 430);
  ctx.lineTo(74, 446);
  ctx.closePath();
  ctx.fillStyle = "#e05a4e";
  ctx.fill();
  ctx.strokeStyle = "#253136";
  ctx.lineWidth = 3.5;
  ctx.lineJoin = "round";
  ctx.stroke();
  shapeRR(ctx, 45, 427, 16, 7, 3, "#c9463e", "#253136", 3);
  fillEllipse(ctx, 53, 424, 4, 3, "#f2c14e");

  // Red pot on the right burner.
  shapeRR(ctx, 92, 430, 42, 24, 6, "#c9533f", "#253136", 4);
  shapeRR(ctx, 88, 428, 50, 7, 3, "#e07a5f", "#253136", 3);
  fillEllipse(ctx, 113, 425, 5, 4, "#253136");
  fillEllipse(ctx, 113, 424, 3, 2.5, "#f2c14e");
  line(ctx, 84, 442, 94, 442, "#253136", 5);
  line(ctx, 132, 442, 142, 442, "#253136", 5);

  // Knobs + oven door.
  for (let i = 0; i < 4; i++) shapeEllipse(ctx, 36 + i * 28, 480, 6, 6, "#e2d6c2", "#253136", 3);
  shapeRR(ctx, 24, 492, 118, 122, 6, "#3b575d", "#253136", 4);
  shapeRR(ctx, 42, 512, 82, 62, 5, "#16252a", "#253136", 4);
  ctx.save();
  ctx.beginPath();
  ctx.rect(44, 514, 78, 58);
  ctx.clip();
  const glow = ctx.createLinearGradient(0, 514, 0, 572);
  glow.addColorStop(0, "rgba(255, 180, 100, 0.35)");
  glow.addColorStop(1, "rgba(255, 140, 80, 0.12)");
  ctx.fillStyle = glow;
  ctx.fillRect(44, 514, 78, 58);
  fillEllipse(ctx, 84, 550, 26, 11, "#6b3b2c");
  fillEllipse(ctx, 84, 546, 22, 8, "#e0a45e");
  line(ctx, 64, 544, 104, 544, "#b5763e", 2);
  ctx.restore();
  shapeRR(ctx, 36, 500, 94, 9, 4, "#253136", "#253136", 2);
  line(ctx, 40, 503, 126, 503, "#e2d6c2", 3);
  // Oven light.
  fillEllipse(ctx, 132, 502, 2.5, 2.5, "#ffd166");
}

function drawCounterAndSink(ctx: Ctx, t: number) {
  // Butcher-block countertop from the stove edge around to the right wall.
  shapeRR(ctx, 150, 466, 390, 20, 5, "#b97b4c", "#26333b", 5);
  line(ctx, 156, 470, 534, 470, "#dfa673", 3);
  // Wood grain dabs.
  ctx.save();
  ctx.globalAlpha = 0.2;
  for (let i = 0; i < 12; i++) {
    line(ctx, 168 + i * 30, 475 + (i % 2) * 3, 184 + i * 30, 475 + (i % 2) * 3, "#5e3a24", 2);
  }
  ctx.restore();

  // Farmhouse sink.
  shapeRR(ctx, 366, 466, 112, 25, 6, "#c7d2d6", "#26333b", 5);
  shapeRR(ctx, 373, 469, 98, 17, 4, "#8fa3ac", "#26333b", 3);
  line(ctx, 380, 474, 464, 474, "#dfeaee", 2.5);
  fillEllipse(ctx, 421, 487, 5, 3, "#26333b");
  // Faucet.
  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = "#26333b";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(446, 466);
  ctx.lineTo(446, 428);
  ctx.quadraticCurveTo(446, 410, 426, 410);
  ctx.lineTo(416, 410);
  ctx.quadraticCurveTo(406, 410, 406, 424);
  ctx.lineTo(406, 436);
  ctx.stroke();
  ctx.strokeStyle = "#d9c08a";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(446, 466);
  ctx.lineTo(446, 428);
  ctx.quadraticCurveTo(446, 410, 426, 410);
  ctx.lineTo(416, 410);
  ctx.quadraticCurveTo(406, 410, 406, 424);
  ctx.lineTo(406, 436);
  ctx.stroke();
  ctx.restore();
  // Little drip.
  const drip = (t * 0.9) % 1;
  ctx.save();
  ctx.globalAlpha = 0.7 * (1 - drip);
  fillEllipse(ctx, 406, 440 + drip * 20, 2.5, 3.5, "#bfe7f2");
  ctx.restore();
  // Soap bottle.
  shapeRR(ctx, 486, 438, 16, 28, 5, "#8fbfae", "#26333b", 3.5);
  shapeRR(ctx, 491, 430, 6, 10, 2, "#d9c08a", "#26333b", 2.5);

  // Cutting board + bread + tomatoes.
  shapeRR(ctx, 184, 454, 88, 14, 4, "#9a623d", "#26333b", 4);
  shapeEllipse(ctx, 214, 446, 24, 14, "#e0a45e", "#26333b", 4, -0.08);
  line(ctx, 200, 442, 208, 450, "#b5763e", 2.5);
  line(ctx, 214, 438, 222, 448, "#b5763e", 2.5);
  line(ctx, 228, 438, 236, 448, "#b5763e", 2.5);
  for (const [tx, ty] of [
    [252, 454],
    [264, 457],
  ] as const) {
    shapeEllipse(ctx, tx, ty, 7, 6, "#d9534a", "#26333b", 3);
    fillEllipse(ctx, tx - 2, ty - 2, 2, 1.5, "#ff9a8a");
  }
  // Fruit bowl.
  ctx.beginPath();
  ctx.moveTo(286, 452);
  ctx.quadraticCurveTo(288, 470, 320, 470);
  ctx.quadraticCurveTo(352, 470, 354, 452);
  ctx.closePath();
  ctx.fillStyle = "#e6c79c";
  ctx.fill();
  ctx.strokeStyle = "#26333b";
  ctx.lineWidth = 4;
  ctx.lineJoin = "round";
  ctx.stroke();
  shapeEllipse(ctx, 304, 446, 11, 10, "#f08a3c", "#26333b", 3.5);
  shapeEllipse(ctx, 326, 445, 11, 10, "#d9534a", "#26333b", 3.5);
  shapeEllipse(ctx, 338, 449, 10, 9, "#f2b33d", "#26333b", 3.5);
  shapeEllipse(ctx, 316, 438, 10, 9, "#8fbf6a", "#26333b", 3.5);
  line(ctx, 304, 437, 307, 432, "#5b3a24", 2.5);
  line(ctx, 326, 435, 329, 431, "#5b3a24", 2.5);
  const shine = 0.5 + 0.5 * Math.sin(t * 2.1);
  ctx.save();
  ctx.globalAlpha = 0.25 + shine * 0.2;
  fillEllipse(ctx, 312, 444, 3, 2, "#ffffff");
  ctx.restore();

  // Utensil crock + wooden spoons.
  shapeRR(ctx, 160, 436, 20, 30, 5, "#e9dcc7", "#26333b", 3.5);
  line(ctx, 168, 436, 164, 414, "#26333b", 5);
  line(ctx, 168, 436, 164, 414, "#b97b4c", 2.5);
  shapeEllipse(ctx, 163, 411, 6, 8, "#b97b4c", "#26333b", 3);
  line(ctx, 173, 436, 177, 416, "#26333b", 5);
  line(ctx, 173, 436, 177, 416, "#b97b4c", 2.5);
  shapeRR(ctx, 173, 408, 9, 10, 2, "#d9c08a", "#26333b", 2.5);

  // Tea towel hanging over oven handle.
  ctx.beginPath();
  ctx.moveTo(96, 503);
  ctx.lineTo(118, 503);
  ctx.lineTo(120, 542);
  ctx.lineTo(106, 536);
  ctx.lineTo(94, 544);
  ctx.closePath();
  ctx.fillStyle = "#f4ede0";
  ctx.fill();
  ctx.strokeStyle = "#26333b";
  ctx.lineWidth = 3.5;
  ctx.lineJoin = "round";
  ctx.stroke();
  line(ctx, 98, 520, 117, 520, "#c9533f", 3);
  line(ctx, 98, 529, 118, 529, "#c9533f", 3);
}

function drawRug(ctx: Ctx) {
  const cx = 270;
  const cy = 772;
  const bands: Array<[number, number, string]> = [
    [166, 48, "#2b2024"],
    [160, 45, "#8f3f45"],
    [136, 38, "#e2b56d"],
    [112, 32, "#a64b45"],
    [86, 25, "#f0dcb8"],
    [58, 17, "#3d7476"],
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
    [148, 42],
    [124, 35],
    [99, 28],
    [72, 21],
  ] as const) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawAmbient(ctx: Ctx, t: number, energy: number) {
  // Warm lamp wash + cool window light.
  const warm = ctx.createRadialGradient(270, 420, 30, 270, 500, 520);
  warm.addColorStop(0, `rgba(255, 184, 100, ${0.14 + energy * 0.03})`);
  warm.addColorStop(1, "rgba(255, 184, 100, 0)");
  ctx.fillStyle = warm;
  ctx.fillRect(0, 0, W, H);

  const cool = ctx.createRadialGradient(422, 270, 20, 422, 330, 230);
  cool.addColorStop(0, "rgba(140, 190, 255, 0.14)");
  cool.addColorStop(1, "rgba(140, 190, 255, 0)");
  ctx.fillStyle = cool;
  ctx.fillRect(200, 80, 440, 500);

  // Floating flour / dust motes in the lamp light.
  for (let i = 0; i < 8; i++) {
    const x = 110 + hash(i * 4.3) * 320 + Math.sin(t * 0.5 + i) * 12;
    const y = 230 + hash(i * 7.1 + 3) * 320 + Math.cos(t * 0.4 + i * 1.6) * 9;
    ctx.save();
    ctx.globalAlpha = 0.16 + hash(i * 2.7) * 0.14;
    fillEllipse(ctx, x, y, 2, 2, "#fff6dc");
    ctx.restore();
  }
  void fillRR;
}
