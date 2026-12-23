import { fillEllipse, hash, line, shapeRR, type Ctx } from "./draw";
import { drawLeafLitter, drawLeaves, drawSnowfall, drawWindStreaks, type WeatherPreset } from "./weather";

/**
 * Landscape (960x540) variant of the cool-toned home office. Same motifs as the
 * portrait room (night window, LED strip, poster + shelf, desk with code
 * monitor, rug, plant) re-composed for a 16:9 frame: window far left, poster and
 * shelf across the right wall, desk centred behind the cast, plant far right.
 */
const W = 960;
const H = 540;
export const HOUSE_OFFICE_LANDSCAPE_FLOOR_Y = 392;
const FLOOR_Y = HOUSE_OFFICE_LANDSCAPE_FLOOR_Y;

export function drawHouseSetLandscape(ctx: Ctx, t: number, energy = 0, weather?: WeatherPreset) {
  drawWall(ctx, t, energy);
  drawWindow(ctx, t, weather);
  drawWallDecor(ctx, t, energy);
  drawFloor(ctx, t);
  drawRug(ctx, t);
  drawDesk(ctx, t, energy);
  drawPlant(ctx, t);
  drawAmbient(ctx, energy);
}

function drawWall(ctx: Ctx, t: number, energy: number) {
  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  wall.addColorStop(0, "#151b2e");
  wall.addColorStop(0.5, "#202941");
  wall.addColorStop(1, "#2b3752");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, FLOOR_Y);

  // Faint vertical panelling.
  for (let x = 26; x < W; x += 92) {
    line(ctx, x, 0, x, FLOOR_Y, "rgba(255, 255, 255, 0.028)", 2);
  }

  // Skirting board.
  ctx.fillStyle = "#101527";
  ctx.fillRect(0, FLOOR_Y - 16, W, 16);
  line(ctx, 0, FLOOR_Y - 17, W, FLOOR_Y - 17, "rgba(120, 160, 255, 0.12)", 2);

  // LED strip near the ceiling.
  const led = ctx.createLinearGradient(0, 0, W, 0);
  led.addColorStop(0, "rgba(45, 226, 230, 0.55)");
  led.addColorStop(0.5, "rgba(120, 140, 255, 0.35)");
  led.addColorStop(1, "rgba(255, 61, 129, 0.5)");
  ctx.fillStyle = led;
  ctx.fillRect(0, 62, W, 3);
  const glow = ctx.createLinearGradient(0, 62, 0, 126);
  glow.addColorStop(0, `rgba(90, 200, 255, ${0.16 + energy * 0.05})`);
  glow.addColorStop(1, "rgba(90, 200, 255, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 62, W, 64);

  // Slow shimmer travelling along the strip.
  const sx = ((t * 60) % (W + 120)) - 60;
  const spark = ctx.createRadialGradient(sx, 63, 0, sx, 63, 70);
  spark.addColorStop(0, "rgba(200, 250, 255, 0.22)");
  spark.addColorStop(1, "rgba(200, 250, 255, 0)");
  ctx.fillStyle = spark;
  ctx.fillRect(sx - 70, 0, 140, 130);
}

function drawWindow(ctx: Ctx, t: number, weather?: WeatherPreset) {
  const x = 54;
  const y = 88;
  const w = 204;
  const h = 190;

  // Frame + sill.
  shapeRR(ctx, x - 8, y - 8, w + 16, h + 16, 8, "#0d1220", "#3c4a70", 4);
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, "#0a1030");
  sky.addColorStop(0.55, "#1d2452");
  sky.addColorStop(1, "#573a72");
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);

  // Stars.
  for (let i = 0; i < 30; i++) {
    const px = x + hash(i * 3.7 + 1) * w;
    const py = y + hash(i * 6.1 + 2) * h * 0.7;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.8 + hash(i) * 1.8) + i));
    ctx.globalAlpha = tw;
    ctx.fillStyle = i % 7 === 0 ? "#ffd7f0" : "#dff7ff";
    ctx.fillRect(Math.round(px), Math.round(py), 2, 2);
  }
  ctx.globalAlpha = 1;

  // Moon.
  const mx = x + w - 48;
  const my = y + 40;
  const moonGlow = ctx.createRadialGradient(mx, my, 4, mx, my, 42);
  moonGlow.addColorStop(0, "rgba(255, 246, 210, 0.5)");
  moonGlow.addColorStop(1, "rgba(255, 246, 210, 0)");
  ctx.fillStyle = moonGlow;
  ctx.fillRect(mx - 44, my - 44, 88, 88);
  fillEllipse(ctx, mx, my, 17, 17, "#fff4c9");
  fillEllipse(ctx, mx + 5, my - 3, 14, 14, "#1d2452");

  // Skyline.
  let bx = x;
  let i = 0;
  while (bx < x + w) {
    const bw = 12 + hash(i * 4.3 + 5) * 22;
    const bh = 20 + hash(i * 8.1 + 9) * 58;
    ctx.fillStyle = "#0a0d1c";
    ctx.fillRect(bx, y + h - bh, bw, bh);
    for (let wy = 0; wy < Math.floor(bh / 12); wy++) {
      for (let wx = 0; wx < Math.floor(bw / 9); wx++) {
        if (hash(i * 31 + wy * 5 + wx * 3) > 0.62) {
          ctx.fillStyle = hash(i * 7 + wy + wx) > 0.5 ? "rgba(255, 200, 110, 0.7)" : "rgba(80, 220, 255, 0.55)";
          ctx.fillRect(bx + 4 + wx * 9, y + h - bh + 6 + wy * 12, 3, 4);
        }
      }
    }
    bx += bw + 2;
    i++;
  }

  // Same weather as outside, seen through the glass.
  if (weather && weather !== "clear-night") {
    const rect = { x, y, w, h };
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    if (weather === "snowy") drawSnowfall(ctx, t, rect, 26, { wind: 10, minSize: 1 });
    else if (weather === "windy") drawWindStreaks(ctx, t, rect, 8, 0.22);
    else if (weather === "autumn") {
      drawLeaves(ctx, t, rect, 6, { wind: 22, swirl: 8, size: 0.75 });
      drawLeafLitter(ctx, t, { x, y: y + h - 14, w, h: 14 }, 8, 3);
    }
    ctx.restore();
  }

  // Mullions.
  ctx.fillStyle = "#0d1220";
  ctx.fillRect(x + w / 2 - 3, y, 6, h);
  ctx.fillRect(x, y + h / 2 - 3, w, 6);
  line(ctx, x, y, x + w, y, "rgba(150, 190, 255, 0.25)", 2);

  // Sill + tiny cactus.
  shapeRR(ctx, x - 14, y + h + 8, w + 28, 12, 4, "#2f3b5e", "#0d1220", 4);
  shapeRR(ctx, x + 26, y + h - 12, 24, 20, 5, "#a8553f", "#0d1220", 3);
  line(ctx, x + 38, y + h - 12, x + 38, y + h - 30, "#3f9b6d", 7);
  line(ctx, x + 38, y + h - 20, x + 29, y + h - 24, "#3f9b6d", 5);
  line(ctx, x + 38, y + h - 24, x + 46, y + h - 29, "#4fbd82", 5);

  // Cool light spill on the wall around the window.
  const spill = ctx.createRadialGradient(x + w / 2, y + h / 2, 40, x + w / 2, y + h / 2, 240);
  spill.addColorStop(0, "rgba(110, 160, 255, 0.1)");
  spill.addColorStop(1, "rgba(110, 160, 255, 0)");
  ctx.fillStyle = spill;
  ctx.fillRect(x - 160, y - 100, w + 320, h + 260);
}

function drawWallDecor(ctx: Ctx, t: number, energy: number) {
  // Small framed picture between the window and the poster.
  const fx = 296;
  const fy = 122;
  shapeRR(ctx, fx, fy, 78, 88, 4, "#101527", "#46557f", 4);
  ctx.fillStyle = "#26304b";
  ctx.fillRect(fx + 7, fy + 7, 64, 74);
  for (let i = 0; i < 3; i++) {
    const px = fx + 17 + i * 17;
    const py = fy + 26 + (i % 2) * 22;
    ctx.fillStyle = i === 1 ? "#ff3d81" : "#2de2e6";
    ctx.fillRect(px, py, 4, 4);
    ctx.fillRect(px + 6, py, 4, 4);
    ctx.fillRect(px + 2, py + 4, 6, 4);
    ctx.fillRect(px + 3, py + 8, 4, 3);
  }
  line(ctx, fx + 8, fy + 72, fx + 70, fy + 72, "#46557f", 2);

  // Poster.
  const px = 406;
  const py = 68;
  const pw = 124;
  const ph = 156;
  shapeRR(ctx, px, py, pw, ph, 5, "#0e1322", "#46557f", 5);
  ctx.fillStyle = "#131a2e";
  ctx.fillRect(px + 8, py + 8, pw - 16, ph - 16);
  ctx.fillStyle = "#2de2e6";
  ctx.fillRect(px + 20, py + 24, 38, 4);
  ctx.fillRect(px + 20, py + 34, 56, 4);
  ctx.fillStyle = "#ff3d81";
  ctx.fillRect(px + 20, py + 44, 26, 4);
  ctx.fillStyle = "#7cfc9e";
  ctx.fillRect(px + 20, py + 54, 46, 4);
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(px + 20, py + 64, 32, 4);
  // Pixel heart.
  const hx = px + 44;
  const hy = py + 82;
  ctx.fillStyle = "#ff3d81";
  const rows = [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."];
  rows.forEach((row, ry) => {
    [...row].forEach((ch, rx) => {
      if (ch === "#") ctx.fillRect(hx + rx * 4, hy + ry * 4, 4, 4);
    });
  });
  ctx.fillStyle = "rgba(220, 240, 255, 0.7)";
  ctx.font = "10px monospace";
  ctx.textAlign = "center";
  ctx.fillText("< geek />", px + pw / 2, py + ph - 18);
  ctx.textAlign = "left";

  // Long shelf on the right wall.
  const sy = 294;
  const sx = 590;
  const sw = 334;
  shapeRR(ctx, sx, sy, sw, 8, 3, "#3a486d", "#0d1220", 4);
  for (const bx of [sx + 14, sx + sw - 14]) {
    line(ctx, bx, sy + 8, bx - 4, sy + 26, "#0d1220", 4);
    line(ctx, bx, sy + 8, bx - 4, sy + 26, "#3a486d", 2);
  }

  // Books.
  const books = [
    { w: 13, h: 44, c: "#ff3d81" },
    { w: 10, h: 52, c: "#2de2e6" },
    { w: 15, h: 38, c: "#ffd166" },
    { w: 11, h: 46, c: "#7cfc9e" },
    { w: 14, h: 34, c: "#8f7bff" },
    { w: 11, h: 48, c: "#ff7a59" },
    { w: 13, h: 40, c: "#2de2e6" },
    { w: 10, h: 36, c: "#ffd166" },
  ];
  let bx = sx + 14;
  books.forEach((b, i) => {
    ctx.fillStyle = "#0d1220";
    ctx.fillRect(bx - 2, sy - b.h - 2, b.w + 4, b.h + 4);
    ctx.fillStyle = b.c;
    ctx.fillRect(bx, sy - b.h, b.w, b.h);
    ctx.fillStyle = "rgba(10, 12, 24, 0.4)";
    ctx.fillRect(bx, sy - b.h, 3, b.h);
    line(ctx, bx + 2, sy - b.h + 8, bx + b.w - 2, sy - b.h + 8, "rgba(20, 20, 40, 0.55)", 2);
    bx += b.w + 3 + (i === 4 ? 4 : 0);
  });

  // Little robot figure.
  const rx = sx + 150;
  const ry = sy - 40;
  ctx.fillStyle = "#0d1220";
  ctx.fillRect(rx - 2, ry - 2, 32, 38);
  ctx.fillStyle = "#c9d6f2";
  ctx.fillRect(rx, ry, 28, 19);
  ctx.fillStyle = "#2de2e6";
  ctx.fillRect(rx + 5, ry + 5, 6, 5);
  ctx.fillRect(rx + 17, ry + 5, 6, 5);
  ctx.fillStyle = "#ff3d81";
  ctx.fillRect(rx + 11, ry + 13, 6, 2);
  ctx.fillStyle = "#8796bd";
  ctx.fillRect(rx + 4, ry + 19, 20, 13);
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(rx + 11, ry + 23, 6, 4);
  line(ctx, rx + 14, ry - 2, rx + 14, ry - 8, "#8796bd", 2);
  fillEllipse(ctx, rx + 14, ry - 9, 2.5, 2.5, "#ff3d81");

  // A tiny trophy + glowing orb.
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(sx + 208, sy - 24, 18, 4);
  ctx.fillRect(sx + 212, sy - 20, 10, 12);
  ctx.fillRect(sx + 214, sy - 8, 6, 6);
  ctx.fillRect(sx + 210, sy - 2, 14, 4);
  const orbGlow = 0.5 + 0.5 * Math.sin(t * 2 + 1) + energy * 0.3;
  const og = ctx.createRadialGradient(sx + 264, sy - 16, 0, sx + 264, sy - 16, 20);
  og.addColorStop(0, `rgba(140, 240, 255, ${0.4 + orbGlow * 0.3})`);
  og.addColorStop(1, "rgba(140, 240, 255, 0)");
  ctx.fillStyle = og;
  ctx.fillRect(sx + 242, sy - 36, 44, 44);
  fillEllipse(ctx, sx + 264, sy - 16, 8, 8, "#bff7ff");

  // A second small frame + tiny potted trailing plant on the shelf end.
  shapeRR(ctx, sx + 290, sy - 58, 34, 44, 4, "#101527", "#46557f", 3.5);
  ctx.fillStyle = "#2de2e6";
  ctx.fillRect(sx + 298, sy - 44, 18, 4);
  ctx.fillStyle = "#ff3d81";
  ctx.fillRect(sx + 298, sy - 36, 10, 4);
  fillEllipse(ctx, sx + 294, sy - 8, 11, 8, "#c9a27a");
  fillEllipse(ctx, sx + 284, sy - 12, 8, 3.5, "#4fbd82");
  fillEllipse(ctx, sx + 298, sy - 16, 8, 3.5, "#3f9b6d");
  fillEllipse(ctx, sx + 306, sy - 12, 7, 3, "#4fbd82");
}

function drawFloor(ctx: Ctx, t: number) {
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, H);
  floor.addColorStop(0, "#191d30");
  floor.addColorStop(0.5, "#121522");
  floor.addColorStop(1, "#090b13");
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);

  // Plank rows with perspective spacing (compressed for the shallower floor).
  const rows = [0, 12, 30, 54, 84, 120, 160];
  for (let r = 0; r < rows.length; r++) {
    const y = FLOOR_Y + rows[r];
    line(ctx, 0, y, W, y, "rgba(130, 150, 210, 0.1)", 1);
    const seam = (r * 97 + 40) % 190;
    for (let x = seam; x < W; x += 190 + r * 14) {
      line(ctx, x, y, x - 8, y + (rows[r + 1] ?? 50) - rows[r], "rgba(130, 150, 210, 0.08)", 1);
    }
  }

  // Faint reflections from the LED strip.
  const refl = ctx.createLinearGradient(0, FLOOR_Y, 0, FLOOR_Y + 70);
  refl.addColorStop(0, "rgba(80, 200, 255, 0.05)");
  refl.addColorStop(1, "rgba(80, 200, 255, 0)");
  ctx.fillStyle = refl;
  ctx.fillRect(0, FLOOR_Y, W, 70);

  // Dust motes drifting in the light.
  for (let i = 0; i < 26; i++) {
    const x = hash(i * 3.3) * W + Math.sin(t * 0.4 + i) * 8;
    const y = 120 + hash(i * 7.9) * 380 + Math.sin(t * 0.3 + i * 2) * 10;
    ctx.globalAlpha = 0.1 + hash(i * 5.1) * 0.12;
    ctx.fillStyle = "#cfe6ff";
    ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
  }
  ctx.globalAlpha = 1;
}

function drawRug(ctx: Ctx, t: number) {
  const cx = 480;
  const cy = 492;
  fillEllipse(ctx, cx, cy, 336, 50, "#232e4c");
  fillEllipse(ctx, cx, cy, 320, 45, "#2c3a60");
  fillEllipse(ctx, cx, cy, 248, 34, "#33456f");
  fillEllipse(ctx, cx, cy, 238, 30, "#2c3a60");
  ctx.save();
  ctx.globalAlpha = 0.5;
  fillEllipse(ctx, cx, cy, 282, 39, "rgba(255, 61, 129, 0.16)");
  fillEllipse(ctx, cx, cy, 180, 23, "rgba(45, 226, 230, 0.14)");
  ctx.restore();
  // Fringe at both short ends.
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    const x = cx + Math.cos(a) * 338;
    const y = cy + Math.sin(a) * 50;
    line(ctx, x, y, x + Math.sign(Math.cos(a)) * 6, y + 4, "rgba(150, 170, 220, 0.22)", 1);
  }
  const a = 0.04 + 0.02 * Math.sin(t * 1.2);
  fillEllipse(ctx, cx - 70, cy - 4, 130, 16, `rgba(120, 240, 255, ${a})`);
}

function drawDesk(ctx: Ctx, t: number, energy: number) {
  const deskX = 374;
  const deskW = 212;
  const topY = 348;

  // Legs.
  shapeRR(ctx, deskX + 8, topY + 16, 14, 84, 3, "#26314c", "#0c101c", 4);
  shapeRR(ctx, deskX + deskW - 22, topY + 16, 14, 84, 3, "#26314c", "#0c101c", 4);

  // Drawer pedestal.
  const px = deskX + deskW - 92;
  shapeRR(ctx, px, topY + 16, 64, 84, 4, "#2d3a58", "#0c101c", 4);
  line(ctx, px + 4, topY + 44, px + 60, topY + 44, "#0c101c", 3);
  line(ctx, px + 4, topY + 70, px + 60, topY + 70, "#0c101c", 3);
  for (const dy of [24, 50, 74]) {
    shapeRR(ctx, px + 22, topY + dy, 20, 5, 2, "#5b6f9f", "transparent", 0);
  }
  // Sticky note on the top drawer.
  ctx.save();
  ctx.translate(px + 6, topY + 20);
  ctx.rotate(-0.07);
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(0, 0, 14, 14);
  ctx.fillStyle = "#c9a53c";
  ctx.fillRect(0, 0, 14, 3);
  ctx.fillStyle = "rgba(60, 45, 10, 0.5)";
  ctx.fillRect(3, 6, 8, 2);
  ctx.fillRect(3, 10, 6, 2);
  ctx.restore();

  // Desk top.
  shapeRR(ctx, deskX, topY, deskW, 16, 5, "#43537c", "#0c101c", 5);
  line(ctx, deskX + 4, topY + 4, deskX + deskW - 4, topY + 4, "#6679ab", 2);

  // Monitor.
  const mx = 426;
  const mw = 92;
  const mh = 92;
  const my = topY - 14 - mh;
  shapeRR(ctx, mx + mw / 2 - 8, my + mh, 16, 8, 3, "#1a2238", "#0c101c", 3);
  shapeRR(ctx, mx + mw / 2 - 26, my + mh + 8, 52, 6, 3, "#2d3a58", "#0c101c", 3);
  shapeRR(ctx, mx, my, mw, mh, 6, "#0c1020", "#4a5b8c", 5);

  // Screen.
  ctx.fillStyle = "#08121d";
  ctx.fillRect(mx + 6, my + 6, mw - 12, mh - 12);
  const screenGlow = ctx.createRadialGradient(mx + mw / 2, my + mh / 2, 10, mx + mw / 2, my + mh / 2, 90);
  screenGlow.addColorStop(0, `rgba(45, 226, 230, ${0.16 + energy * 0.06})`);
  screenGlow.addColorStop(1, "rgba(45, 226, 230, 0)");
  ctx.fillStyle = screenGlow;
  ctx.fillRect(mx - 30, my - 30, mw + 60, mh + 60);

  // Code lines scrolling upward.
  const colors = ["#2de2e6", "#7cfc9e", "#ffd166", "#ff3d81", "#8fb7ff"];
  const scroll = Math.floor(t * 4);
  for (let row = 0; row < 7; row++) {
    const seed = row + scroll;
    const indent = (hash(seed * 2.3) > 0.6 ? 1 : 0) * 8 + (hash(seed * 5.7) > 0.75 ? 8 : 0);
    const width = 14 + hash(seed * 9.1) * 40;
    ctx.fillStyle = colors[Math.floor(hash(seed * 3.3) * colors.length)];
    ctx.globalAlpha = 0.82;
    ctx.fillRect(mx + 12 + indent, my + 12 + row * 11, width, 4);
  }
  ctx.globalAlpha = 1;

  // Blinking cursor.
  if (Math.floor(t * 3) % 2 === 0) {
    ctx.fillStyle = "#bff7ff";
    ctx.fillRect(mx + 12, my + 12 + 7 * 11, 6, 5);
  }

  // Screen bezel gloss + power light.
  line(ctx, mx + 8, my + 8, mx + mw - 22, my + 8, "rgba(200, 240, 255, 0.18)", 2);
  fillEllipse(ctx, mx + mw - 12, my + mh - 9, 2.5, 2.5, "#7cfc9e");

  // Keyboard + mouse.
  shapeRR(ctx, mx + 4, topY - 12, 84, 10, 4, "#232c44", "#0c101c", 3);
  ctx.fillStyle = "rgba(140, 170, 220, 0.35)";
  for (let kx = 0; kx < 9; kx++) {
    for (let ky = 0; ky < 2; ky++) {
      ctx.fillRect(mx + 8 + kx * 9, topY - 9 + ky * 4, 5, 2);
    }
  }
  shapeRR(ctx, mx + 94, topY - 11, 10, 10, 4, "#2d3a58", "#0c101c", 3);

  // Mug with steam.
  shapeRR(ctx, deskX + 12, topY - 20, 16, 19, 5, "#ff3d81", "#0c101c", 4);
  ctx.fillStyle = "#ffd6e6";
  ctx.fillRect(deskX + 15, topY - 16, 10, 4);
  ctx.strokeStyle = "#ff3d81";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(deskX + 29, topY - 12, 5, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const wob = Math.sin(t * 2 + i * 1.7) * 3;
    ctx.globalAlpha = 0.26 - i * 0.06;
    line(ctx, deskX + 19 + wob, topY - 25 - i * 6, deskX + 21 + wob, topY - 34 - i * 6, "#dff7ff", 2);
  }
  ctx.globalAlpha = 1;

  // Cable detail under the desk.
  line(ctx, deskX + 24, topY + 56, deskX + 52, topY + 74, "rgba(12, 16, 28, 0.8)", 3);
  line(ctx, deskX + 52, topY + 74, deskX + 76, topY + 68, "rgba(12, 16, 28, 0.8)", 3);
}

function drawPlant(ctx: Ctx, t: number) {
  const px = 908;
  const py = 478;

  // Pot.
  ctx.beginPath();
  ctx.moveTo(px - 20, py - 48);
  ctx.lineTo(px + 20, py - 48);
  ctx.lineTo(px + 14, py);
  ctx.lineTo(px - 14, py);
  ctx.closePath();
  ctx.fillStyle = "#a8553f";
  ctx.fill();
  ctx.strokeStyle = "#0c101c";
  ctx.lineWidth = 4;
  ctx.lineJoin = "round";
  ctx.stroke();
  line(ctx, px - 19, py - 42, px + 19, py - 42, "#d1795f", 3);

  // Leaves.
  const sway = Math.sin(t * 1.3) * 0.06;
  const leaves = [
    { a: -1.9, l: 64, c: "#3f9b6d" },
    { a: -1.2, l: 76, c: "#4fbd82" },
    { a: -0.5, l: 60, c: "#3f9b6d" },
    { a: -2.4, l: 48, c: "#2f7a55" },
    { a: 0.15, l: 46, c: "#2f7a55" },
  ];
  for (const leaf of leaves) {
    const a = leaf.a + sway;
    ctx.save();
    ctx.translate(px, py - 48);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(leaf.l * 0.55, 0, leaf.l * 0.52, 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = leaf.c;
    ctx.fill();
    ctx.strokeStyle = "#0c101c";
    ctx.lineWidth = 3;
    ctx.stroke();
    line(ctx, 4, 0, leaf.l * 0.9, 0, "rgba(220, 255, 235, 0.25)", 2);
    ctx.restore();
  }
}

function drawAmbient(ctx: Ctx, energy: number) {
  // Warm floor lamp left, cool monitor right.
  const warm = ctx.createRadialGradient(110, 392, 20, 110, 392, 320);
  warm.addColorStop(0, `rgba(255, 180, 90, ${0.1 + energy * 0.02})`);
  warm.addColorStop(1, "rgba(255, 180, 90, 0)");
  ctx.fillStyle = warm;
  ctx.fillRect(0, 140, 460, 400);

  const cool = ctx.createRadialGradient(480, 330, 30, 480, 330, 420);
  cool.addColorStop(0, `rgba(90, 200, 255, ${0.08 + energy * 0.02})`);
  cool.addColorStop(1, "rgba(90, 200, 255, 0)");
  ctx.fillStyle = cool;
  ctx.fillRect(60, 60, W - 120, H - 60);
}
