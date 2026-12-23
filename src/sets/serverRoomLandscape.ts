import { fillEllipse, hash, line, shapeRR, type Ctx } from "../engine/draw";
import type { WeatherPreset } from "../engine/weather";

/**
 * Landscape (960x540) recomposition of the data-centre aisle: a central
 * glowing core terminal flanked by two blinking racks (plus outer trunk
 * columns for depth), overhead trays and strip lights, perspective grid
 * floor and foreground cables.
 */
const W = 960;
const H = 540;
export const SERVER_LANDSCAPE_FLOOR_Y = 384;
const FLOOR_Y = SERVER_LANDSCAPE_FLOOR_Y;

const LED_COLORS = ["#2de2e6", "#7cfc9e", "#8f9bff", "#ffd166", "#ff4d7a", "#5ad1ff"];

export function drawServerRoomLandscape(ctx: Ctx, t: number, energy = 0, _weather?: WeatherPreset) {
  drawBackdrop(ctx);
  drawCeiling(ctx, t);
  drawCorePortal(ctx, t, energy);
  drawRack(ctx, 168, 72, 176, 312, t, 0);
  drawRack(ctx, 616, 72, 176, 312, t, 1);
  drawFloor(ctx, t, energy);
  drawForegroundCables(ctx, t);
  drawAtmosphere(ctx, t, energy);
}

function drawBackdrop(ctx: Ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  g.addColorStop(0, "#040913");
  g.addColorStop(0.45, "#0c1c31");
  g.addColorStop(1, "#0a1628");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, FLOOR_Y + 2);

  // Faint circuit traces on the back wall, fanning out both sides.
  ctx.save();
  ctx.globalAlpha = 0.2;
  ctx.strokeStyle = "#2b6188";
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const y = 118 + i * 42;
    ctx.beginPath();
    ctx.moveTo(354, y);
    ctx.lineTo(338, y);
    ctx.lineTo(338, y + (i % 2 ? 14 : -14));
    ctx.lineTo(320, y + (i % 2 ? 14 : -14));
    ctx.stroke();
    fillEllipse(ctx, 320, y + (i % 2 ? 14 : -14), 3, 3, "#2b6188");

    ctx.beginPath();
    ctx.moveTo(606, y + 8);
    ctx.lineTo(622, y + 8);
    ctx.lineTo(622, y + (i % 2 ? -14 : 14));
    ctx.lineTo(640, y + (i % 2 ? -14 : 14));
    ctx.stroke();
    fillEllipse(ctx, 640, y + (i % 2 ? -14 : 14), 3, 3, "#2b6188");
  }
  ctx.restore();

  // Floor-wall seam glow.
  ctx.fillStyle = "#081423";
  ctx.fillRect(0, FLOOR_Y - 22, W, 22);
}

function drawCeiling(ctx: Ctx, t: number) {
  // Ceiling slab.
  const g = ctx.createLinearGradient(0, 0, 0, 92);
  g.addColorStop(0, "#02060d");
  g.addColorStop(1, "#0a1728");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 86);

  // Girder.
  shapeRR(ctx, 0, 78, W, 11, 0, "#152b43", "#040912", 4);
  for (let x = 14; x < W; x += 46) {
    fillEllipse(ctx, x, 84, 3, 3, "#2b4c6c");
  }

  // Pipe runs along the top.
  for (const [y, col, hi] of [
    [16, "#264863", "#4c7d9a"],
    [27, "#3a3558", "#6a6490"],
    [42, "#1d3b54", "#3d6a87"],
  ] as const) {
    line(ctx, 0, y, W, y, "#030810", 10);
    line(ctx, 0, y, W, y, col, 6.5);
    line(ctx, 0, y - 2, W, y - 2, hi, 1.5);
    for (let x = 40; x < W; x += 96) {
      shapeRR(ctx, x, y - 6.5, 10, 13, 2, "#0e1d30", "#030810", 2.5);
      line(ctx, x + 5, y - 4.5, x + 5, y + 4.5, hi, 1.5);
    }
  }

  // Overhead cable tray + bundled cables over the core.
  shapeRR(ctx, 322, 50, 316, 9, 3, "#1b334c", "#030810", 4);
  for (let x = 330; x < 638; x += 16) line(ctx, x, 50, x, 59, "#0a1524", 2.5);
  const cableCols = ["#2de2e6", "#8f7bff", "#ff4d7a", "#ffd166", "#3f7ea8"];
  for (let i = 0; i < 5; i++) {
    const x0 = 330 + i * 9;
    const x1 = 352 + i * 60;
    const x2 = 634 - i * 6;
    ctx.save();
    ctx.strokeStyle = cableCols[i];
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x0, 54);
    ctx.bezierCurveTo(x0 + 32, 54 + i * 9 + 14, x1, 78 + i * 4, x2, 54);
    ctx.stroke();
    ctx.restore();
  }

  // Hanging strip lights.
  for (const [lx, ly, col] of [
    [248, 46, "#2de2e6"],
    [480, 38, "#bfe9ff"],
    [712, 46, "#8f7bff"],
  ] as const) {
    line(ctx, lx, 0, lx, ly - 10, "#0a1524", 3);
    shapeRR(ctx, lx - 34, ly - 10, 68, 11, 4, "#152b43", "#030810", 4);
    shapeRR(ctx, lx - 27, ly + 2, 54, 5, 2, col, col, 0);
    const pulse = 0.75 + 0.25 * Math.sin(t * 2.2 + lx * 0.05);
    const glow = ctx.createRadialGradient(lx, ly + 8, 2, lx, ly + 8, 98);
    glow.addColorStop(0, `rgba(120, 226, 255, ${0.2 * pulse})`);
    glow.addColorStop(1, "rgba(120, 226, 255, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 104, ly - 62, 208, 186);
  }

  // Drooping bundle between girder and racks.
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.strokeStyle = ["#1a2f47", "#15253b", "#233a56"][i];
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 88 + i * 3);
    ctx.quadraticCurveTo(84 + i * 12, 112 + i * 12, 226 + i * 8, 120);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W, 88 + i * 3);
    ctx.quadraticCurveTo(876 - i * 12, 112 + i * 12, 734 - i * 8, 120);
    ctx.stroke();
    ctx.restore();
  }
}

function drawCorePortal(ctx: Ctx, t: number, energy: number) {
  const x = 390;
  const y = 50;
  const w = 180;
  const h = 322;

  // Outer frame.
  ctx.save();
  ctx.globalAlpha = 0.35;
  shapeRR(ctx, x - 8, y - 8, w + 16, h + 16, 16, "#2de2e6", "transparent", 0);
  ctx.restore();
  shapeRR(ctx, x - 4, y - 4, w + 8, h + 8, 14, "#0a1626", "#030810", 6);
  shapeRR(ctx, x - 1, y - 1, w + 2, h + 2, 11, "transparent", "rgba(45, 226, 230, 0.75)", 3);

  // Screen.
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + 2, y + 2, w - 4, h - 4);
  ctx.clip();

  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, "#071a2b");
  g.addColorStop(0.5, "#05111e");
  g.addColorStop(1, "#061724");
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);

  // Fine grid.
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = "#2de2e6";
  for (let gx = x + 8; gx < x + w; gx += 12) ctx.fillRect(gx, y, 1, h);
  for (let gy = y + 8; gy < y + h; gy += 12) ctx.fillRect(x, gy, w, 1);
  ctx.restore();

  // Header bar.
  ctx.fillStyle = "rgba(45, 226, 230, 0.16)";
  ctx.fillRect(x, y, w, 24);
  line(ctx, x, y + 24, x + w, y + 24, "rgba(45, 226, 230, 0.4)", 2);
  fillEllipse(ctx, x + 13, y + 12, 3.5, 3.5, "#ff4d7a");
  fillEllipse(ctx, x + 25, y + 12, 3.5, 3.5, "#ffd166");
  fillEllipse(ctx, x + 37, y + 12, 3.5, 3.5, "#7cfc9e");
  ctx.save();
  ctx.fillStyle = "#9fe9f2";
  ctx.font = "bold 10px monospace";
  ctx.textAlign = "center";
  ctx.fillText("GEEK.CORE // 003", x + w / 2 + 12, y + 16);
  ctx.restore();

  // Concentric core rings (glow behind the speaker).
  const cx = x + w / 2;
  const cy = y + 154;
  const pulse = 0.5 + 0.5 * Math.sin(t * 1.7);
  for (let i = 0; i < 4; i++) {
    const r = 40 + i * 20 + pulse * 4;
    ctx.save();
    ctx.globalAlpha = 0.4 - i * 0.075;
    ctx.strokeStyle = i % 2 ? "#ff4d7a" : "#2de2e6";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  // Rotating tick marks around the ring.
  ctx.save();
  ctx.strokeStyle = "#2de2e6";
  ctx.lineWidth = 3;
  ctx.globalAlpha = 0.75;
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + t * 0.35;
    const r1 = 78;
    const r2 = i % 3 === 0 ? 87 : 82;
    line(ctx, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, cx + Math.cos(a) * r2, cy + Math.sin(a) * r2, "#2de2e6", 2.5);
  }
  ctx.restore();
  // Core heart.
  const core = ctx.createRadialGradient(cx, cy, 2, cx, cy, 52);
  core.addColorStop(0, "rgba(190, 250, 255, 0.7)");
  core.addColorStop(0.4, "rgba(45, 226, 230, 0.25)");
  core.addColorStop(1, "rgba(45, 226, 230, 0)");
  ctx.fillStyle = core;
  ctx.fillRect(cx - 56, cy - 56, 112, 112);
  fillEllipse(ctx, cx, cy, 16 + pulse * 2, 16 + pulse * 2, "#bff7ff");
  fillEllipse(ctx, cx, cy, 8, 8, "#ffffff");

  // Side data columns (visible either side of a standing character).
  for (let col = 0; col < 2; col++) {
    const cxx = x + 14 + col * (w - 28);
    for (let i = 0; i < 10; i++) {
      const seed = col * 100 + i;
      const on = hash(seed * 2.3 + Math.floor(t * 2.2 + col)) > 0.45;
      const cyy = y + 36 + i * 26;
      ctx.fillStyle = on ? (i % 5 === 0 ? "#ff4d7a" : "#2de2e6") : "rgba(45, 226, 230, 0.16)";
      ctx.globalAlpha = on ? 0.72 : 0.5;
      ctx.fillRect(cxx - 3, cyy, 7, 12);
    }
  }
  ctx.globalAlpha = 1;

  // Scrolling code lines near the top and bottom.
  const colors = ["#2de2e6", "#7cfc9e", "#ffd166", "#ff4d7a", "#8f9bff"];
  for (let row = 0; row < 4; row++) {
    const yy = y + 34 + row * 11;
    const seed = row + Math.floor(t * 3);
    ctx.fillStyle = colors[Math.floor(hash(seed * 3.1) * colors.length)];
    ctx.globalAlpha = 0.7;
    ctx.fillRect(x + 20 + (row % 2) * 10, yy, 24 + hash(seed * 5.7) * 54, 4);
  }
  for (let row = 0; row < 4; row++) {
    const yy = y + h - 58 + row * 11;
    const seed = row + 30 + Math.floor(t * 3);
    ctx.fillStyle = colors[Math.floor(hash(seed * 4.3) * colors.length)];
    ctx.globalAlpha = 0.65;
    ctx.fillRect(x + 18 + (row % 2) * 8, yy, 22 + hash(seed * 7.1) * 62, 4);
  }
  ctx.globalAlpha = 1;

  // Scanline sweeping down the screen.
  const scanY = y + 26 + ((t * 72) % (h - 36));
  const scan = ctx.createLinearGradient(0, scanY - 22, 0, scanY + 4);
  scan.addColorStop(0, "rgba(45, 226, 230, 0)");
  scan.addColorStop(1, "rgba(45, 226, 230, 0.22)");
  ctx.fillStyle = scan;
  ctx.fillRect(x, scanY - 22, w, 26);
  ctx.restore();

  // Frame glow.
  const glow = ctx.createRadialGradient(cx, y + h / 2, 40, cx, y + h / 2, 300);
  glow.addColorStop(0, `rgba(45, 180, 230, ${0.17 + energy * 0.06})`);
  glow.addColorStop(1, "rgba(45, 180, 230, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x - 220, y - 130, w + 440, h + 260);
}

function drawRack(ctx: Ctx, x: number, y: number, w: number, h: number, t: number, rackId: number) {
  // Casing + shadow.
  ctx.save();
  ctx.globalAlpha = 0.4;
  shapeRR(ctx, x + 6, y + 9, w, h, 8, "#01040a", "transparent", 0);
  ctx.restore();
  shapeRR(ctx, x, y, w, h, 7, "#12233a", "#030812", 6);
  shapeRR(ctx, x + 6, y + 6, w - 12, h - 12, 4, "#0a1728", "#030812", 3);

  // Header strip.
  shapeRR(ctx, x + 6, y + 6, w - 12, 26, 4, "#1a304b", "#030812", 3);
  ctx.save();
  ctx.fillStyle = "#9cc4e4";
  ctx.font = "bold 9px monospace";
  ctx.textAlign = "left";
  ctx.fillText(rackId === 0 ? "RACK-A // EDGE" : "RACK-B // CORE", x + 14, y + 23);
  ctx.restore();
  const headerCol = rackId === 0 ? "#2de2e6" : "#ff4d7a";
  fillEllipse(ctx, x + w - 18, y + 19, 4, 4, headerCol);
  ctx.save();
  ctx.globalAlpha = 0.45 + 0.35 * Math.sin(t * 4 + rackId);
  fillEllipse(ctx, x + w - 30, y + 19, 3, 3, "#7cfc9e");
  ctx.restore();

  // Two columns of server blades.
  const colW = Math.floor((w - 34) / 2);
  const cols = [x + 12, x + w - 12 - colW];
  const rows = 10;
  const unitH = 24;
  const topY = y + 38;
  for (let c = 0; c < 2; c++) {
    const cx0 = cols[c];
    for (let r = 0; r < rows; r++) {
      const uy = topY + r * (unitH + 3);
      const seed = rackId * 1000 + c * 100 + r;
      const fill = (r + c + rackId) % 2 === 0 ? "#1b3452" : "#172d48";
      shapeRR(ctx, cx0, uy, colW, unitH, 3, fill, "#06101d", 3);

      // Vent / drive slats.
      ctx.fillStyle = "rgba(4, 10, 20, 0.6)";
      for (let k = 0; k < 3; k++) ctx.fillRect(cx0 + 6, uy + 6 + k * 5, 16, 2.5);

      // LEDs.
      for (let k = 0; k < 3; k++) {
        const phase = hash(seed * 3.7 + k * 11.3);
        const rate = 1.4 + hash(seed * 5.1 + k) * 5.5;
        const on = Math.sin(t * rate + phase * 24) > 0.05;
        const ci = Math.floor(hash(seed * 7.3 + k * 3.1) * LED_COLORS.length);
        const lx = cx0 + colW - 24 + k * 7;
        const ly = uy + 8;
        if (on) {
          ctx.save();
          ctx.globalAlpha = 0.35;
          fillEllipse(ctx, lx, ly, 5.5, 5.5, LED_COLORS[ci]);
          ctx.restore();
        }
        fillEllipse(ctx, lx, ly, 2.5, 2.5, on ? LED_COLORS[ci] : "#0c1a2b");
      }

      // Drive bay line + handle.
      ctx.fillStyle = "rgba(140, 190, 230, 0.22)";
      ctx.fillRect(cx0 + 8, uy + 18, colW - 16, 2.2);
      line(ctx, cx0 + colW - 8, uy + 6, cx0 + colW - 8, uy + 17, "#030810", 4);
      line(ctx, cx0 + colW - 8, uy + 6, cx0 + colW - 8, uy + 17, "#44698a", 1.5);
    }
  }

  // Side rails + bolts.
  for (const rx of [x + 4, x + w - 8]) {
    shapeRR(ctx, rx, y + 34, 4, h - 42, 2, "#284867", "#030812", 1.5);
  }
  for (let by = y + 48; by < y + h - 10; by += 46) {
    fillEllipse(ctx, x + 6, by, 2, 2, "#7ea7c7");
    fillEllipse(ctx, x + w - 6, by, 2, 2, "#7ea7c7");
  }

  // Top handle.
  shapeRR(ctx, x + w / 2 - 24, y - 8, 48, 10, 4, "#24425f", "#030812", 3);
}

function drawFloor(ctx: Ctx, t: number, energy: number) {
  const g = ctx.createLinearGradient(0, FLOOR_Y, 0, H);
  g.addColorStop(0, "#0b1b2d");
  g.addColorStop(0.5, "#071221");
  g.addColorStop(1, "#03070f");
  ctx.fillStyle = g;
  ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);

  // Glowing seam at the wall/floor join.
  line(ctx, 0, FLOOR_Y + 2, W, FLOOR_Y + 2, "rgba(45, 226, 230, 0.55)", 2.5);
  const seam = ctx.createLinearGradient(0, FLOOR_Y, 0, FLOOR_Y + 44);
  seam.addColorStop(0, `rgba(45, 200, 230, ${0.2 + energy * 0.06})`);
  seam.addColorStop(1, "rgba(45, 200, 230, 0)");
  ctx.fillStyle = seam;
  ctx.fillRect(0, FLOOR_Y, W, 44);

  // Perspective grid (raised floor tiles).
  const vpX = 480;
  const vpY = 316;
  ctx.save();
  for (let k = -12; k <= 12; k++) {
    const bottomX = vpX + k * 92;
    ctx.strokeStyle = "rgba(70, 180, 220, 0.13)";
    ctx.lineWidth = k % 2 === 0 ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(vpX + k * 26, FLOOR_Y + 2);
    ctx.lineTo(bottomX, H);
    ctx.stroke();
  }
  const rows = [0, 8, 20, 38, 62, 94, 134, 156];
  for (let r = 0; r < rows.length; r++) {
    const y = FLOOR_Y + rows[r];
    const a = 0.08 + r * 0.022;
    ctx.strokeStyle = `rgba(70, 180, 220, ${a})`;
    ctx.lineWidth = 1.5 + r * 0.25;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.restore();

  // Pulsing tile accents.
  for (let i = 0; i < 8; i++) {
    const col = Math.floor(hash(i * 5.3 + 2) * 9) - 4;
    const row = 2 + Math.floor(hash(i * 3.7 + 9) * 5);
    const y0 = FLOOR_Y + rows[row];
    const y1 = FLOOR_Y + (rows[row + 1] ?? rows[row] + 26);
    const f0 = (y0 - vpY) / (H - vpY);
    const f1 = (y1 - vpY) / (H - vpY);
    const x0 = vpX + col * 92 * f0;
    const x1 = vpX + col * 92 * f1;
    const w0 = 92 * f0;
    const w1 = 92 * f1;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.3 + i * 1.9);
    ctx.save();
    ctx.globalAlpha = 0.1 + pulse * 0.16;
    ctx.fillStyle = i % 2 ? "#2de2e6" : "#8f7bff";
    ctx.beginPath();
    ctx.moveTo(x0, y0 + 2);
    ctx.lineTo(x0 + w0, y0 + 2);
    ctx.lineTo(x1 + w1, y1 - 2);
    ctx.lineTo(x1, y1 - 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Glowing rails under each rack.
  for (const [x, col] of [
    [168, "rgba(45, 226, 230, 0.6)"],
    [616, "rgba(255, 77, 122, 0.55)"],
  ] as const) {
    line(ctx, x + 4, FLOOR_Y + 6, x + 172, FLOOR_Y + 6, col, 3);
    const glow = ctx.createLinearGradient(0, FLOOR_Y + 6, 0, FLOOR_Y + 50);
    glow.addColorStop(0, col.replace("0.6", "0.2").replace("0.55", "0.18"));
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x, FLOOR_Y + 6, 176, 48);
  }

  // Vertical light reflections on the floor.
  const refl = ctx.createLinearGradient(0, FLOOR_Y, 0, H);
  refl.addColorStop(0, "rgba(45, 226, 230, 0.12)");
  refl.addColorStop(1, "rgba(45, 226, 230, 0)");
  ctx.fillStyle = refl;
  ctx.fillRect(396, FLOOR_Y, 168, 160);
}

function drawForegroundCables(ctx: Ctx, t: number) {
  const cables: Array<{ col: string; hi: string; pts: [number, number, number, number, number, number]; width: number }> = [
    { col: "#3a2b5c", hi: "#8f7bff", pts: [-40, 492, 320, 536 + Math.sin(t * 1.2) * 2, 1000, 486], width: 9 },
    { col: "#123b4a", hi: "#2de2e6", pts: [-30, 524, 460, 496 - Math.sin(t * 1.4 + 1) * 2, 990, 536], width: 7 },
    { col: "#4b2238", hi: "#ff4d7a", pts: [120, 552, 480, 506 + Math.sin(t * 1.1 + 2) * 2, 880, 512], width: 5.5 },
  ];
  for (const cab of cables) {
    const [x0, y0, cx, cy, x1, y1] = cab.pts;
    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = "#02060c";
    ctx.lineWidth = cab.width + 6;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();
    ctx.strokeStyle = cab.col;
    ctx.lineWidth = cab.width;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();
    ctx.strokeStyle = cab.hi;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0, y0 - 2);
    ctx.quadraticCurveTo(cx, cy - 2, x1, y1 - 2);
    ctx.stroke();
    ctx.restore();
  }
  // Small floor status nodes.
  for (const [nx, ny, col] of [
    [130, 472, "#2de2e6"],
    [820, 468, "#ffd166"],
    [700, 502, "#7cfc9e"],
  ] as const) {
    const on = Math.sin(t * 3.1 + nx) > 0;
    fillEllipse(ctx, nx, ny, 5 + (on ? 1 : 0), 5 + (on ? 1 : 0), on ? col : "#152b40");
    ctx.save();
    ctx.globalAlpha = on ? 0.3 : 0.06;
    fillEllipse(ctx, nx, ny, 12, 12, col);
    ctx.restore();
  }
}

function drawAtmosphere(ctx: Ctx, t: number, energy: number) {
  // Floating cool dust motes / data sparks.
  for (let i = 0; i < 26; i++) {
    const speed = 6 + hash(i * 3.3) * 14;
    const x = 30 + hash(i * 7.1) * 900 + Math.sin(t * 0.6 + i) * 12;
    let y = (hash(i * 5.7 + 4) * 420 - t * speed) % 420;
    if (y < 0) y += 420;
    y += 60;
    const col = i % 4 === 0 ? "#ff7aa8" : i % 3 === 0 ? "#8fe9ff" : "#7cfc9e";
    ctx.save();
    ctx.globalAlpha = (0.16 + hash(i * 2.9) * 0.22) * (1 + energy * 0.25);
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
    ctx.restore();
  }

  // Cool side washes to separate racks from the core.
  const left = ctx.createRadialGradient(90, 340, 10, 90, 340, 230);
  left.addColorStop(0, `rgba(45, 226, 230, ${0.12 + energy * 0.03})`);
  left.addColorStop(1, "rgba(45, 226, 230, 0)");
  ctx.fillStyle = left;
  ctx.fillRect(0, 140, 360, 400);

  const right = ctx.createRadialGradient(870, 340, 10, 870, 340, 230);
  right.addColorStop(0, `rgba(255, 77, 122, ${0.1 + energy * 0.03})`);
  right.addColorStop(1, "rgba(255, 77, 122, 0)");
  ctx.fillStyle = right;
  ctx.fillRect(600, 140, 360, 400);

  // Vignette.
  const v = ctx.createRadialGradient(480, 270, 140, 480, 300, 580);
  v.addColorStop(0, "rgba(0, 0, 0, 0)");
  v.addColorStop(0.62, "rgba(0, 4, 10, 0.2)");
  v.addColorStop(1, "rgba(0, 3, 8, 0.66)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}
