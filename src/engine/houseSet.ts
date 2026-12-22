import { STAGE_H, STAGE_W } from "./constants";
import { fillEllipse, hash, line, shapeRR, type Ctx } from "./draw";
import { drawLeafLitter, drawLeaves, drawSnowfall, drawWindStreaks, type WeatherPreset } from "./weather";

const FLOOR_Y = 640;

/**
 * Cool-toned home office: night window, desk with a code monitor, shelf,
 * poster, rug and plant. Everything is drawn behind the family.
 * Pass `weather` to animate the same weather outside the window.
 */
export function drawHouseSet(ctx: Ctx, t: number, energy = 0, weather?: WeatherPreset) {
  const W = STAGE_W;
  const H = STAGE_H;

  drawWall(ctx, W, t, energy);
  drawWindow(ctx, t, weather);
  drawWallDecor(ctx, t, energy);
  drawFloor(ctx, W, H, t);
  drawRug(ctx, t);
  drawDesk(ctx, t, energy);
  drawPlant(ctx, t);
  drawAmbient(ctx, W, H, energy);
}

function drawWall(ctx: Ctx, W: number, t: number, energy: number) {
  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  wall.addColorStop(0, "#151b2e");
  wall.addColorStop(0.5, "#202941");
  wall.addColorStop(1, "#2b3752");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, FLOOR_Y);

  // Faint vertical panelling.
  for (let x = 24; x < W; x += 86) {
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
  ctx.fillRect(0, 104, W, 3);
  const glow = ctx.createLinearGradient(0, 104, 0, 190);
  glow.addColorStop(0, `rgba(90, 200, 255, ${0.16 + energy * 0.05})`);
  glow.addColorStop(1, "rgba(90, 200, 255, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 104, W, 86);

  // Slow shimmer travelling along the strip.
  const sx = ((t * 60) % (W + 120)) - 60;
  const spark = ctx.createRadialGradient(sx, 105, 0, sx, 105, 90);
  spark.addColorStop(0, "rgba(200, 250, 255, 0.22)");
  spark.addColorStop(1, "rgba(200, 250, 255, 0)");
  ctx.fillStyle = spark;
  ctx.fillRect(sx - 90, 0, 180, 200);
}

function drawWindow(ctx: Ctx, t: number, weather?: WeatherPreset) {
  const x = 30;
  const y = 126;
  const w = 172;
  const h = 236;

  // Frame + sill.
  shapeRR(ctx, x - 8, y - 8, w + 16, h + 16, 8, "#0d1220", "#3c4a70", 4);
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, "#0a1030");
  sky.addColorStop(0.55, "#1d2452");
  sky.addColorStop(1, "#573a72");
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);

  // Stars.
  for (let i = 0; i < 26; i++) {
    const px = x + hash(i * 3.7 + 1) * w;
    const py = y + hash(i * 6.1 + 2) * h * 0.72;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.8 + hash(i) * 1.8) + i));
    ctx.globalAlpha = tw;
    ctx.fillStyle = i % 7 === 0 ? "#ffd7f0" : "#dff7ff";
    ctx.fillRect(Math.round(px), Math.round(py), 2, 2);
  }
  ctx.globalAlpha = 1;

  // Moon.
  const mx = x + w - 42;
  const my = y + 44;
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
    const bh = 22 + hash(i * 8.1 + 9) * 62;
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
    if (weather === "snowy") drawSnowfall(ctx, t, rect, 22, { wind: 10, minSize: 1 });
    else if (weather === "windy") drawWindStreaks(ctx, t, rect, 7, 0.22);
    else if (weather === "autumn") {
      drawLeaves(ctx, t, rect, 5, { wind: 22, swirl: 8, size: 0.75 });
      drawLeafLitter(ctx, t, { x, y: y + h - 16, w, h: 16 }, 8, 3);
    }
    ctx.restore();
  }

  // Mullions.
  ctx.fillStyle = "#0d1220";
  ctx.fillRect(x + w / 2 - 3, y, 6, h);
  ctx.fillRect(x, y + h / 2 - 3, w, 6);
  line(ctx, x, y, x + w, y, "rgba(150, 190, 255, 0.25)", 2);

  // Sill.
  shapeRR(ctx, x - 14, y + h + 8, w + 28, 12, 4, "#2f3b5e", "#0d1220", 4);

  // Cool light spill on the wall around the window.
  const spill = ctx.createRadialGradient(x + w / 2, y + h / 2, 40, x + w / 2, y + h / 2, 210);
  spill.addColorStop(0, "rgba(110, 160, 255, 0.1)");
  spill.addColorStop(1, "rgba(110, 160, 255, 0)");
  ctx.fillStyle = spill;
  ctx.fillRect(x - 130, y - 90, w + 260, h + 220);
}

function drawWallDecor(ctx: Ctx, t: number, energy: number) {
  // Small framed picture between the window and the poster.
  const fx = 236;
  const fy = 186;
  shapeRR(ctx, fx, fy, 74, 86, 4, "#101527", "#46557f", 4);
  ctx.fillStyle = "#26304b";
  ctx.fillRect(fx + 7, fy + 7, 60, 72);
  // Pixel hearts in the frame.
  for (let i = 0; i < 3; i++) {
    const px = fx + 16 + i * 16;
    const py = fy + 26 + (i % 2) * 22;
    ctx.fillStyle = i === 1 ? "#ff3d81" : "#2de2e6";
    ctx.fillRect(px, py, 4, 4);
    ctx.fillRect(px + 6, py, 4, 4);
    ctx.fillRect(px + 2, py + 4, 6, 4);
    ctx.fillRect(px + 3, py + 8, 4, 3);
  }
  line(ctx, fx + 8, fy + 70, fx + 66, fy + 70, "#46557f", 2);

  // Poster on the right wall.
  const px = 334;
  const py = 148;
  const pw = 116;
  const ph = 148;
  shapeRR(ctx, px, py, pw, ph, 5, "#0e1322", "#46557f", 5);
  ctx.fillStyle = "#131a2e";
  ctx.fillRect(px + 8, py + 8, pw - 16, ph - 16);

  // Pixel terminal art.
  ctx.fillStyle = "#2de2e6";
  ctx.fillRect(px + 20, py + 24, 34, 4);
  ctx.fillRect(px + 20, py + 34, 52, 4);
  ctx.fillStyle = "#ff3d81";
  ctx.fillRect(px + 20, py + 44, 24, 4);
  ctx.fillStyle = "#7cfc9e";
  ctx.fillRect(px + 20, py + 54, 42, 4);
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(px + 20, py + 64, 30, 4);

  // Pixel heart.
  const hx = px + 40;
  const hy = py + 82;
  ctx.fillStyle = "#ff3d81";
  const rows = [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."];
  rows.forEach((row, ry) => {
    [...row].forEach((ch, rx) => {
      if (ch === "#") ctx.fillRect(hx + rx * 4, hy + ry * 4, 4, 4);
    });
  });

  // Bracket caption.
  ctx.fillStyle = "rgba(220, 240, 255, 0.7)";
  ctx.font = "10px monospace";
  ctx.textAlign = "center";
  ctx.fillText("< geek />", px + pw / 2, py + ph - 20);
  ctx.textAlign = "left";

  // Shelf.
  const sy = 372;
  shapeRR(ctx, 306, sy, 190, 8, 3, "#3a486d", "#0d1220", 4);
  for (const bx of [318, 486]) {
    line(ctx, bx, sy + 8, bx - 4, sy + 26, "#0d1220", 4);
    line(ctx, bx, sy + 8, bx - 4, sy + 26, "#3a486d", 2);
  }

  // Books.
  const books = [
    { w: 12, h: 40, c: "#ff3d81" },
    { w: 9, h: 46, c: "#2de2e6" },
    { w: 14, h: 34, c: "#ffd166" },
    { w: 10, h: 42, c: "#7cfc9e" },
    { w: 13, h: 30, c: "#8f7bff" },
  ];
  let bx = 316;
  books.forEach((b, i) => {
    ctx.fillStyle = "#0d1220";
    ctx.fillRect(bx - 2, sy - b.h - 2, b.w + 4, b.h + 4);
    ctx.fillStyle = b.c;
    ctx.fillRect(bx, sy - b.h, b.w, b.h);
    ctx.fillStyle = "rgba(10, 12, 24, 0.4)";
    ctx.fillRect(bx, sy - b.h, 3, b.h);
    line(ctx, bx + 2, sy - b.h + 8, bx + b.w - 2, sy - b.h + 8, "rgba(20, 20, 40, 0.55)", 2);
    bx += b.w + 3 + (i === 2 ? 4 : 0);
  });

  // Little robot figure.
  const rx = 420;
  const ry = sy - 38;
  ctx.fillStyle = "#0d1220";
  ctx.fillRect(rx - 2, ry - 2, 30, 36);
  ctx.fillStyle = "#c9d6f2";
  ctx.fillRect(rx, ry, 26, 18);
  ctx.fillStyle = "#2de2e6";
  ctx.fillRect(rx + 5, ry + 5, 5, 5);
  ctx.fillRect(rx + 16, ry + 5, 5, 5);
  ctx.fillStyle = "#ff3d81";
  ctx.fillRect(rx + 10, ry + 13, 6, 2);
  ctx.fillStyle = "#8796bd";
  ctx.fillRect(rx + 4, ry + 18, 18, 12);
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(rx + 10, ry + 22, 6, 4);
  line(ctx, rx + 13, ry - 2, rx + 13, ry - 8, "#8796bd", 2);
  fillEllipse(ctx, rx + 13, ry - 9, 2.5, 2.5, "#ff3d81");

  // A tiny trophy + glowing orb.
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(474, sy - 24, 18, 4);
  ctx.fillRect(478, sy - 20, 10, 12);
  ctx.fillRect(480, sy - 8, 6, 6);
  ctx.fillRect(476, sy - 2, 14, 4);
  const orbGlow = 0.5 + 0.5 * Math.sin(t * 2 + 1) + energy * 0.3;
  const og = ctx.createRadialGradient(502, sy - 14, 0, 502, sy - 14, 18);
  og.addColorStop(0, `rgba(140, 240, 255, ${0.4 + orbGlow * 0.3})`);
  og.addColorStop(1, "rgba(140, 240, 255, 0)");
  ctx.fillStyle = og;
  ctx.fillRect(484, sy - 32, 36, 36);
  fillEllipse(ctx, 502, sy - 14, 7, 7, "#bff7ff");
}

function drawFloor(ctx: Ctx, W: number, H: number, t: number) {
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, H);
  floor.addColorStop(0, "#191d30");
  floor.addColorStop(0.5, "#121522");
  floor.addColorStop(1, "#090b13");
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);

  // Plank rows with perspective spacing.
  const rows = [0, 18, 42, 72, 110, 158, 218, 292];
  for (let r = 0; r < rows.length; r++) {
    const y = FLOOR_Y + rows[r];
    line(ctx, 0, y, W, y, "rgba(130, 150, 210, 0.1)", 1);
    const seam = (r * 67 + 30) % 140;
    for (let x = seam; x < W; x += 140 + r * 12) {
      line(ctx, x, y, x - 6, y + (rows[r + 1] ?? 74) - rows[r], "rgba(130, 150, 210, 0.08)", 1);
    }
  }

  // Faint reflections from the LED strip.
  const refl = ctx.createLinearGradient(0, FLOOR_Y, 0, FLOOR_Y + 90);
  refl.addColorStop(0, "rgba(80, 200, 255, 0.05)");
  refl.addColorStop(1, "rgba(80, 200, 255, 0)");
  ctx.fillStyle = refl;
  ctx.fillRect(0, FLOOR_Y, W, 90);

  // Dust motes drifting in the light.
  for (let i = 0; i < 16; i++) {
    const x = hash(i * 3.3) * W + Math.sin(t * 0.4 + i) * 8;
    const y = 180 + hash(i * 7.9) * 480 + Math.sin(t * 0.3 + i * 2) * 10;
    ctx.globalAlpha = 0.1 + hash(i * 5.1) * 0.12;
    ctx.fillStyle = "#cfe6ff";
    ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
  }
  ctx.globalAlpha = 1;
}

function drawRug(ctx: Ctx, t: number) {
  fillEllipse(ctx, 272, 758, 236, 58, "#232e4c");
  fillEllipse(ctx, 272, 758, 222, 51, "#2c3a60");
  fillEllipse(ctx, 272, 758, 168, 37, "#33456f");
  fillEllipse(ctx, 272, 758, 160, 33, "#2c3a60");
  // Woven bands.
  ctx.save();
  ctx.globalAlpha = 0.5;
  fillEllipse(ctx, 272, 758, 196, 44, "rgba(255, 61, 129, 0.16)");
  fillEllipse(ctx, 272, 758, 120, 25, "rgba(45, 226, 230, 0.14)");
  ctx.restore();
  // Fringe.
  for (let i = 0; i < 14; i++) {
    const x = 272 + Math.cos((i / 14) * Math.PI * 2) * 238;
    const y = 758 + Math.sin((i / 14) * Math.PI * 2) * 58;
    line(ctx, x, y, x + 4, y + 6, "rgba(150, 170, 220, 0.22)", 1);
  }
  // Slow shimmer as if the screen light moves.
  const a = 0.04 + 0.02 * Math.sin(t * 1.2);
  fillEllipse(ctx, 220, 752, 90, 18, `rgba(120, 240, 255, ${a})`);
}

function drawDesk(ctx: Ctx, t: number, energy: number) {
  // The desk sits in the centre so the monitor peeks between the two adults.
  const deskX = 152;
  const deskW = 232;
  const topY = 560;

  // Legs.
  shapeRR(ctx, deskX + 10, topY + 18, 14, 122, 3, "#26314c", "#0c101c", 4);
  shapeRR(ctx, deskX + deskW - 24, topY + 18, 14, 122, 3, "#26314c", "#0c101c", 4);

  // Drawer pedestal visible in the gap below the desk.
  const px = 250;
  shapeRR(ctx, px, topY + 18, 70, 122, 4, "#2d3a58", "#0c101c", 4);
  line(ctx, px + 4, topY + 62, px + 66, topY + 62, "#0c101c", 3);
  line(ctx, px + 4, topY + 100, px + 66, topY + 100, "#0c101c", 3);
  for (const dy of [38, 80, 110]) {
    shapeRR(ctx, px + 23, topY + dy, 24, 5, 2, "#5b6f9f", "transparent", 0);
  }
  // Sticky note on the top drawer.
  ctx.save();
  ctx.translate(px + 8, topY + 26);
  ctx.rotate(-0.07);
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(0, 0, 15, 15);
  ctx.fillStyle = "#c9a53c";
  ctx.fillRect(0, 0, 15, 3);
  ctx.fillStyle = "rgba(60, 45, 10, 0.5)";
  ctx.fillRect(3, 6, 9, 2);
  ctx.fillRect(3, 10, 6, 2);
  ctx.restore();

  // Desk top.
  shapeRR(ctx, deskX, topY, deskW, 18, 5, "#43537c", "#0c101c", 5);
  line(ctx, deskX + 4, topY + 4, deskX + deskW - 4, topY + 4, "#6679ab", 2);

  // Monitor.
  const mx = 218;
  const my = 404;
  const mw = 100;
  const mh = 118;
  shapeRR(ctx, mx + mw / 2 - 8, my + mh + 2, 16, 28, 3, "#1a2238", "#0c101c", 4);
  shapeRR(ctx, mx + mw / 2 - 30, my + mh + 28, 60, 8, 3, "#2d3a58", "#0c101c", 4);
  shapeRR(ctx, mx, my, mw, mh, 6, "#0c1020", "#4a5b8c", 5);

  // Screen.
  ctx.fillStyle = "#08121d";
  ctx.fillRect(mx + 6, my + 6, mw - 12, mh - 12);
  const screenGlow = ctx.createRadialGradient(mx + mw / 2, my + mh / 2, 10, mx + mw / 2, my + mh / 2, 96);
  screenGlow.addColorStop(0, `rgba(45, 226, 230, ${0.16 + energy * 0.06})`);
  screenGlow.addColorStop(1, "rgba(45, 226, 230, 0)");
  ctx.fillStyle = screenGlow;
  ctx.fillRect(mx - 30, my - 30, mw + 60, mh + 70);

  // Code lines scrolling upward.
  const colors = ["#2de2e6", "#7cfc9e", "#ffd166", "#ff3d81", "#8fb7ff"];
  const scroll = Math.floor(t * 4);
  for (let row = 0; row < 8; row++) {
    const seed = row + scroll;
    const indent = (hash(seed * 2.3) > 0.6 ? 1 : 0) * 8 + (hash(seed * 5.7) > 0.75 ? 8 : 0);
    const width = 16 + hash(seed * 9.1) * 46;
    ctx.fillStyle = colors[Math.floor(hash(seed * 3.3) * colors.length)];
    ctx.globalAlpha = 0.82;
    ctx.fillRect(mx + 12 + indent, my + 16 + row * 11, width, 4);
  }
  ctx.globalAlpha = 1;

  // Blinking cursor.
  if (Math.floor(t * 3) % 2 === 0) {
    ctx.fillStyle = "#bff7ff";
    ctx.fillRect(mx + 12, my + 16 + 8 * 11, 6, 5);
  }

  // Screen bezel gloss + power light.
  line(ctx, mx + 8, my + 8, mx + mw - 22, my + 8, "rgba(200, 240, 255, 0.18)", 2);
  fillEllipse(ctx, mx + mw - 12, my + mh - 9, 2.5, 2.5, "#7cfc9e");

  // Keyboard + mouse.
  shapeRR(ctx, 220, 546, 94, 12, 4, "#232c44", "#0c101c", 3);
  ctx.fillStyle = "rgba(140, 170, 220, 0.35)";
  for (let kx = 0; kx < 10; kx++) {
    for (let ky = 0; ky < 2; ky++) {
      ctx.fillRect(224 + kx * 9, 549 + ky * 4, 5, 2);
    }
  }
  shapeRR(ctx, 318, 547, 11, 11, 4, "#2d3a58", "#0c101c", 3);

  // Mug with steam.
  shapeRR(ctx, 330, 532, 17, 21, 5, "#ff3d81", "#0c101c", 4);
  ctx.fillStyle = "#ffd6e6";
  ctx.fillRect(333, 536, 11, 4);
  ctx.strokeStyle = "#ff3d81";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(349, 542, 6, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const wob = Math.sin(t * 2 + i * 1.7) * 3;
    ctx.globalAlpha = 0.26 - i * 0.06;
    line(ctx, 337 + wob, 527 - i * 7, 339 + wob, 517 - i * 7, "#dff7ff", 2);
  }
  ctx.globalAlpha = 1;

  // Cable detail under the desk.
  line(ctx, deskX + 26, topY + 80, deskX + 60, topY + 104, "rgba(12, 16, 28, 0.8)", 3);
  line(ctx, deskX + 60, topY + 104, deskX + 92, topY + 96, "rgba(12, 16, 28, 0.8)", 3);
}

function drawPlant(ctx: Ctx, t: number) {
  const px = 508;
  const py = 700;

  // Pot.
  ctx.beginPath();
  ctx.moveTo(px - 18, py - 44);
  ctx.lineTo(px + 18, py - 44);
  ctx.lineTo(px + 13, py);
  ctx.lineTo(px - 13, py);
  ctx.closePath();
  ctx.fillStyle = "#a8553f";
  ctx.fill();
  ctx.strokeStyle = "#0c101c";
  ctx.lineWidth = 4;
  ctx.lineJoin = "round";
  ctx.stroke();
  line(ctx, px - 17, py - 38, px + 17, py - 38, "#d1795f", 3);

  // Leaves.
  const sway = Math.sin(t * 1.3) * 0.06;
  const leaves = [
    { a: -1.9, l: 58, c: "#3f9b6d" },
    { a: -1.2, l: 66, c: "#4fbd82" },
    { a: -0.5, l: 54, c: "#3f9b6d" },
    { a: -2.4, l: 44, c: "#2f7a55" },
    { a: 0.15, l: 42, c: "#2f7a55" },
  ];
  for (const leaf of leaves) {
    const a = leaf.a + sway;
    const ex = px + Math.cos(a) * leaf.l;
    const ey = py - 44 + Math.sin(a) * leaf.l;
    ctx.save();
    ctx.translate(px, py - 44);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(leaf.l * 0.55, 0, leaf.l * 0.52, 9, 0, 0, Math.PI * 2);
    ctx.fillStyle = leaf.c;
    ctx.fill();
    ctx.strokeStyle = "#0c101c";
    ctx.lineWidth = 3;
    ctx.stroke();
    line(ctx, 4, 0, leaf.l * 0.9, 0, "rgba(220, 255, 235, 0.25)", 2);
    ctx.restore();
    void ex;
    void ey;
  }
}

function drawAmbient(ctx: Ctx, W: number, H: number, energy: number) {
  // Warm/cool colour separation: warm floor lamp left, cool monitor right.
  const warm = ctx.createRadialGradient(70, 640, 20, 70, 640, 300);
  warm.addColorStop(0, `rgba(255, 180, 90, ${0.1 + energy * 0.02})`);
  warm.addColorStop(1, "rgba(255, 180, 90, 0)");
  ctx.fillStyle = warm;
  ctx.fillRect(0, 320, 380, 620);

  const cool = ctx.createRadialGradient(330, 600, 30, 330, 600, 360);
  cool.addColorStop(0, `rgba(90, 200, 255, ${0.08 + energy * 0.02})`);
  cool.addColorStop(1, "rgba(90, 200, 255, 0)");
  ctx.fillStyle = cool;
  ctx.fillRect(0, 260, W, H - 260);
}
