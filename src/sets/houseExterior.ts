import { clamp, fillEllipse, fillRR, hash, line, shapeEllipse, shapeRR, type Ctx } from "../engine/draw";
import { drawLeafLitter, drawLeaves, drawWeather, type WeatherPreset } from "../engine/weather";

const W = 540;
const H = 960;

/** The clickable doorway rectangle in exterior world coordinates. */
export const HOUSE_DOOR = { x: 226, y: 458, w: 88, h: 210 } as const;

export interface HouseExteriorOptions {
  weather: WeatherPreset;
  /** 0 = shut, 1 = fully open. */
  door?: number;
  lightsOn?: boolean;
  /**
   * Optional draw callback placed inside the open doorway (before the door
   * leaf is drawn), so a waving character is naturally covered as it closes.
   */
  beforeDoor?: (ctx: Ctx) => void;
}

export function drawHouseExterior(ctx: Ctx, t: number, opts: HouseExteriorOptions) {
  const weather = opts.weather;
  const th = THEMES[weather];
  const door = clamp(opts.door ?? 0);
  const lightsOn = opts.lightsOn ?? true;
  const snow = weather === "snowy";
  const wind = weather === "windy";
  const autumn = weather === "autumn";

  drawSky(ctx, weather, th);
  drawStars(ctx, t, weather);
  drawCelestial(ctx, t, weather, th);
  drawClouds(ctx, t, weather, th);
  drawHills(ctx, th);
  drawLawn(ctx, t, weather, th, autumn);
  drawTree(ctx, 54, 800, 360, 1, -1, th, t, weather);
  drawTree(ctx, 488, 772, 292, 2, 1, th, t, weather);

  drawChimney(ctx, t, th, snow, wind);
  drawHouseBody(ctx, th);
  drawRoof(ctx, t, th, snow, wind);
  drawAtticWindow(ctx, lightsOn, th, snow);
  drawWarmWindow(ctx, 124, 486, 72, 92, th, snow, autumn, lightsOn, t);
  drawWarmWindow(ctx, 344, 486, 72, 92, th, snow, autumn, lightsOn, t);

  drawPorchFrame(ctx, t, th, snow, wind);
  drawDoor(ctx, t, weather, th, door, opts.beforeDoor);

  drawPorchFloor(ctx, th, snow);
  drawSconce(ctx, t, th, lightsOn);
  drawBush(ctx, 148, 686, 34, 24, th, t, weather, 1);
  drawBush(ctx, 394, 688, 36, 25, th, t, weather, 2);
  drawFence(ctx, th, snow);
  drawMailbox(ctx, th, snow);
  if (autumn) drawPumpkins(ctx);
  if (snow) drawSnowman(ctx, 78, 832, th, t);
  drawPath(ctx, t, weather, th);

  // Soft warm pool from the porch light and a cool wash from the moon.
  ctx.save();
  const warm = ctx.createRadialGradient(331, 494, 2, 331, 494, 150);
  warm.addColorStop(0, lightsOn ? "rgba(255, 214, 130, 0.34)" : "rgba(255, 214, 130, 0.04)");
  warm.addColorStop(0.45, lightsOn ? "rgba(255, 180, 90, 0.12)" : "rgba(255, 180, 90, 0.02)");
  warm.addColorStop(1, "rgba(255, 180, 90, 0)");
  ctx.fillStyle = warm;
  ctx.fillRect(170, 340, 330, 310);
  if (autumn) {
    const sunset = ctx.createLinearGradient(0, 250, 0, 620);
    sunset.addColorStop(0, "rgba(255, 150, 90, 0)");
    sunset.addColorStop(1, "rgba(255, 130, 70, 0.16)");
    ctx.fillStyle = sunset;
    ctx.fillRect(0, 250, W, 380);
  }
  ctx.restore();

  // Seasonal foreground sparkle: fireflies on clear nights, plus weather.
  if (weather === "clear-night") drawFireflies(ctx, t);
  drawWeather(ctx, weather, t, { x: 0, y: 0, w: W, h: H }, 1);
}

// ---------------------------------------------------------------------------
// Seasonal palettes
// ---------------------------------------------------------------------------

interface ExtTheme {
  sky: [string, string, string];
  cloud: string;
  hill: string;
  groundTop: string;
  groundBottom: string;
  wall: string;
  wallShade: string;
  trim: string;
  roof: string;
  roofHi: string;
  roofShade: string;
  brick: string;
  brickShade: string;
  door: string;
  doorShade: string;
  doorLight: string;
  knob: string;
  windowTop: string;
  windowBottom: string;
  curtain: string;
  curtainShade: string;
  deck: string;
  deckHi: string;
  stone: string;
  stoneHi: string;
  fence: string;
  fenceShade: string;
  pathTop: string;
  pathBottom: string;
  pathJoint: string;
  mail: string;
  smoke: string;
  outline: string;
  tree: string;
  treeHi: string;
  bush: string;
  bushHi: string;
}

const THEMES: Record<WeatherPreset, ExtTheme> = {
  "clear-night": {
    sky: ["#05081c", "#0e1b42", "#263964"],
    cloud: "#9db4e8",
    hill: "#101a33",
    groundTop: "#21363f",
    groundBottom: "#0f1c24",
    wall: "#3c4a78",
    wallShade: "#2b365c",
    trim: "#ece3d2",
    roof: "#1c2545",
    roofHi: "#3a4a7a",
    roofShade: "#121830",
    brick: "#5a3f55",
    brickShade: "#3f2b3e",
    door: "#b6513e",
    doorShade: "#82332f",
    doorLight: "#d97b5e",
    knob: "#ffd166",
    windowTop: "#ffe9a8",
    windowBottom: "#ffb057",
    curtain: "#8f3b58",
    curtainShade: "#602945",
    deck: "#4a567c",
    deckHi: "#7483ad",
    stone: "#586489",
    stoneHi: "#7f8eb5",
    fence: "#c8c2bd",
    fenceShade: "#8b879a",
    pathTop: "#4e5b7e",
    pathBottom: "#3a4462",
    pathJoint: "#2b3450",
    mail: "#3d5a8a",
    smoke: "#b9c5e6",
    outline: "#0b0d1b",
    tree: "#3a2c3e",
    treeHi: "#624c63",
    bush: "#245248",
    bushHi: "#3b7c63",
  },
  snowy: {
    sky: ["#0d1738", "#24376b", "#5a719f"],
    cloud: "#7f93bf",
    hill: "#2a3d61",
    groundTop: "#dbe9fb",
    groundBottom: "#8fadd6",
    wall: "#40527e",
    wallShade: "#2d3c61",
    trim: "#f1f4fb",
    roof: "#222e52",
    roofHi: "#40548a",
    roofShade: "#151d38",
    brick: "#5a4560",
    brickShade: "#3b2c46",
    door: "#b23f3c",
    doorShade: "#7c272e",
    doorLight: "#de6a59",
    knob: "#ffd166",
    windowTop: "#fff0b8",
    windowBottom: "#ffb45c",
    curtain: "#a03d4d",
    curtainShade: "#6d2839",
    deck: "#52648f",
    deckHi: "#8ea1c9",
    stone: "#6f81a8",
    stoneHi: "#a7b8d7",
    fence: "#d8e0ee",
    fenceShade: "#94a5c5",
    pathTop: "#a9bfdf",
    pathBottom: "#809bc3",
    pathJoint: "#6b85ad",
    mail: "#3f5f96",
    smoke: "#dbe6fb",
    outline: "#0b0e20",
    tree: "#3d3349",
    treeHi: "#665572",
    bush: "#3a6270",
    bushHi: "#5a8b94",
  },
  windy: {
    sky: ["#07121f", "#132c3e", "#2f4f5e"],
    cloud: "#8fa9bb",
    hill: "#122630",
    groundTop: "#264543",
    groundBottom: "#122522",
    wall: "#3b4b5e",
    wallShade: "#2b3948",
    trim: "#dce7e6",
    roof: "#1b2939",
    roofHi: "#38536b",
    roofShade: "#101b27",
    brick: "#534552",
    brickShade: "#382f3b",
    door: "#3b7d8a",
    doorShade: "#245560",
    doorLight: "#63a7b2",
    knob: "#ffd166",
    windowTop: "#ffedb0",
    windowBottom: "#ffab55",
    curtain: "#5d5a8a",
    curtainShade: "#3d3b63",
    deck: "#465b6a",
    deckHi: "#7993a2",
    stone: "#506775",
    stoneHi: "#7a95a4",
    fence: "#c4d2d2",
    fenceShade: "#81959b",
    pathTop: "#4c6270",
    pathBottom: "#364a56",
    pathJoint: "#263741",
    mail: "#4b6e8a",
    smoke: "#c1d5e0",
    outline: "#070d15",
    tree: "#2f2c3e",
    treeHi: "#55516a",
    bush: "#27524e",
    bushHi: "#40806e",
  },
  autumn: {
    sky: ["#2a1738", "#7a3956", "#e5865a"],
    cloud: "#f0b08f",
    hill: "#4a2d3c",
    groundTop: "#5b4536",
    groundBottom: "#2e241f",
    wall: "#5c4654",
    wallShade: "#44323f",
    trim: "#f4e0c2",
    roof: "#2e2235",
    roofHi: "#58405e",
    roofShade: "#1c1424",
    brick: "#6d4148",
    brickShade: "#4b2c36",
    door: "#c25a2c",
    doorShade: "#89391d",
    doorLight: "#e88a50",
    knob: "#ffe08a",
    windowTop: "#ffe9a0",
    windowBottom: "#ff974d",
    curtain: "#8f493f",
    curtainShade: "#61302d",
    deck: "#6a5150",
    deckHi: "#a07d70",
    stone: "#7c6460",
    stoneHi: "#a88d82",
    fence: "#e2cdb2",
    fenceShade: "#a68b7a",
    pathTop: "#7a625d",
    pathBottom: "#584441",
    pathJoint: "#3e2e2e",
    mail: "#8a4d3c",
    smoke: "#f0d0c0",
    outline: "#1b0d16",
    tree: "#4a2a24",
    treeHi: "#7e4a35",
    bush: "#8a4726",
    bushHi: "#cf7a33",
  },
};

const AUTUMN_CANOPY = ["#e0632a", "#f08c2e", "#c9412c", "#f2b33d", "#a83b24", "#ffb347"];

// ---------------------------------------------------------------------------
// Sky
// ---------------------------------------------------------------------------

function drawSky(ctx: Ctx, weather: WeatherPreset, th: ExtTheme) {
  const g = ctx.createLinearGradient(0, 0, 0, 650);
  g.addColorStop(0, th.sky[0]);
  g.addColorStop(0.55, th.sky[1]);
  g.addColorStop(1, th.sky[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 650);
  void weather;
}

function drawStars(ctx: Ctx, t: number, weather: WeatherPreset) {
  const density = weather === "clear-night" ? 82 : weather === "autumn" ? 22 : 26;
  const strength = weather === "clear-night" ? 0.85 : weather === "snowy" ? 0.45 : 0.4;
  for (let i = 0; i < density; i++) {
    const x = hash(i * 3.1 + 1) * W;
    const y = hash(i * 7.3 + 5) * 440;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * (0.6 + hash(i) * 1.9) + i));
    ctx.globalAlpha = strength * tw;
    ctx.fillStyle = i % 9 === 0 ? "#ffd7ef" : i % 13 === 0 ? "#bff7ff" : "#ffffff";
    if (hash(i * 5.1) > 0.86) {
      ctx.fillRect(Math.round(x) - 1, Math.round(y), 3, 1);
      ctx.fillRect(Math.round(x), Math.round(y) - 1, 1, 3);
    } else {
      ctx.fillRect(Math.round(x), Math.round(y), hash(i * 2.7) > 0.6 ? 2 : 1, 2);
    }
  }
  ctx.globalAlpha = 1;
}

function drawCelestial(ctx: Ctx, t: number, weather: WeatherPreset, th: ExtTheme) {
  if (weather === "autumn") {
    const sx = 92;
    const sy = 246;
    const glow = ctx.createRadialGradient(sx, sy, 8, sx, sy, 170);
    glow.addColorStop(0, "rgba(255, 226, 150, 0.62)");
    glow.addColorStop(0.35, "rgba(255, 160, 90, 0.3)");
    glow.addColorStop(1, "rgba(255, 130, 80, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(sx - 174, sy - 174, 348, 348);
    fillEllipse(ctx, sx, sy, 38, 38, "#ffe0a0");
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = "#ff9f5a";
    for (let i = -2; i <= 2; i++) ctx.fillRect(sx - 38, sy + i * 12 + Math.sin(t + i) * 2, 76, 4);
    ctx.restore();
    return;
  }

  const mx = weather === "clear-night" ? 428 : 414;
  const my = weather === "clear-night" ? 138 : 118;
  const mr = weather === "windy" ? 24 : 30;
  const glow = ctx.createRadialGradient(mx, my, 6, mx, my, mr * 3.6);
  glow.addColorStop(0, "rgba(255, 246, 210, 0.42)");
  glow.addColorStop(1, "rgba(255, 246, 210, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(mx - mr * 4, my - mr * 4, mr * 8, mr * 8);
  fillEllipse(ctx, mx, my, mr, mr, "#fff4cf");
  ctx.save();
  ctx.globalAlpha = 0.36;
  fillEllipse(ctx, mx - 10, my - 7, 6, 6, "#e2cfa0");
  fillEllipse(ctx, mx + 11, my + 6, 8, 7, "#e2cfa0");
  fillEllipse(ctx, mx - 4, my + 14, 4, 4, "#e2cfa0");
  ctx.restore();
  // Thin cloud wisps crossing the moon in bad weather.
  if (weather === "windy" || weather === "snowy") {
    ctx.save();
    ctx.globalAlpha = 0.42;
    const drift = ((t * 34) % 120) - 60;
    fillEllipse(ctx, mx + drift * 0.4 - 8, my + 9, 52, 7, th.cloud);
    fillEllipse(ctx, mx - drift * 0.2 + 12, my - 12, 38, 6, th.cloud);
    ctx.restore();
  }
}

function drawClouds(ctx: Ctx, t: number, weather: WeatherPreset, th: ExtTheme) {
  if (weather === "clear-night") {
    ctx.save();
    ctx.globalAlpha = 0.1;
    for (let i = 0; i < 2; i++) {
      const x = ((i * 310 + t * 5) % 700) - 80;
      cloudPuff(ctx, x, 250 + i * 70, 130, 18, th.cloud);
    }
    ctx.restore();
    return;
  }
  if (weather === "snowy") {
    for (let i = 0; i < 6; i++) {
      const x = ((hash(i * 3.2) * 620 + t * (6 + i * 2.5)) % 760) - 110;
      const y = 52 + hash(i * 5.4) * 200;
      const w = 120 + hash(i * 7.7) * 120;
      ctx.save();
      ctx.globalAlpha = 0.32 + hash(i * 2.2) * 0.16;
      cloudPuff(ctx, x, y, w, 22 + hash(i) * 12, th.cloud);
      ctx.restore();
    }
    return;
  }
  if (weather === "windy") {
    for (let i = 0; i < 9; i++) {
      const speed = 90 + i * 26;
      const x = ((hash(i * 4.1) * 760 + t * speed) % 780) - 120;
      const y = 40 + hash(i * 6.7) * 280;
      const w = 110 + hash(i * 2.9) * 150;
      ctx.save();
      ctx.globalAlpha = 0.26 + hash(i * 3.3) * 0.2;
      cloudPuff(ctx, x, y, w, 10 + hash(i) * 10, th.cloud);
      ctx.restore();
    }
    return;
  }
  // Autumn: a few slow warm clouds catching the sunset.
  for (let i = 0; i < 4; i++) {
    const x = ((hash(i * 3.7) * 620 + t * (5 + i * 2)) % 740) - 100;
    const y = 86 + i * 56 + hash(i) * 20;
    ctx.save();
    ctx.globalAlpha = 0.28;
    cloudPuff(ctx, x, y, 150 + hash(i) * 70, 18, th.cloud);
    ctx.restore();
  }
}

function cloudPuff(ctx: Ctx, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  fillEllipse(ctx, x, y, w * 0.5, h, color);
  fillEllipse(ctx, x - w * 0.22, y + h * 0.35, w * 0.3, h * 0.85, color);
  fillEllipse(ctx, x + w * 0.24, y + h * 0.28, w * 0.32, h * 0.75, color);
  fillEllipse(ctx, x + w * 0.04, y - h * 0.4, w * 0.24, h * 0.85, color);
}

function drawHills(ctx: Ctx, th: ExtTheme) {
  ctx.fillStyle = th.hill;
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.quadraticCurveTo(70, 562, 160, 604);
  ctx.quadraticCurveTo(250, 540, 360, 600);
  ctx.quadraticCurveTo(450, 552, 540, 616);
  ctx.lineTo(540, 680);
  ctx.lineTo(0, 680);
  ctx.closePath();
  ctx.fill();
}

function drawLawn(ctx: Ctx, t: number, weather: WeatherPreset, th: ExtTheme, autumn: boolean) {
  const g = ctx.createLinearGradient(0, 610, 0, H);
  g.addColorStop(0, th.groundTop);
  g.addColorStop(1, th.groundBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 610, W, H - 610);

  if (weather === "snowy") {
    // Soft blue drift shadows in the snowfield.
    ctx.save();
    ctx.globalAlpha = 0.35;
    fillEllipse(ctx, 60, 870, 160, 26, "#7f9bc8");
    fillEllipse(ctx, 480, 906, 170, 24, "#7f9bc8");
    fillEllipse(ctx, 270, 938, 240, 20, "#9bb6dc");
    ctx.restore();
  } else if (autumn) {
    drawLeafLitter(ctx, t, { x: 0, y: 760, w: 160, h: 200 }, 26, 5);
    drawLeafLitter(ctx, t, { x: 380, y: 760, w: 160, h: 200 }, 26, 9);
  } else {
    // Sparse grass dabs.
    ctx.save();
    ctx.globalAlpha = 0.35;
    for (let i = 0; i < 34; i++) {
      const x = hash(i * 5.3) * W;
      const y = 740 + hash(i * 9.1) * 200;
      line(ctx, x, y, x + 3, y - 6, th.bushHi, 2);
      line(ctx, x + 4, y, x + 5, y - 5, th.bush, 2);
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// Trees (deciduous: warm canopy in autumn, snow-laden bare branches in winter)
// ---------------------------------------------------------------------------

function drawTree(
  ctx: Ctx,
  x: number,
  baseY: number,
  h: number,
  seed: number,
  side: -1 | 1,
  th: ExtTheme,
  t: number,
  weather: WeatherPreset,
) {
  const windy = weather === "windy";
  const autumn = weather === "autumn";
  const snow = weather === "snowy";
  const bend = windy ? (16 + Math.sin(t * 2.7 + seed) * 9) * side : Math.sin(t * 1.1 + seed) * 2.5 * side;

  const topX = x + bend * 0.6;
  const topY = baseY - h;

  // Trunk: tapered polygon.
  ctx.beginPath();
  ctx.moveTo(x - 16, baseY);
  ctx.lineTo(x - 8, baseY - h * 0.42);
  ctx.lineTo(x - 5, baseY - h * 0.68);
  ctx.lineTo(x + 5, baseY - h * 0.68);
  ctx.lineTo(x + 8, baseY - h * 0.42);
  ctx.lineTo(x + 16, baseY);
  ctx.closePath();
  ctx.fillStyle = th.tree;
  ctx.fill();
  ctx.strokeStyle = th.outline;
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";
  ctx.stroke();

  // Branches: [startX, startY, endX, endY, width].
  const joints: Array<[number, number]> = [];
  const branches: Array<[number, number, number, number, number]> = [
    [x, baseY - h * 0.5, x - 46 + bend * 0.25, baseY - h * 0.7, 11],
    [x, baseY - h * 0.58, x + 50 + bend * 0.85, baseY - h * 0.78, 11],
    [x + 2, baseY - h * 0.66, x + 4 + bend * 0.6, topY, 9],
    [x - 20 + bend * 0.1, baseY - h * 0.63, x - 58 + bend * 0.4, baseY - h * 0.82, 7],
    [x + 22 + bend * 0.4, baseY - h * 0.7, x + 62 + bend * 1.15, baseY - h * 0.88, 7],
    [x - 34 + bend * 0.15, baseY - h * 0.76, x - 82 + bend * 0.5, baseY - h * 0.8, 5],
    [x + 36 + bend * 0.6, baseY - h * 0.83, x + 84 + bend * 1.3, baseY - h * 0.8, 5],
  ];
  for (const [x1, y1, x2, y2, w] of branches) {
    line(ctx, x1, y1, x2, y2, th.outline, w + 5);
    line(ctx, x1, y1, x2, y2, th.tree, w);
    line(ctx, x1 - 1, y1 - 2, x2 - 1, y2 - 2, th.treeHi, Math.max(2, w * 0.32));
    joints.push([x2, y2]);
  }
  // Trunk highlight.
  line(ctx, x - 5, baseY - 14, x - 4, baseY - h * 0.5, th.treeHi, 3);

  if (autumn) {
    // Overlapping warm foliage blobs.
    const blobs: Array<[number, number, number, number, number]> = [
      [x - 64 + bend * 0.35, baseY - h * 0.8, 42, 34, 1],
      [x - 16 + bend * 0.5, baseY - h * 0.92, 46, 38, 0],
      [x + 34 + bend * 0.8, baseY - h * 0.9, 48, 36, 2],
      [x + 78 + bend * 1.2, baseY - h * 0.8, 38, 30, 3],
      [x + 4 + bend * 0.6, topY - 12, 44, 34, 4],
      [x - 44 + bend * 0.3, baseY - h * 0.7, 34, 26, 3],
      [x + 56 + bend * 0.9, baseY - h * 0.72, 34, 26, 1],
    ];
    for (const [cx, cy, rx, ry, ci] of blobs) {
      const sway = Math.sin(t * 1.8 + seed + cx * 0.02) * 2;
      shapeEllipse(ctx, cx + sway, cy, rx, ry, AUTUMN_CANOPY[ci % AUTUMN_CANOPY.length], th.outline, 5);
      ctx.fillStyle = "rgba(255, 220, 140, 0.28)";
      fillEllipse(ctx, cx - rx * 0.25 + sway, cy - ry * 0.35, rx * 0.32, ry * 0.24, "rgba(255, 220, 140, 0.28)");
    }
    return;
  }

  if (snow) {
    // Snow resting along the big branches and at each tip.
    const rests: Array<[number, number, number, number]> = [
      [x - 42 + bend * 0.2, baseY - h * 0.73, 30, 9],
      [x + 44 + bend * 0.8, baseY - h * 0.81, 30, 9],
      [x - 78 + bend * 0.45, baseY - h * 0.83, 24, 8],
      [x + 78 + bend * 1.2, baseY - h * 0.83, 22, 8],
      [topX + 2, topY + 2, 22, 9],
      [x - 12 + bend * 0.5, baseY - h * 0.77, 30, 10],
      [x + 8 + bend * 0.6, baseY - h * 0.88, 28, 9],
    ];
    for (const [cx, cy, rx, ry] of rests) {
      shapeEllipse(ctx, cx, cy, rx, ry, "#f2f8ff", "#9fb6d8", 3);
    }
    // Small snow mound at the foot.
    shapeEllipse(ctx, x + 2, baseY + 2, 38, 13, "#eaf4ff", "#a8bedf", 3);
    void joints;
    return;
  }

  // Clear / windy: sparse wind-torn foliage tufts.
  const tufts: Array<[number, number, number]> = [
    [x - 62 + bend * 0.35, baseY - h * 0.83, 1],
    [x + 74 + bend * 1.15, baseY - h * 0.83, 2],
    [x + 4 + bend * 0.65, topY - 4, 3],
  ];
  for (const [cx, cy, i] of tufts) {
    shapeEllipse(ctx, cx, cy, 22, 15, i === 2 ? th.bushHi : th.bush, th.outline, 4);
    ctx.fillStyle = th.bushHi;
    fillEllipse(ctx, cx - 5, cy - 4, 8, 5, th.bushHi);
  }
}

// ---------------------------------------------------------------------------
// House
// ---------------------------------------------------------------------------

function drawChimney(ctx: Ctx, t: number, th: ExtTheme, snow: boolean, windy: boolean) {
  // Smoke first so it rises behind the roof.
  for (let i = 0; i < 6; i++) {
    const age = ((t * (windy ? 0.42 : 0.3) + i / 6) % 1 + 1) % 1;
    const drift = windy ? age * 120 : Math.sin(age * 4 + i) * 14 + age * 14;
    const sx = 396 + drift;
    const sy = 106 - age * (windy ? 46 : 110);
    const r = 6 + age * (windy ? 10 : 15);
    ctx.save();
    ctx.globalAlpha = (1 - age) * (windy ? 0.3 : 0.38);
    shapeEllipse(ctx, sx, sy, r * 1.25, r, th.smoke, "transparent", 0);
    ctx.restore();
  }

  shapeRR(ctx, 376, 140, 40, 280, 3, th.brick, th.outline, 5);
  ctx.save();
  ctx.globalAlpha = 0.5;
  for (let y = 158; y < 250; y += 16) {
    line(ctx, 378, y, 414, y, th.brickShade, 2);
    for (let x = 386 + ((y / 16) % 2) * 8; x < 414; x += 18) {
      line(ctx, x, y, x, y + 16, th.brickShade, 2);
    }
  }
  ctx.restore();
  shapeRR(ctx, 370, 130, 52, 16, 4, th.brickShade, th.outline, 5);
  if (snow) {
    shapeRR(ctx, 366, 122, 60, 15, 7, "#f2f8ff", "#9fb6d8", 3);
    fillEllipse(ctx, 376, 124, 8, 5, "#ffffff");
    fillEllipse(ctx, 410, 124, 7, 6, "#ffffff");
  }
}

function houseWallPath(ctx: Ctx) {
  ctx.beginPath();
  ctx.moveTo(104, 670);
  ctx.lineTo(104, 410);
  ctx.lineTo(270, 198);
  ctx.lineTo(436, 410);
  ctx.lineTo(436, 670);
  ctx.closePath();
}

function drawHouseBody(ctx: Ctx, th: ExtTheme) {
  ctx.save();
  houseWallPath(ctx);
  ctx.fillStyle = th.wall;
  ctx.fill();
  ctx.clip();
  // Clapboard siding.
  ctx.globalAlpha = 0.45;
  for (let y = 224; y < 670; y += 15) {
    line(ctx, 100, y, 440, y, th.wallShade, 2);
    line(ctx, 100, y + 3, 440, y + 3, "rgba(255, 255, 255, 0.05)", 1);
  }
  // Shaded left edge.
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = th.wallShade;
  ctx.fillRect(104, 198, 40, 480);
  ctx.restore();

  ctx.save();
  houseWallPath(ctx);
  ctx.strokeStyle = th.outline;
  ctx.lineWidth = 6;
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.restore();

  // Corner trim boards.
  shapeRR(ctx, 102, 410, 14, 260, 3, th.trim, th.outline, 4);
  shapeRR(ctx, 424, 410, 14, 260, 3, th.trim, th.outline, 4);

  // Foundation stones.
  for (let i = 0; i < 11; i++) {
    const x = 116 + i * 29;
    shapeRR(ctx, x, 654, 26, 16, 3, i % 2 ? th.stone : th.stoneHi, th.outline, 3);
  }
}

function drawRoof(ctx: Ctx, t: number, th: ExtTheme, snow: boolean, windy: boolean) {
  const ridge: [number, number] = [270, 166];
  const leftOuter: [number, number] = [48, 410];
  const rightOuter: [number, number] = [492, 410];
  const leftInner: [number, number] = [78, 428];
  const rightInner: [number, number] = [462, 428];
  const ridgeInner: [number, number] = [270, 204];

  const slab = (outer: [number, number], outer2: [number, number], inner: [number, number]) => {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(ridge[0], ridge[1]);
    ctx.lineTo(outer[0], outer[1]);
    ctx.lineTo(outer2[0], outer2[1]);
    ctx.lineTo(inner[0], inner[1]);
    ctx.closePath();
    ctx.fillStyle = th.roof;
    ctx.fill();
    ctx.clip();

    // Shingle courses.
    for (let i = 0; i < 9; i++) {
      const u = (i + 0.7) / 9;
      const ox = ridge[0] + (outer[0] - ridge[0]) * u;
      const oy = ridge[1] + (outer[1] - ridge[1]) * u;
      const ix = inner[0] + (ridge[0] - outer[0]) * u * 0.3;
      void ix;
      line(ctx, ox, oy, ox + (outer2[0] - outer[0]) * 0.2, oy + 22, th.roofShade, 3);
      // Staggered shingle ticks.
      for (let k = 0; k < 5; k++) {
        const px = ox + k * 36 + (i % 2) * 18;
        line(ctx, px, oy, px, oy + 15, th.roofShade, 2);
      }
    }
    // Ridge highlight.
    line(ctx, ox0(ridge, outer, 0), oy0(ridge, outer, 0), 80, 400, th.roofHi, 3);
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(ridge[0], ridge[1]);
    ctx.lineTo(outer[0], outer[1]);
    ctx.lineTo(outer2[0], outer2[1]);
    ctx.lineTo(inner[0], inner[1]);
    ctx.closePath();
    ctx.strokeStyle = th.outline;
    ctx.lineWidth = 6;
    ctx.lineJoin = "round";
    ctx.stroke();
    ctx.restore();
  };

  slab(leftOuter, leftInner, ridgeInner);
  slab(rightOuter, rightInner, ridgeInner);

  // Ridge cap.
  line(ctx, 270, 166, 250, 186, th.roofHi, 4);
  line(ctx, 270, 166, 290, 186, th.roofHi, 4);

  if (snow) {
    // Thick snow blanket along both slopes.
    const fillSnow = (outer: [number, number], flip: boolean) => {
      ctx.beginPath();
      ctx.moveTo(270, 152);
      ctx.lineTo(outer[0] + (flip ? 2 : -2), outer[1] - 4);
      ctx.lineTo(outer[0] + (flip ? -8 : 8), outer[1] + 12);
      ctx.lineTo(270, 182);
      ctx.closePath();
      ctx.fillStyle = "#f4f9ff";
      ctx.fill();
      ctx.strokeStyle = "#a9bfe0";
      ctx.lineWidth = 4;
      ctx.lineJoin = "round";
      ctx.stroke();
    };
    fillSnow(leftOuter, false);
    fillSnow(rightOuter, true);
    // Round lumps along the snow line.
    for (const [px, py, rx, ry] of [
      [204, 238, 20, 12],
      [140, 300, 22, 12],
      [86, 384, 24, 14],
      [336, 238, 20, 12],
      [400, 300, 22, 12],
      [454, 384, 24, 14],
    ] as const) {
      shapeEllipse(ctx, px, py - 3, rx, ry, "#f4f9ff", "#a9bfe0", 3);
    }
    // Icicles under both eaves.
    for (let i = 0; i < 9; i++) {
      const lx = 62 + i * 17;
      const len = 8 + ((i * 7 + 3) % 13);
      icicle(ctx, lx, 426 + (i % 3) * 2, len);
      const rx = 392 + i * 17;
      icicle(ctx, rx, 428 + ((i + 1) % 3) * 2, 8 + ((i * 5 + 1) % 12));
    }
  }

  // Weather vane at the peak.
  const poleTop = 132;
  line(ctx, 270, 164, 270, poleTop, th.outline, 5);
  line(ctx, 270, 164, 270, poleTop, "#d8c07c", 2);
  const ang = windy ? Math.sin(t * 2.4) * 0.65 + 0.15 : Math.sin(t * 0.6) * 0.08;
  ctx.save();
  ctx.translate(270, poleTop + 6);
  ctx.rotate(ang);
  line(ctx, -16, 0, 18, 0, th.outline, 6);
  line(ctx, -16, 0, 18, 0, "#e8cf86", 3);
  ctx.beginPath();
  ctx.moveTo(22, 0);
  ctx.lineTo(12, -6);
  ctx.lineTo(12, 6);
  ctx.closePath();
  ctx.fillStyle = "#e8cf86";
  ctx.fill();
  ctx.strokeStyle = th.outline;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.restore();
}

function ox0(a: [number, number], b: [number, number], u: number) {
  return a[0] + (b[0] - a[0]) * u;
}
function oy0(a: [number, number], b: [number, number], u: number) {
  return a[1] + (b[1] - a[1]) * u;
}

function icicle(ctx: Ctx, x: number, y: number, len: number) {
  ctx.beginPath();
  ctx.moveTo(x - 3, y);
  ctx.lineTo(x + 3, y);
  ctx.lineTo(x, y + len);
  ctx.closePath();
  ctx.fillStyle = "#d7f1ff";
  ctx.fill();
  ctx.strokeStyle = "rgba(120, 160, 210, 0.8)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawAtticWindow(ctx: Ctx, lightsOn: boolean, th: ExtTheme, snow: boolean) {
  const cx = 270;
  const cy = 324;
  const r = 24;
  // Outer trim ring.
  fillEllipse(ctx, cx, cy, r + 7, r + 7, th.outline);
  fillEllipse(ctx, cx, cy, r + 4, r + 4, th.trim);
  if (lightsOn) {
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
    g.addColorStop(0, th.windowTop);
    g.addColorStop(1, th.windowBottom);
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = "#1a2238";
  }
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  // Cross mullions.
  line(ctx, cx - r, cy, cx + r, cy, th.trim, 4);
  line(ctx, cx, cy - r, cx, cy + r, th.trim, 4);
  if (lightsOn) {
    const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 76);
    glow.addColorStop(0, "rgba(255, 214, 130, 0.24)");
    glow.addColorStop(1, "rgba(255, 214, 130, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 80, cy - 80, 160, 160);
  }
  if (snow) {
    // Snow on the upper lip of the round window trim.
    shapeEllipse(ctx, cx, cy - r - 4, 20, 6, "#f4f9ff", "#a9bfe0", 2.5);
  }
}

function drawWarmWindow(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  th: ExtTheme,
  snow: boolean,
  autumn: boolean,
  lightsOn: boolean,
  t: number,
) {
  // Glow around the window.
  if (lightsOn) {
    const glow = ctx.createRadialGradient(x + w / 2, y + h / 2, 8, x + w / 2, y + h / 2, 118);
    glow.addColorStop(0, "rgba(255, 206, 120, 0.3)");
    glow.addColorStop(1, "rgba(255, 206, 120, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x - 70, y - 70, w + 140, h + 140);
  }

  shapeRR(ctx, x - 8, y - 8, w + 16, h + 16, 5, th.trim, th.outline, 5);

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  if (lightsOn) {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, th.windowTop);
    g.addColorStop(1, th.windowBottom);
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    // A faint lamp / figure silhouette inside for depth.
    fillEllipse(ctx, x + w * 0.5, y + h * 0.7, 10, 16, "rgba(120, 60, 40, 0.25)");
    // Curtains.
    ctx.fillStyle = th.curtain;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 24, y);
    ctx.quadraticCurveTo(x + 14, y + h * 0.5, x + 6, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = th.outline;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + w, y);
    ctx.lineTo(x + w - 24, y);
    ctx.quadraticCurveTo(x + w - 14, y + h * 0.5, x + w - 6, y + h);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    line(ctx, x + 8, y + 8, x + 14, y + h - 12, th.curtainShade, 3);
    line(ctx, x + w - 8, y + 8, x + w - 14, y + h - 12, th.curtainShade, 3);
  } else {
    ctx.fillStyle = "#141c32";
    ctx.fillRect(x, y, w, h);
    // Cold window reflection.
    line(ctx, x + 10, y + 14, x + 30, y + 40, "rgba(160, 200, 255, 0.25)", 4);
  }
  ctx.restore();

  // Mullions.
  line(ctx, x + w / 2, y, x + w / 2, y + h, th.trim, 5);
  line(ctx, x, y + h / 2, x + w, y + h / 2, th.trim, 5);

  // Sill.
  shapeRR(ctx, x - 12, y + h + 7, w + 24, 10, 3, th.trim, th.outline, 4);

  if (snow) {
    shapeRR(ctx, x - 12, y + h + 2, w + 24, 9, 5, "#f4f9ff", "#9fb6d8", 3);
    // Tiny icicles.
    for (let i = 0; i < 4; i++) icicle(ctx, x + 6 + i * 20, y + h + 12, 5 + ((i * 3) % 7));
  } else if (autumn) {
    // Flower box with autumn blooms.
    shapeRR(ctx, x - 6, y + h + 14, w + 12, 12, 3, "#6b4634", th.outline, 3);
    for (let i = 0; i < 7; i++) {
      const fx = x + 2 + i * 11;
      const fy = y + h + 11 - ((i * 5) % 4);
      fillEllipse(ctx, fx, fy, 4.5, 5, i % 2 ? "#ff9f43" : "#ffd166");
      fillEllipse(ctx, fx - 2, fy + 2, 3, 4, "#b5452c");
      line(ctx, fx, fy + 3, fx + Math.sin(t + i) * 2, fy + 9, "#3f6b4f", 2);
    }
  } else {
    // Green window box with little blossoms.
    shapeRR(ctx, x - 6, y + h + 14, w + 12, 12, 3, "#35546b", th.outline, 3);
    for (let i = 0; i < 6; i++) {
      const fx = x + 4 + i * 13;
      const fy = y + h + 10;
      fillEllipse(ctx, fx, fy, 6, 6, i % 2 ? "#3f8a6c" : "#4fa582");
      if (i % 2 === 0) fillEllipse(ctx, fx + 2, fy - 4, 3, 3, i === 0 ? "#ff7ab8" : "#2de2e6");
    }
  }
}

// ---------------------------------------------------------------------------
// Door + porch
// ---------------------------------------------------------------------------

function drawPorchFrame(ctx: Ctx, t: number, th: ExtTheme, snow: boolean, windy: boolean) {
  // Porch posts flank the door and reach the deck.
  for (const px of [176, 350]) {
    shapeRR(ctx, px, 446, 12, 224, 3, th.trim, th.outline, 4);
    line(ctx, px + 3, 452, px + 3, 662, "rgba(255, 255, 255, 0.3)", 2);
    shapeRR(ctx, px - 4, 656, 20, 12, 3, th.trim, th.outline, 4);
  }

  // Porch awning roof.
  shapeRR(ctx, 162, 426, 216, 20, 5, th.roof, th.outline, 5);
  line(ctx, 170, 431, 370, 431, th.roofHi, 3);
  if (snow) {
    shapeRR(ctx, 162, 416, 216, 15, 7, "#f4f9ff", "#9fb6d8", 3);
    // Snow lumps + icicles under the awning lip.
    for (const lx of [184, 222, 264, 306, 344]) fillEllipse(ctx, lx, 418, 12, 5, "#ffffff");
    for (let i = 0; i < 6; i++) icicle(ctx, 176 + i * 36, 446, 7 + ((i * 4) % 9));
  }

  // Wind flag on the right post.
  const fx = 362;
  const fy = 444;
  line(ctx, fx, fy, fx + 6, fy - 26, th.outline, 5);
  line(ctx, fx, fy, fx + 6, fy - 26, th.fence, 2);
  const segs = 4;
  const amp = windy ? 8 : 2.5;
  const speed = windy ? 9 : 2.4;
  for (let i = 0; i < segs; i++) {
    const x0 = fx + 5 + i * 13;
    const y0 = fy - 25 + Math.sin(t * speed + i * 1.1) * amp * (i / segs + 0.25);
    const x1 = x0 + 14;
    const y1 = fy - 25 + Math.sin(t * speed + (i + 1) * 1.1) * amp * ((i + 1) / segs + 0.25);
    ctx.beginPath();
    ctx.moveTo(x0, y0 - 8);
    ctx.lineTo(x1, y1 - 7);
    ctx.lineTo(x1, y1 + 5);
    ctx.lineTo(x0, y0 + 6);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? "#ff3d81" : "#ffd166";
    ctx.fill();
    ctx.strokeStyle = th.outline;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = "round";
    ctx.stroke();
  }
}

function drawDoor(
  ctx: Ctx,
  t: number,
  weather: WeatherPreset,
  th: ExtTheme,
  open: number,
  beforeDoor?: (ctx: Ctx) => void,
) {
  const D = HOUSE_DOOR;
  // Door casing.
  shapeRR(ctx, D.x - 10, D.y - 10, D.w + 20, D.h + 12, 5, th.trim, th.outline, 5);
  line(ctx, D.x - 5, D.y - 5, D.x - 5, D.y + D.h, "rgba(255, 255, 255, 0.3)", 2);

  // Warm interior visible while the door is open (or behind the callback).
  ctx.save();
  ctx.beginPath();
  ctx.rect(D.x, D.y, D.w, D.h);
  ctx.clip();
  const g = ctx.createLinearGradient(0, D.y, 0, D.y + D.h);
  g.addColorStop(0, "#3a2426");
  g.addColorStop(0.45, "#9a6036");
  g.addColorStop(1, "#ffcf80");
  ctx.fillStyle = g;
  ctx.fillRect(D.x, D.y, D.w, D.h);
  const glow = ctx.createRadialGradient(D.x + D.w / 2, D.y + D.h * 0.44, 4, D.x + D.w / 2, D.y + D.h * 0.44, 110);
  glow.addColorStop(0, "rgba(255, 236, 180, 0.92)");
  glow.addColorStop(0.5, "rgba(255, 196, 110, 0.45)");
  glow.addColorStop(1, "rgba(255, 180, 90, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(D.x, D.y, D.w, D.h);
  // Floor boards in perspective.
  ctx.save();
  ctx.globalAlpha = 0.34;
  for (let i = 0; i < 4; i++) {
    line(ctx, D.x + 8 + i * 22, D.y + D.h - 28, D.x - 12 + i * 36, D.y + D.h, "#5a2f22", 3);
  }
  ctx.restore();
  // A tiny hallway ceiling light.
  fillEllipse(ctx, D.x + D.w / 2, D.y + 26, 9, 5, "rgba(255, 240, 196, 0.85)");
  if (beforeDoor) beforeDoor(ctx);
  ctx.restore();

  // Door leaf: hinge on the left, width shrinks as it swings open.
  const k = Math.max(0.07, Math.cos((open * Math.PI) / 2));
  const lw = D.w * k;
  const lx = D.x;
  const ly = D.y;
  const lh = D.h;

  ctx.save();
  ctx.beginPath();
  ctx.rect(lx, ly, lw, lh);
  ctx.clip();
  // Base slab (drawn at full width inside the clip, so panels scale with the leaf).
  shapeRR(ctx, lx, ly - 8, D.w, lh + 16, 3, th.door, th.outline, 6);
  // Wood tone strip + inner shade on the hinge side.
  ctx.fillStyle = th.doorShade;
  ctx.fillRect(lx, ly, 10, lh);
  ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
  ctx.fillRect(lx + 14, ly + 10, D.w - 28, 6);

  // Recessed panels.
  for (const [py, ph] of [
    [ly + 20, 68],
    [ly + 108, 82],
  ] as const) {
    shapeRR(ctx, lx + 14, py, D.w - 28, ph, 5, th.doorLight, th.outline, 4);
    shapeRR(ctx, lx + 20, py + 6, D.w - 40, ph - 12, 4, th.door, th.doorShade, 3);
  }

  // Seasonal wreath (only when the leaf is wide enough to read).
  if (k > 0.42) {
    const wx = lx + D.w / 2;
    const wy = ly + 54;
    ctx.save();
    ctx.strokeStyle = th.outline;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.arc(wx, wy, 18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = weather === "autumn" ? "#b5582c" : "#2f7a55";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(wx, wy, 18, 0, Math.PI * 2);
    ctx.stroke();
    // Berries / leaves.
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + 0.4;
      fillEllipse(
        ctx,
        wx + Math.cos(a) * 18,
        wy + Math.sin(a) * 18,
        3.5,
        3.5,
        weather === "autumn" ? (i % 2 ? "#ffb347" : "#ffd166") : weather === "snowy" ? "#ff4d6d" : "#ff7ab8",
      );
    }
    if (weather === "snowy") shapeEllipse(ctx, wx - 10, wy - 18, 9, 4, "#f4f9ff", "transparent", 0);
    // Bow.
    fillEllipse(ctx, wx - 5, wy + 21, 5, 4, th.doorShade);
    fillEllipse(ctx, wx + 5, wy + 21, 5, 4, th.doorShade);
    ctx.restore();
  }

  // Knob near the free edge.
  if (k > 0.24) {
    const kx = lx + D.w * k - 9;
    const ky = ly + lh * 0.54;
    fillEllipse(ctx, kx, ky, 5.5, 5.5, th.outline);
    fillEllipse(ctx, kx, ky, 3.6, 3.6, th.knob);
    fillEllipse(ctx, kx - 1.2, ky - 1.2, 1.4, 1.4, "#fff6d0");
  }
  ctx.restore();

  // Hinge edge highlight + edge thickness when nearly shut.
  line(ctx, lx + lw - 1.5, ly + 4, lx + lw - 1.5, ly + lh - 4, th.outline, 3);
  if (open < 0.25) {
    line(ctx, lx + 3, ly + 6, lx + 3, ly + lh - 6, "rgba(255, 255, 255, 0.12)", 2);
  }
}

function drawPorchFloor(ctx: Ctx, th: ExtTheme, snow: boolean) {
  shapeRR(ctx, 168, 666, 204, 14, 4, th.deck, th.outline, 4);
  line(ctx, 176, 670, 364, 670, th.deckHi, 3);
  shapeRR(ctx, 194, 680, 152, 14, 3, th.deck, th.outline, 4);
  shapeRR(ctx, 212, 694, 116, 13, 3, th.deck, th.outline, 4);

  // Doormat.
  shapeRR(ctx, 238, 670, 64, 9, 2, "#7a3d4a", th.outline, 2.5);
  line(ctx, 246, 674.5, 294, 674.5, "#ffd166", 2);

  if (snow) {
    shapeRR(ctx, 192, 676, 62, 7, 3.5, "#f4f9ff", "#9fb6d8", 2.5);
    shapeRR(ctx, 292, 677, 54, 6, 3, "#f4f9ff", "#9fb6d8", 2.5);
    shapeRR(ctx, 208, 690, 42, 6, 3, "#f4f9ff", "#9fb6d8", 2.5);
    shapeRR(ctx, 292, 691, 34, 6, 3, "#f4f9ff", "#9fb6d8", 2.5);
  }
}

function drawSconce(ctx: Ctx, t: number, th: ExtTheme, lightsOn: boolean) {
  const x = 331;
  const y = 490;
  // Backplate + arm.
  shapeRR(ctx, x - 6, y + 8, 12, 24, 3, th.trim, th.outline, 3);
  line(ctx, x, y + 14, x - 10, y + 6, th.outline, 6);
  line(ctx, x, y + 14, x - 10, y + 6, th.trim, 3);
  // Lantern shade.
  shapeRR(ctx, x - 19, y - 10, 18, 20, 4, th.outline, th.outline, 4);
  if (lightsOn) {
    const flicker = 0.86 + 0.14 * Math.sin(t * 11) * Math.sin(t * 3.3);
    const g = ctx.createLinearGradient(0, y - 8, 0, y + 8);
    g.addColorStop(0, "#fff8d6");
    g.addColorStop(1, "#ffb955");
    ctx.fillStyle = g;
    ctx.globalAlpha = flicker;
    ctx.fillRect(x - 16, y - 7, 12, 14);
    ctx.globalAlpha = 1;
    fillEllipse(ctx, x - 10, y, 3, 5, "#ffffff");
  } else {
    ctx.fillStyle = "#2c3348";
    ctx.fillRect(x - 16, y - 7, 12, 14);
  }
  // Little roof cap.
  shapeRR(ctx, x - 22, y - 15, 24, 6, 2, th.roofShade, th.outline, 2.5);
  // Soft halo.
  if (lightsOn) {
    const halo = ctx.createRadialGradient(x - 10, y, 2, x - 10, y, 42);
    halo.addColorStop(0, "rgba(255, 224, 150, 0.4)");
    halo.addColorStop(1, "rgba(255, 224, 150, 0)");
    ctx.fillStyle = halo;
    ctx.fillRect(x - 54, y - 44, 88, 88);
  }
}

// ---------------------------------------------------------------------------
// Yard props
// ---------------------------------------------------------------------------

function drawBush(
  ctx: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  th: ExtTheme,
  t: number,
  weather: WeatherPreset,
  seed: number,
) {
  const sway = weather === "windy" ? Math.sin(t * 3 + seed) * 2.5 + 2 : 0;
  const blobs: Array<[number, number, number, number]> = [
    [x - rx * 0.55 + sway * 0.3, y - ry * 0.35, rx * 0.55, ry * 0.72],
    [x + rx * 0.5 + sway * 0.6, y - ry * 0.4, rx * 0.58, ry * 0.76],
    [x + sway * 0.5, y - ry * 0.68, rx * 0.62, ry * 0.8],
    [x - rx * 0.1 + sway * 0.7, y - ry * 0.2, rx * 0.62, ry * 0.55],
  ];
  blobs.forEach(([bx, by, brx, bry], i) => {
    shapeEllipse(ctx, bx, by, brx, bry, i === 2 ? th.bushHi : th.bush, th.outline, 4);
  });
  fillEllipse(ctx, x - rx * 0.2, y - ry * 0.9, rx * 0.26, ry * 0.22, th.bushHi);

  if (weather === "snowy") {
    shapeEllipse(ctx, x - rx * 0.5 + sway * 0.3, y - ry * 0.92, rx * 0.42, ry * 0.25, "#f4f9ff", "#9fb6d8", 2.5);
    shapeEllipse(ctx, x + rx * 0.42 + sway * 0.6, y - ry * 0.86, rx * 0.4, ry * 0.25, "#f4f9ff", "#9fb6d8", 2.5);
    shapeEllipse(ctx, x + 2, y - ry * 1.28, rx * 0.36, ry * 0.24, "#f4f9ff", "#9fb6d8", 2.5);
  } else if (weather === "autumn") {
    for (let i = 0; i < 6; i++) {
      const fx = x - rx * 0.7 + i * rx * 0.28;
      const fy = y - ry * 0.5 - (i % 2) * 10;
      fillEllipse(ctx, fx, fy, 3.4, 3.4, i % 2 ? "#ffb347" : "#e0632a");
    }
  }
}

function drawFence(ctx: Ctx, th: ExtTheme, snow: boolean) {
  const spans: Array<[number, number]> = [
    [-6, 148],
    [400, 546],
  ];
  // Rails.
  for (const [x0, x1] of spans) {
    shapeRR(ctx, x0, 730, x1 - x0, 9, 2, th.fenceShade, th.outline, 3);
    shapeRR(ctx, x0, 756, x1 - x0, 9, 2, th.fenceShade, th.outline, 3);
  }
  // Pickets.
  for (const [x0, x1] of spans) {
    for (let x = x0 + 6; x < x1 - 6; x += 18) {
      const top = 712 + ((x / 18) % 3) * 2;
      ctx.beginPath();
      ctx.moveTo(x, top + 6);
      ctx.lineTo(x + 6, top);
      ctx.lineTo(x + 12, top + 6);
      ctx.lineTo(x + 12, 778);
      ctx.lineTo(x, 778);
      ctx.closePath();
      ctx.fillStyle = th.fence;
      ctx.fill();
      ctx.strokeStyle = th.outline;
      ctx.lineWidth = 3;
      ctx.lineJoin = "round";
      ctx.stroke();
      line(ctx, x + 3, top + 10, x + 3, 772, th.fenceShade, 2);
      if (snow) shapeRR(ctx, x - 2, top - 3, 16, 7, 3.5, "#f4f9ff", "#9fb6d8", 2);
    }
  }
  if (snow) {
    shapeEllipse(ctx, 46, 780, 62, 12, "#eaf4ff", "#a8bedf", 3);
    shapeEllipse(ctx, 492, 782, 66, 12, "#eaf4ff", "#a8bedf", 3);
  }
}

function drawMailbox(ctx: Ctx, th: ExtTheme, snow: boolean) {
  const x = 442;
  // Post.
  shapeRR(ctx, x - 6, 692, 12, 62, 3, th.fenceShade, th.outline, 4);
  shapeRR(ctx, x - 12, 750, 24, 8, 3, th.fenceShade, th.outline, 3);
  // Box body + rounded top.
  shapeRR(ctx, x - 24, 686, 48, 22, 6, th.mail, th.outline, 4);
  shapeEllipse(ctx, x, 688, 24, 15, th.mail, th.outline, 4);
  ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
  fillEllipse(ctx, x - 6, 681, 12, 4, "rgba(255, 255, 255, 0.16)");
  // Red flag.
  line(ctx, x + 20, 704, x + 20, 678, th.outline, 4);
  shapeRR(ctx, x + 20, 678, 14, 10, 2, "#e63950", th.outline, 2.5);
  // Little envelope peeking.
  shapeRR(ctx, x - 17, 699, 22, 13, 2, "#f6efe2", th.outline, 2.5);
  line(ctx, x - 17, 700, x - 6, 706, "#b9a58f", 2);
  line(ctx, x + 5, 700, x - 6, 706, "#b9a58f", 2);
  if (snow) shapeRR(ctx, x - 26, 674, 52, 10, 5, "#f4f9ff", "#9fb6d8", 3);
}

function drawPumpkins(ctx: Ctx) {
  const pumpkins: Array<[number, number, number]> = [
    [150, 694, 1],
    [400, 696, 0.85],
    [238, 698, 0.7],
  ];
  for (const [x, y, s] of pumpkins) {
    const rx = 22 * s;
    const ry = 17 * s;
    shapeEllipse(ctx, x - rx * 0.42, y, rx * 0.62, ry, "#d96522", "#2a1410", 4);
    shapeEllipse(ctx, x + rx * 0.42, y, rx * 0.62, ry, "#e87828", "#2a1410", 4);
    shapeEllipse(ctx, x, y, rx * 0.52, ry, "#f28c2e", "#2a1410", 4);
    line(ctx, x, y - ry, x + 2, y - ry - 9 * s, "#4a6b3a", 4);
    line(ctx, x, y - ry, x + 2, y - ry - 9 * s, "#2a1410", 1.5);
    ctx.save();
    ctx.globalAlpha = 0.5;
    line(ctx, x - rx * 0.25, y - ry * 0.5, x - rx * 0.25, y + ry * 0.4, "#ffd08a", 2);
    ctx.restore();
  }
}

function drawSnowman(ctx: Ctx, x: number, y: number, th: ExtTheme, t: number) {
  // Shadow.
  ctx.save();
  ctx.globalAlpha = 0.25;
  fillEllipse(ctx, x, y + 2, 46, 11, "#0b152a");
  ctx.restore();
  // Snow mound.
  shapeEllipse(ctx, x, y, 48, 14, "#eef7ff", "#a8bedf", 3);
  // Body + head.
  shapeEllipse(ctx, x, y - 26, 30, 28, "#f8fcff", "#9fb6d8", 4);
  shapeEllipse(ctx, x, y - 66, 22, 21, "#f8fcff", "#9fb6d8", 4);
  // Stick arms.
  line(ctx, x - 27, y - 38, x - 48, y - 54, "#5a3a2a", 4);
  line(ctx, x - 42, y - 50, x - 50, y - 44, "#5a3a2a", 3);
  line(ctx, x + 27, y - 38, x + 48, y - 56 + Math.sin(t * 2) * 2, "#5a3a2a", 4);
  // Scarf.
  shapeRR(ctx, x - 21, y - 51, 42, 9, 4, "#e63950", th.outline, 3);
  shapeRR(ctx, x + 8, y - 46, 10, 20, 3, "#e63950", th.outline, 3);
  // Face.
  fillEllipse(ctx, x - 8, y - 70, 3, 3.5, "#1b1426");
  fillEllipse(ctx, x + 8, y - 70, 3, 3.5, "#1b1426");
  ctx.beginPath();
  ctx.moveTo(x, y - 65);
  ctx.lineTo(x + 16, y - 61);
  ctx.lineTo(x, y - 58);
  ctx.closePath();
  ctx.fillStyle = "#ff9f1c";
  ctx.fill();
  ctx.strokeStyle = "#7a3d12";
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let i = 0; i < 3; i++) fillEllipse(ctx, x - 2, y - 36 + i * 10, 3, 3, "#1b1426");
  // Bucket hat.
  shapeRR(ctx, x - 16, y - 94, 32, 16, 3, "#3d4e6e", th.outline, 4);
  shapeRR(ctx, x - 22, y - 82, 44, 7, 3, "#52678c", th.outline, 3);
  // Snow dab on the hat.
  shapeEllipse(ctx, x - 4, y - 95, 10, 4, "#f4f9ff", "#9fb6d8", 2);
}

function drawPath(ctx: Ctx, t: number, weather: WeatherPreset, th: ExtTheme) {
  const top = 704;
  const g = ctx.createLinearGradient(0, top, 0, H);
  g.addColorStop(0, th.pathTop);
  g.addColorStop(1, th.pathBottom);
  ctx.beginPath();
  ctx.moveTo(226, top);
  ctx.lineTo(314, top);
  ctx.lineTo(402, H);
  ctx.lineTo(138, H);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = th.outline;
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";
  ctx.stroke();

  // Stone slabs.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(226, top);
  ctx.lineTo(314, top);
  ctx.lineTo(402, H);
  ctx.lineTo(138, H);
  ctx.closePath();
  ctx.clip();

  const joints = [724, 750, 782, 820, 864, 912];
  joints.forEach((y, r) => {
    line(ctx, 100, y, 450, y, th.pathJoint, 3);
    const u = (y - top) / (H - top);
    const left = 226 - 88 * u;
    const right = 314 + 88 * u;
    const cols = 3;
    for (let c = 1; c < cols; c++) {
      const px = left + ((right - left) * (c + (r % 2 ? 0.22 : -0.18))) / cols;
      line(ctx, px, y, px - (c - 1) * 6, joints[r + 1] ?? H, "rgba(0, 0, 0, 0.22)", 2.5);
    }
  });
  // Soft stone highlights.
  ctx.globalAlpha = 0.22;
  for (let i = 0; i < 8; i++) {
    const y = 716 + i * 28 + (i % 2) * 8;
    const u = (y - top) / (H - top);
    const cx = 270 + Math.sin(i * 2.1) * 52 * u;
    fillEllipse(ctx, cx, y, 20 + i * 2.2, 5, th.stoneHi);
  }
  ctx.globalAlpha = 1;

  if (weather === "snowy") {
    // Snow pushed to the edges + a few footprints down the middle.
    for (let i = 0; i < 9; i++) {
      const u = (i + 0.4) / 9;
      const y = top + u * (H - top);
      const left = 226 - 88 * u;
      const right = 314 + 88 * u;
      const ew = 16 + u * 26;
      shapeEllipse(ctx, left + ew * 0.4, y, ew, 9 + u * 5, "#eef7ff", "#a8bedf", 2.5);
      shapeEllipse(ctx, right - ew * 0.42, y + 8, ew, 10 + u * 5, "#eef7ff", "#a8bedf", 2.5);
    }
    for (let i = 0; i < 8; i++) {
      const u = (i + 0.6) / 8;
      const y = top + u * (H - top);
      const dir = i % 2 ? 1 : -1;
      fillEllipse(ctx, 270 + dir * (8 + u * 12), y, 5 + u * 4, 3 + u * 2, "rgba(92, 122, 170, 0.42)");
    }
  } else if (weather === "autumn") {
    drawLeafLitter(ctx, t, { x: 190, y: 708, w: 160, h: 252 }, 34, 7);
    // Side drift of raked leaves.
    for (const [cx, cy, rx, ry] of [
      [186, 880, 38, 16],
      [370, 828, 30, 13],
    ] as const) {
      shapeEllipse(ctx, cx, cy, rx, ry, "#b5582c", th.outline, 3.5);
      for (let i = 0; i < 6; i++) {
        fillEllipse(ctx, cx - rx * 0.6 + i * rx * 0.24, cy - 4 + (i % 2) * 4, 5, 3.5, AUTUMN_CANOPY[i % AUTUMN_CANOPY.length]);
      }
    }
  } else if (weather === "windy") {
    drawLeaves(ctx, t, { x: 140, y: 700, w: 260, h: 260 }, 4, { wind: 20, swirl: 10, size: 0.8 });
  } else {
    // A few crisp highlights on clear nights.
    ctx.save();
    ctx.globalAlpha = 0.16;
    for (let i = 0; i < 6; i++) {
      const y = 744 + i * 34;
      const u = (y - top) / (H - top);
      fillEllipse(ctx, 270 + (i % 2 ? 30 : -34) * u, y, 26 + u * 16, 4, "#bfe4ff");
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawFireflies(ctx: Ctx, t: number) {
  for (let i = 0; i < 9; i++) {
    const cx = 50 + hash(i * 7.1) * 440;
    const cy = 720 + hash(i * 3.7) * 140;
    const x = cx + Math.sin(t * 0.8 + i * 2.1) * 15;
    const y = cy + Math.cos(t * 0.6 + i * 1.3) * 10;
    const a = 0.25 + 0.55 * Math.abs(Math.sin(t * (1.2 + hash(i) * 1.4) + i));
    ctx.save();
    ctx.globalAlpha = a;
    fillEllipse(ctx, x, y, 7, 7, "rgba(210, 255, 140, 0.22)");
    fillEllipse(ctx, x, y, 2.6, 2.6, "#d8ff8a");
    ctx.restore();
  }
}
