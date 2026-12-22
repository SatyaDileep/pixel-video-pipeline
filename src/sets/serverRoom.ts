import { fillEllipse, hash, line, shapeRR, type Ctx } from "../engine/draw";
import type { WeatherPreset } from "../engine/weather";

const W = 540;
const FLOOR_Y = 640;

const LED_COLORS = ["#2de2e6", "#7cfc9e", "#8f9bff", "#ffd166", "#ff4d7a", "#5ad1ff"];

/**
 * "server-room": a moody data-centre aisle with two racks of blinking servers,
 * a glowing core terminal, overhead cable trays, raised glowing floor tiles
 * and heavy cables snaking through the foreground.
 */
export function drawServerRoom(ctx: Ctx, t: number, energy = 0, _weather?: WeatherPreset) {
  drawBackdrop(ctx);
  drawCeiling(ctx, t);
  drawCorePortal(ctx, t, energy);
  drawRack(ctx, 18, t, 0);
  drawRack(ctx, 362, t, 1);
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

  // Faint circuit traces on the back wall.
  ctx.save();
  ctx.globalAlpha = 0.2;
  ctx.strokeStyle = "#2b6188";
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const y = 250 + i * 48;
    ctx.beginPath();
    ctx.moveTo(172, y);
    ctx.lineTo(190, y);
    ctx.lineTo(190, y + (i % 2 ? 16 : -16));
    ctx.lineTo(206, y + (i % 2 ? 16 : -16));
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(368, y + 10);
    ctx.lineTo(350, y + 10);
    ctx.lineTo(350, y + (i % 2 ? -14 : 14));
    ctx.lineTo(334, y + (i % 2 ? -14 : 14));
    ctx.stroke();
    fillEllipse(ctx, 206, y + (i % 2 ? 16 : -16), 3, 3, "#2b6188");
    fillEllipse(ctx, 334, y + (i % 2 ? -14 : 14), 3, 3, "#2b6188");
  }
  ctx.restore();

  // Floor-wall seam glow.
  ctx.fillStyle = "#081423";
  ctx.fillRect(0, FLOOR_Y - 28, W, 28);
}

function drawCeiling(ctx: Ctx, t: number) {
  // Ceiling slab.
  const g = ctx.createLinearGradient(0, 0, 0, 170);
  g.addColorStop(0, "#02060d");
  g.addColorStop(1, "#0a1728");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 160);

  // Girder.
  shapeRR(ctx, 0, 144, W, 14, 0, "#152b43", "#040912", 4);
  for (let x = 12; x < W; x += 44) {
    fillEllipse(ctx, x, 151, 3, 3, "#2b4c6c");
  }

  // Pipe runs along the top.
  for (const [y, col, hi] of [
    [20, "#264863", "#4c7d9a"],
    [32, "#3a3558", "#6a6490"],
    [112, "#1d3b54", "#3d6a87"],
  ] as const) {
    line(ctx, 0, y, W, y, "#030810", 11);
    line(ctx, 0, y, W, y, col, 7);
    line(ctx, 0, y - 2, W, y - 2, hi, 1.5);
    for (let x = 36; x < W; x += 88) {
      shapeRR(ctx, x, y - 7, 10, 14, 2, "#0e1d30", "#030810", 2.5);
      line(ctx, x + 5, y - 5, x + 5, y + 5, hi, 1.5);
    }
  }

  // Overhead cable tray + bundled cables.
  shapeRR(ctx, 120, 58, 300, 10, 3, "#1b334c", "#030810", 4);
  for (let x = 128; x < 414; x += 16) line(ctx, x, 58, x, 68, "#0a1524", 2.5);
  const cableCols = ["#2de2e6", "#8f7bff", "#ff4d7a", "#ffd166", "#3f7ea8"];
  for (let i = 0; i < 5; i++) {
    const x0 = 128 + i * 9;
    const x1 = 140 + i * 56;
    const x2 = 406 - i * 6;
    ctx.save();
    ctx.strokeStyle = cableCols[i];
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x0, 62);
    ctx.bezierCurveTo(x0 + 36, 62 + i * 13 + 22, x1, 100 + i * 6, x2, 62);
    ctx.stroke();
    ctx.restore();
  }

  // Hanging strip lights.
  for (const [lx, ly, col] of [
    [86, 94, "#2de2e6"],
    [270, 86, "#bfe9ff"],
    [454, 94, "#8f7bff"],
  ] as const) {
    line(ctx, lx, 0, lx, ly - 12, "#0a1524", 3);
    shapeRR(ctx, lx - 32, ly - 12, 64, 12, 4, "#152b43", "#030810", 4);
    shapeRR(ctx, lx - 25, ly + 2, 50, 5, 2, col, col, 0);
    const pulse = 0.75 + 0.25 * Math.sin(t * 2.2 + lx * 0.05);
    const glow = ctx.createRadialGradient(lx, ly + 8, 2, lx, ly + 8, 96);
    glow.addColorStop(0, `rgba(120, 226, 255, ${0.2 * pulse})`);
    glow.addColorStop(1, "rgba(120, 226, 255, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 100, ly - 70, 200, 190);
  }

  // Drooping bundle between girder and racks.
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.strokeStyle = ["#1a2f47", "#15253b", "#233a56"][i];
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 158 + i * 3);
    ctx.quadraticCurveTo(60 + i * 10, 186 + i * 16, 132 + i * 6, 204);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(540, 158 + i * 3);
    ctx.quadraticCurveTo(480 - i * 10, 186 + i * 16, 408 - i * 6, 204);
    ctx.stroke();
    ctx.restore();
  }
}

function drawCorePortal(ctx: Ctx, t: number, energy: number) {
  const x = 190;
  const y = 122;
  const w = 160;
  const h = 512;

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
  ctx.fillRect(x, y, w, 26);
  line(ctx, x, y + 26, x + w, y + 26, "rgba(45, 226, 230, 0.4)", 2);
  fillEllipse(ctx, x + 13, y + 13, 3.5, 3.5, "#ff4d7a");
  fillEllipse(ctx, x + 25, y + 13, 3.5, 3.5, "#ffd166");
  fillEllipse(ctx, x + 37, y + 13, 3.5, 3.5, "#7cfc9e");
  ctx.save();
  ctx.fillStyle = "#9fe9f2";
  ctx.font = "bold 10px monospace";
  ctx.textAlign = "center";
  ctx.fillText("GEEK.CORE // 003", x + w / 2 + 12, y + 17);
  ctx.restore();

  // Concentric core rings (glow behind the speaker).
  const cx = x + w / 2;
  const cy = y + 250;
  const pulse = 0.5 + 0.5 * Math.sin(t * 1.7);
  for (let i = 0; i < 4; i++) {
    const r = 44 + i * 22 + pulse * 4;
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
    const r1 = 84;
    const r2 = i % 3 === 0 ? 94 : 89;
    line(ctx, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, cx + Math.cos(a) * r2, cy + Math.sin(a) * r2, "#2de2e6", 2.5);
  }
  ctx.restore();
  // Core heart.
  const core = ctx.createRadialGradient(cx, cy, 2, cx, cy, 56);
  core.addColorStop(0, "rgba(190, 250, 255, 0.7)");
  core.addColorStop(0.4, "rgba(45, 226, 230, 0.25)");
  core.addColorStop(1, "rgba(45, 226, 230, 0)");
  ctx.fillStyle = core;
  ctx.fillRect(cx - 60, cy - 60, 120, 120);
  fillEllipse(ctx, cx, cy, 17 + pulse * 2, 17 + pulse * 2, "#bff7ff");
  fillEllipse(ctx, cx, cy, 9, 9, "#ffffff");

  // Side data columns (visible either side of a standing character).
  for (let col = 0; col < 2; col++) {
    const cxx = x + 14 + col * (w - 28);
    for (let i = 0; i < 18; i++) {
      const seed = col * 100 + i;
      const on = hash(seed * 2.3 + Math.floor(t * 2.2 + col)) > 0.45;
      const cyy = y + 40 + i * 24;
      ctx.fillStyle = on ? (i % 5 === 0 ? "#ff4d7a" : "#2de2e6") : "rgba(45, 226, 230, 0.16)";
      ctx.globalAlpha = on ? 0.72 : 0.5;
      ctx.fillRect(cxx - 3, cyy, 7, 12);
    }
  }
  ctx.globalAlpha = 1;

  // Scrolling code lines near the top and bottom.
  const colors = ["#2de2e6", "#7cfc9e", "#ffd166", "#ff4d7a", "#8f9bff"];
  for (let row = 0; row < 5; row++) {
    const yy = y + 38 + row * 11;
    const seed = row + Math.floor(t * 3);
    ctx.fillStyle = colors[Math.floor(hash(seed * 3.1) * colors.length)];
    ctx.globalAlpha = 0.7;
    ctx.fillRect(x + 20 + (row % 2) * 10, yy, 24 + hash(seed * 5.7) * 54, 4);
  }
  for (let row = 0; row < 4; row++) {
    const yy = y + h - 62 + row * 11;
    const seed = row + 30 + Math.floor(t * 3);
    ctx.fillStyle = colors[Math.floor(hash(seed * 4.3) * colors.length)];
    ctx.globalAlpha = 0.65;
    ctx.fillRect(x + 18 + (row % 2) * 8, yy, 22 + hash(seed * 7.1) * 62, 4);
  }
  ctx.globalAlpha = 1;

  // Scanline sweeping down the screen.
  const scanY = y + 30 + ((t * 92) % (h - 40));
  const scan = ctx.createLinearGradient(0, scanY - 24, 0, scanY + 4);
  scan.addColorStop(0, "rgba(45, 226, 230, 0)");
  scan.addColorStop(1, "rgba(45, 226, 230, 0.22)");
  ctx.fillStyle = scan;
  ctx.fillRect(x, scanY - 24, w, 28);
  ctx.restore();

  // Frame glow.
  const glow = ctx.createRadialGradient(cx, y + h / 2, 40, cx, y + h / 2, 330);
  glow.addColorStop(0, `rgba(45, 180, 230, ${0.17 + energy * 0.06})`);
  glow.addColorStop(1, "rgba(45, 180, 230, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x - 220, y - 120, w + 440, h + 240);
}

function drawRack(ctx: Ctx, x: number, t: number, rackId: number) {
  const y = 196;
  const w = 160;
  const h = 452;

  // Casing + shadow.
  ctx.save();
  ctx.globalAlpha = 0.4;
  shapeRR(ctx, x + 6, y + 10, w, h, 8, "#01040a", "transparent", 0);
  ctx.restore();
  shapeRR(ctx, x, y, w, h, 7, "#12233a", "#030812", 6);
  shapeRR(ctx, x + 6, y + 6, w - 12, h - 12, 4, "#0a1728", "#030812", 3);

  // Header strip.
  shapeRR(ctx, x + 6, y + 6, w - 12, 28, 4, "#1a304b", "#030812", 3);
  ctx.save();
  ctx.fillStyle = "#9cc4e4";
  ctx.font = "bold 9px monospace";
  ctx.textAlign = "left";
  ctx.fillText(rackId === 0 ? "RACK-A // EDGE" : "RACK-B // CORE", x + 14, y + 24);
  ctx.restore();
  const headerCol = rackId === 0 ? "#2de2e6" : "#ff4d7a";
  fillEllipse(ctx, x + w - 18, y + 20, 4, 4, headerCol);
  ctx.save();
  ctx.globalAlpha = 0.45 + 0.35 * Math.sin(t * 4 + rackId);
  fillEllipse(ctx, x + w - 30, y + 20, 3, 3, "#7cfc9e");
  ctx.restore();

  // Two columns of server blades.
  const colW = 66;
  const cols = [x + 12, x + w - 12 - colW];
  const rows = 10;
  const unitH = 37;
  const topY = y + 42;
  for (let c = 0; c < 2; c++) {
    const cx0 = cols[c];
    for (let r = 0; r < rows; r++) {
      const uy = topY + r * (unitH + 3);
      const seed = rackId * 1000 + c * 100 + r;
      const fill = (r + c + rackId) % 2 === 0 ? "#1b3452" : "#172d48";
      shapeRR(ctx, cx0, uy, colW, unitH, 3, fill, "#06101d", 3);

      // Left vent / drive slats.
      ctx.fillStyle = "rgba(4, 10, 20, 0.6)";
      for (let k = 0; k < 3; k++) ctx.fillRect(cx0 + 6, uy + 8 + k * 7, 18, 3);

      // LEDs.
      for (let k = 0; k < 3; k++) {
        const phase = hash(seed * 3.7 + k * 11.3);
        const rate = 1.4 + hash(seed * 5.1 + k) * 5.5;
        const on = Math.sin(t * rate + phase * 24) > 0.05;
        const ci = Math.floor(hash(seed * 7.3 + k * 3.1) * LED_COLORS.length);
        const lx = cx0 + 32 + k * 7;
        const ly = uy + 11;
        if (on) {
          ctx.save();
          ctx.globalAlpha = 0.35;
          fillEllipse(ctx, lx, ly, 6, 6, LED_COLORS[ci]);
          ctx.restore();
        }
        fillEllipse(ctx, lx, ly, 2.8, 2.8, on ? LED_COLORS[ci] : "#0c1a2b");
      }

      // Drive bay line + handle.
      ctx.fillStyle = "rgba(140, 190, 230, 0.22)";
      ctx.fillRect(cx0 + 10, uy + 28, colW - 20, 2.5);
      line(ctx, cx0 + colW - 9, uy + 9, cx0 + colW - 9, uy + 26, "#030810", 4);
      line(ctx, cx0 + colW - 9, uy + 9, cx0 + colW - 9, uy + 26, "#44698a", 1.5);
    }
  }

  // Side rails + bolts.
  for (const rx of [x + 4, x + w - 8]) {
    shapeRR(ctx, rx, y + 38, 4, h - 46, 2, "#284867", "#030812", 1.5);
  }
  for (let by = y + 52; by < y + h - 12; by += 44) {
    fillEllipse(ctx, x + 6, by, 2, 2, "#7ea7c7");
    fillEllipse(ctx, x + w - 6, by, 2, 2, "#7ea7c7");
  }

  // Top handle.
  shapeRR(ctx, x + 56, y - 8, 48, 10, 4, "#24425f", "#030812", 3);
}

function drawFloor(ctx: Ctx, t: number, energy: number) {
  const g = ctx.createLinearGradient(0, FLOOR_Y, 0, 960);
  g.addColorStop(0, "#0b1b2d");
  g.addColorStop(0.5, "#071221");
  g.addColorStop(1, "#03070f");
  ctx.fillStyle = g;
  ctx.fillRect(0, FLOOR_Y, W, 960 - FLOOR_Y);

  // Glowing seam at the wall/floor join.
  line(ctx, 0, FLOOR_Y + 2, W, FLOOR_Y + 2, "rgba(45, 226, 230, 0.55)", 2.5);
  const seam = ctx.createLinearGradient(0, FLOOR_Y, 0, FLOOR_Y + 60);
  seam.addColorStop(0, `rgba(45, 200, 230, ${0.2 + energy * 0.06})`);
  seam.addColorStop(1, "rgba(45, 200, 230, 0)");
  ctx.fillStyle = seam;
  ctx.fillRect(0, FLOOR_Y, W, 60);

  // Perspective grid (raised floor tiles).
  const vpX = 270;
  const vpY = 520;
  ctx.save();
  for (let k = -8; k <= 8; k++) {
    const bottomX = vpX + k * 78;
    ctx.strokeStyle = "rgba(70, 180, 220, 0.13)";
    ctx.lineWidth = k % 2 === 0 ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(vpX + k * 18, FLOOR_Y + 2);
    ctx.lineTo(bottomX, 960);
    ctx.stroke();
  }
  const rows = [0, 16, 38, 68, 108, 160, 226, 310];
  for (let r = 0; r < rows.length; r++) {
    const y = FLOOR_Y + rows[r];
    const a = 0.08 + r * 0.016;
    ctx.strokeStyle = `rgba(70, 180, 220, ${a})`;
    ctx.lineWidth = 1.5 + r * 0.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.restore();

  // Pulsing tile accents.
  for (let i = 0; i < 5; i++) {
    const col = Math.floor(hash(i * 5.3 + 2) * 7) - 3;
    const row = 2 + Math.floor(hash(i * 3.7 + 9) * 4);
    const y0 = FLOOR_Y + rows[row];
    const y1 = FLOOR_Y + (rows[row + 1] ?? rows[row] + 60);
    const x0 = vpX + col * 78 * ((y0 - vpY) / (960 - vpY));
    const x1 = vpX + col * 78 * ((y1 - vpY) / (960 - vpY));
    const w0 = 78 * ((y0 - vpY) / (960 - vpY));
    const w1 = 78 * ((y1 - vpY) / (960 - vpY));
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
    [18, "rgba(45, 226, 230, 0.6)"],
    [362, "rgba(255, 77, 122, 0.55)"],
  ] as const) {
    line(ctx, x + 4, FLOOR_Y + 6, x + 156, FLOOR_Y + 6, col, 3);
    const glow = ctx.createLinearGradient(0, FLOOR_Y + 6, 0, FLOOR_Y + 64);
    glow.addColorStop(0, col.replace("0.6", "0.2").replace("0.55", "0.18"));
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x, FLOOR_Y + 6, 160, 60);
  }

  // Vertical light reflections on the floor.
  const refl = ctx.createLinearGradient(0, FLOOR_Y, 0, 960);
  refl.addColorStop(0, "rgba(45, 226, 230, 0.12)");
  refl.addColorStop(1, "rgba(45, 226, 230, 0)");
  ctx.fillStyle = refl;
  ctx.fillRect(196, FLOOR_Y, 136, 300);
}

function drawForegroundCables(ctx: Ctx, t: number) {
  // Heavy cables snaking across the foreground floor.
  const cables: Array<{ col: string; hi: string; pts: [number, number, number, number, number, number]; width: number }> = [
    { col: "#3a2b5c", hi: "#8f7bff", pts: [-30, 902, 170, 936 + Math.sin(t * 1.2) * 2, 590, 878], width: 10 },
    { col: "#123b4a", hi: "#2de2e6", pts: [-20, 930, 250, 900 - Math.sin(t * 1.4 + 1) * 2, 560, 948], width: 8 },
    { col: "#4b2238", hi: "#ff4d7a", pts: [70, 968, 250, 920 + Math.sin(t * 1.1 + 2) * 2, 500, 900], width: 6 },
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
    [78, 862, "#2de2e6"],
    [458, 826, "#ffd166"],
    [400, 918, "#7cfc9e"],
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
  for (let i = 0; i < 18; i++) {
    const speed = 6 + hash(i * 3.3) * 14;
    const x = 30 + hash(i * 7.1) * 480 + Math.sin(t * 0.6 + i) * 12;
    let y = (hash(i * 5.7 + 4) * 620 - t * speed) % 620;
    if (y < 0) y += 620;
    y += 80;
    const col = i % 4 === 0 ? "#ff7aa8" : i % 3 === 0 ? "#8fe9ff" : "#7cfc9e";
    ctx.save();
    ctx.globalAlpha = (0.16 + hash(i * 2.9) * 0.22) * (1 + energy * 0.25);
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
    ctx.restore();
  }

  // Cool side washes to separate racks from the core.
  const left = ctx.createRadialGradient(20, 560, 10, 20, 560, 260);
  left.addColorStop(0, `rgba(45, 226, 230, ${0.12 + energy * 0.03})`);
  left.addColorStop(1, "rgba(45, 226, 230, 0)");
  ctx.fillStyle = left;
  ctx.fillRect(0, 300, 320, 520);

  const right = ctx.createRadialGradient(520, 560, 10, 520, 560, 260);
  right.addColorStop(0, `rgba(255, 77, 122, ${0.1 + energy * 0.03})`);
  right.addColorStop(1, "rgba(255, 77, 122, 0)");
  ctx.fillStyle = right;
  ctx.fillRect(220, 300, 320, 520);

  // Vignette.
  const v = ctx.createRadialGradient(270, 430, 130, 270, 480, 640);
  v.addColorStop(0, "rgba(0, 0, 0, 0)");
  v.addColorStop(0.62, "rgba(0, 4, 10, 0.2)");
  v.addColorStop(1, "rgba(0, 3, 8, 0.66)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, 960);
}
