import { clamp, fillEllipse, hash, line, shapeEllipse, shapeRR, type Ctx } from "../engine/draw";
import { drawLeafLitter, drawLeaves, drawWeather, type WeatherPreset } from "../engine/weather";

/**
 * Landscape (960x540) recomposition of the seasonal house exterior: a wide
 * front yard with the house centred, trees flanking both sides, fence runs,
 * mailbox, seasonal props and the outward-swinging front door.
 *
 * Door geometry, ground line and actor placement for 16:9 live here so the
 * door intro/outro shots, gallery and manifest can key off one source.
 */
export const EXT_W = 960;
export const EXT_H = 540;

/** The clickable doorway rectangle in landscape exterior world coordinates. */
export const HOUSE_DOOR_LANDSCAPE = { x: 446, y: 316, w: 68, h: 134 } as const;

/** Suggested standing lines for the landscape exterior. */
export const EXTERIOR_LANDSCAPE_LAYOUT = {
  floorY: 452,
  /** Mini presenter waving inside the doorway (clipped to the door rect). */
  doorway: { x: 480, y: 451, scale: 0.28 },
} as const;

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

const W = EXT_W;
const H = EXT_H;
const CX = 480;

const AUTUMN_CANOPY = ["#e0632a", "#f08c2e", "#c9412c", "#f2b33d", "#a83b24", "#ffb347"];

export interface ExtTheme {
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

export function drawHouseExteriorLandscape(ctx: Ctx, t: number, opts: HouseExteriorOptions) {
  const weather = opts.weather;
  const th = THEMES[weather];
  const door = clamp(opts.door ?? 0);
  const lightsOn = opts.lightsOn ?? true;
  const snow = weather === "snowy";
  const wind = weather === "windy";
  const autumn = weather === "autumn";

  drawSky(ctx, th);
  drawStars(ctx, t, weather);
  drawCelestial(ctx, t, weather, th);
  drawClouds(ctx, t, weather, th);
  drawHills(ctx, th);
  drawLawn(ctx, t, weather, th, autumn);
  drawTree(ctx, 100, 476, 330, 1, -1, th, t, weather);
  drawTree(ctx, 866, 464, 288, 2, 1, th, t, weather);

  drawChimney(ctx, t, th, snow, wind);
  drawHouseBody(ctx, th);
  drawRoof(ctx, t, th, snow, wind);
  drawAtticWindow(ctx, CX, 148, 21, lightsOn, th, snow);
  drawWarmWindow(ctx, 326, 326, 68, 78, th, snow, autumn, lightsOn, t);
  drawWarmWindow(ctx, 566, 326, 68, 78, th, snow, autumn, lightsOn, t);

  drawPorchFrame(ctx, t, th, snow, wind);
  drawDoor(ctx, t, weather, th, door, opts.beforeDoor);

  drawPorchFloor(ctx, th, snow);
  drawSconce(ctx, t, th, lightsOn);
  drawBush(ctx, 296, 458, 34, 23, th, t, weather, 1);
  drawBush(ctx, 664, 458, 36, 24, th, t, weather, 2);
  drawFence(ctx, th, snow);
  drawMailbox(ctx, 760, 494, th, snow);
  if (autumn) drawPumpkins(ctx);
  if (snow) drawSnowman(ctx, 166, 484, th, t);
  drawPath(ctx, t, weather, th);

  // Warm pool from the porch light + a cool wash from the moon / sunset.
  ctx.save();
  const warm = ctx.createRadialGradient(CX, 356, 2, CX, 356, 170);
  warm.addColorStop(0, lightsOn ? "rgba(255, 214, 130, 0.3)" : "rgba(255, 214, 130, 0.04)");
  warm.addColorStop(0.45, lightsOn ? "rgba(255, 180, 90, 0.11)" : "rgba(255, 180, 90, 0.02)");
  warm.addColorStop(1, "rgba(255, 180, 90, 0)");
  ctx.fillStyle = warm;
  ctx.fillRect(300, 190, 360, 330);
  if (autumn) {
    const sunset = ctx.createLinearGradient(0, 150, 0, 420);
    sunset.addColorStop(0, "rgba(255, 150, 90, 0)");
    sunset.addColorStop(1, "rgba(255, 130, 70, 0.15)");
    ctx.fillStyle = sunset;
    ctx.fillRect(0, 150, W, 270);
  }
  ctx.restore();

  // Seasonal sparkle: fireflies on clear nights, plus weather everywhere.
  if (weather === "clear-night") drawFireflies(ctx, t);
  drawWeather(ctx, weather, t, { x: 0, y: 0, w: W, h: H }, 1);
}

// ---------------------------------------------------------------------------
// Sky
// ---------------------------------------------------------------------------

function drawSky(ctx: Ctx, th: ExtTheme) {
  const g = ctx.createLinearGradient(0, 0, 0, 380);
  g.addColorStop(0, th.sky[0]);
  g.addColorStop(0.55, th.sky[1]);
  g.addColorStop(1, th.sky[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 380);
}

function drawStars(ctx: Ctx, t: number, weather: WeatherPreset) {
  const density = weather === "clear-night" ? 150 : weather === "autumn" ? 40 : 48;
  const strength = weather === "clear-night" ? 0.85 : weather === "snowy" ? 0.45 : 0.4;
  for (let i = 0; i < density; i++) {
    const x = hash(i * 3.1 + 1) * W;
    const y = hash(i * 7.3 + 5) * 230;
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
    const sx = 148;
    const sy = 152;
    const glow = ctx.createRadialGradient(sx, sy, 8, sx, sy, 190);
    glow.addColorStop(0, "rgba(255, 226, 150, 0.62)");
    glow.addColorStop(0.35, "rgba(255, 160, 90, 0.3)");
    glow.addColorStop(1, "rgba(255, 130, 80, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(sx - 194, sy - 194, 388, 388);
    fillEllipse(ctx, sx, sy, 36, 36, "#ffe0a0");
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = "#ff9f5a";
    for (let i = -2; i <= 2; i++) ctx.fillRect(sx - 36, sy + i * 12 + Math.sin(t + i) * 2, 72, 4);
    ctx.restore();
    return;
  }

  const mx = weather === "clear-night" ? 812 : 800;
  const my = weather === "clear-night" ? 76 : 66;
  const mr = weather === "windy" ? 21 : 26;
  const glow = ctx.createRadialGradient(mx, my, 6, mx, my, mr * 3.8);
  glow.addColorStop(0, "rgba(255, 246, 210, 0.42)");
  glow.addColorStop(1, "rgba(255, 246, 210, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(mx - mr * 4, my - mr * 4, mr * 8, mr * 8);
  fillEllipse(ctx, mx, my, mr, mr, "#fff4cf");
  ctx.save();
  ctx.globalAlpha = 0.36;
  fillEllipse(ctx, mx - 9, my - 6, 5, 5, "#e2cfa0");
  fillEllipse(ctx, mx + 10, my + 5, 7, 6, "#e2cfa0");
  fillEllipse(ctx, mx - 4, my + 12, 3.5, 3.5, "#e2cfa0");
  ctx.restore();
  // Thin cloud wisps crossing the moon in bad weather.
  if (weather === "windy" || weather === "snowy") {
    ctx.save();
    ctx.globalAlpha = 0.42;
    const drift = ((t * 34) % 120) - 60;
    fillEllipse(ctx, mx + drift * 0.4 - 8, my + 9, 54, 7, th.cloud);
    fillEllipse(ctx, mx - drift * 0.2 + 12, my - 12, 40, 6, th.cloud);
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

function drawClouds(ctx: Ctx, t: number, weather: WeatherPreset, th: ExtTheme) {
  if (weather === "clear-night") {
    ctx.save();
    ctx.globalAlpha = 0.1;
    for (let i = 0; i < 3; i++) {
      const x = ((i * 380 + t * 5) % 1180) - 110;
      cloudPuff(ctx, x, 120 + i * 46, 140, 17, th.cloud);
    }
    ctx.restore();
    return;
  }
  if (weather === "snowy") {
    for (let i = 0; i < 8; i++) {
      const x = ((hash(i * 3.2) * 1100 + t * (6 + (i % 4) * 2.5)) % 1320) - 160;
      const y = 34 + hash(i * 5.4) * 130;
      const w = 130 + hash(i * 7.7) * 120;
      ctx.save();
      ctx.globalAlpha = 0.3 + hash(i * 2.2) * 0.16;
      cloudPuff(ctx, x, y, w, 20 + hash(i) * 12, th.cloud);
      ctx.restore();
    }
    return;
  }
  if (weather === "windy") {
    for (let i = 0; i < 11; i++) {
      const speed = 90 + i * 24;
      const x = ((hash(i * 4.1) * 1300 + t * speed) % 1360) - 170;
      const y = 26 + hash(i * 6.7) * 190;
      const w = 120 + hash(i * 2.9) * 150;
      ctx.save();
      ctx.globalAlpha = 0.26 + hash(i * 3.3) * 0.2;
      cloudPuff(ctx, x, y, w, 9 + hash(i) * 9, th.cloud);
      ctx.restore();
    }
    return;
  }
  // Autumn: a few slow warm clouds catching the sunset.
  for (let i = 0; i < 5; i++) {
    const x = ((hash(i * 3.7) * 1100 + t * (5 + i * 2)) % 1180) - 120;
    const y = 54 + i * 34 + hash(i) * 16;
    ctx.save();
    ctx.globalAlpha = 0.28;
    cloudPuff(ctx, x, y, 160 + hash(i) * 70, 16, th.cloud);
    ctx.restore();
  }
}

function drawHills(ctx: Ctx, th: ExtTheme) {
  ctx.fillStyle = th.hill;
  ctx.beginPath();
  ctx.moveTo(0, 344);
  ctx.quadraticCurveTo(110, 276, 236, 322);
  ctx.quadraticCurveTo(370, 258, 520, 318);
  ctx.quadraticCurveTo(660, 266, 790, 326);
  ctx.quadraticCurveTo(890, 286, 960, 330);
  ctx.lineTo(960, 385);
  ctx.lineTo(0, 385);
  ctx.closePath();
  ctx.fill();
}

function drawLawn(ctx: Ctx, t: number, weather: WeatherPreset, th: ExtTheme, autumn: boolean) {
  const g = ctx.createLinearGradient(0, 336, 0, H);
  g.addColorStop(0, th.groundTop);
  g.addColorStop(1, th.groundBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 336, W, H - 336);

  if (weather === "snowy") {
    // Soft blue drift shadows in the snowfield.
    ctx.save();
    ctx.globalAlpha = 0.35;
    fillEllipse(ctx, 90, 472, 190, 22, "#7f9bc8");
    fillEllipse(ctx, 850, 506, 200, 20, "#7f9bc8");
    fillEllipse(ctx, 300, 528, 240, 16, "#9bb6dc");
    fillEllipse(ctx, 680, 534, 240, 16, "#9bb6dc");
    ctx.restore();
  } else if (autumn) {
    drawLeafLitter(ctx, t, { x: 0, y: 388, w: 300, h: 152 }, 34, 5);
    drawLeafLitter(ctx, t, { x: 660, y: 388, w: 300, h: 152 }, 34, 9);
    drawLeafLitter(ctx, t, { x: 300, y: 470, w: 360, h: 70 }, 14, 3);
  } else {
    // Sparse grass dabs.
    ctx.save();
    ctx.globalAlpha = 0.35;
    for (let i = 0; i < 60; i++) {
      const x = hash(i * 5.3) * W;
      const y = 392 + hash(i * 9.1) * 140;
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
    shapeEllipse(ctx, x + 2, baseY + 2, 38, 13, "#eaf4ff", "#a8bedf", 3);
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
    fillEllipse(ctx, cx - 5, cy - 4, 8, 5, th.bushHi);
  }
}

// ---------------------------------------------------------------------------
// House
// ---------------------------------------------------------------------------

function drawChimney(ctx: Ctx, t: number, th: ExtTheme, snow: boolean, windy: boolean) {
  // Smoke first so it rises behind the roof.
  for (let i = 0; i < 7; i++) {
    const age = ((t * (windy ? 0.42 : 0.3) + i / 7) % 1 + 1) % 1;
    const drift = windy ? age * 130 : Math.sin(age * 4 + i) * 14 + age * 14;
    const sx = 590 + drift;
    const sy = 44 - age * (windy ? 36 : 84);
    const r = 5 + age * (windy ? 9 : 13);
    ctx.save();
    ctx.globalAlpha = (1 - age) * (windy ? 0.3 : 0.38);
    shapeEllipse(ctx, sx, sy, r * 1.25, r, th.smoke, "transparent", 0);
    ctx.restore();
  }

  shapeRR(ctx, 572, 66, 36, 186, 3, th.brick, th.outline, 5);
  ctx.save();
  ctx.globalAlpha = 0.5;
  for (let y = 82; y < 168; y += 14) {
    line(ctx, 574, y, 606, y, th.brickShade, 2);
    for (let x = 582 + ((y / 14) % 2) * 8; x < 606; x += 16) {
      line(ctx, x, y, x, y + 14, th.brickShade, 2);
    }
  }
  ctx.restore();
  shapeRR(ctx, 566, 56, 48, 14, 4, th.brickShade, th.outline, 5);
  if (snow) {
    shapeRR(ctx, 562, 48, 56, 13, 6.5, "#f2f8ff", "#9fb6d8", 3);
    fillEllipse(ctx, 572, 50, 8, 5, "#ffffff");
    fillEllipse(ctx, 606, 50, 7, 5, "#ffffff");
  }
}

function houseWallPath(ctx: Ctx) {
  ctx.beginPath();
  ctx.moveTo(288, 450);
  ctx.lineTo(288, 248);
  ctx.lineTo(480, 84);
  ctx.lineTo(672, 248);
  ctx.lineTo(672, 450);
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
  for (let y = 100; y < 450; y += 13) {
    line(ctx, 280, y, 680, y, th.wallShade, 2);
    line(ctx, 280, y + 3, 680, y + 3, "rgba(255, 255, 255, 0.05)", 1);
  }
  // Shaded left edge.
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = th.wallShade;
  ctx.fillRect(288, 84, 36, 370);
  ctx.restore();

  ctx.save();
  houseWallPath(ctx);
  ctx.strokeStyle = th.outline;
  ctx.lineWidth = 6;
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.restore();

  // Corner trim boards.
  shapeRR(ctx, 282, 248, 14, 202, 3, th.trim, th.outline, 4);
  shapeRR(ctx, 664, 248, 14, 202, 3, th.trim, th.outline, 4);

  // Foundation stones.
  for (let i = 0; i < 13; i++) {
    const x = 302 + i * 27;
    shapeRR(ctx, x, 436, 24, 14, 3, i % 2 ? th.stone : th.stoneHi, th.outline, 3);
  }
}

function drawRoof(ctx: Ctx, t: number, th: ExtTheme, snow: boolean, windy: boolean) {
  const ridge: [number, number] = [CX, 46];
  const leftOuter: [number, number] = [228, 252];
  const rightOuter: [number, number] = [732, 252];
  const leftInner: [number, number] = [258, 270];
  const rightInner: [number, number] = [702, 270];
  const ridgeInner: [number, number] = [CX, 86];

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
    for (let i = 0; i < 7; i++) {
      const u = (i + 0.7) / 7;
      const ox = ridge[0] + (outer[0] - ridge[0]) * u;
      const oy = ridge[1] + (outer[1] - ridge[1]) * u;
      line(ctx, ox, oy, ox + (outer2[0] - outer[0]) * 0.2, oy + 18, th.roofShade, 3);
      for (let k = 0; k < 6; k++) {
        const px = ox + k * 36 + (i % 2) * 18;
        line(ctx, px, oy, px, oy + 13, th.roofShade, 2);
      }
    }
    // Ridge highlight.
    line(ctx, ridge[0], ridge[1], outer[0] + (outer2[0] - outer[0]) * 0.4, outer[1] + 14, th.roofHi, 3);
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
  line(ctx, CX, ridge[1], CX - 18, ridge[1] + 18, th.roofHi, 4);
  line(ctx, CX, ridge[1], CX + 18, ridge[1] + 18, th.roofHi, 4);

  if (snow) {
    // Thick snow blanket along both slopes.
    const fillSnow = (outer: [number, number], flip: boolean) => {
      ctx.beginPath();
      ctx.moveTo(CX, ridge[1] - 14);
      ctx.lineTo(outer[0] + (flip ? 2 : -2), outer[1] - 4);
      ctx.lineTo(outer[0] + (flip ? -10 : 10), outer[1] + 14);
      ctx.lineTo(CX, ridge[1] + 16);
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
    for (const [u, rx, ry] of [
      [0.28, 20, 12],
      [0.55, 22, 12],
      [0.82, 24, 14],
    ] as const) {
      for (const outer of [leftOuter, rightOuter]) {
        const px = CX + (outer[0] - CX) * u;
        const py = ridge[1] + (outer[1] - ridge[1]) * u;
        shapeEllipse(ctx, px, py - 2, rx, ry, "#f4f9ff", "#a9bfe0", 3);
      }
    }
    // Icicles under both eaves.
    for (let i = 0; i < 9; i++) {
      icicle(ctx, 240 + i * 15, 266 + (i % 3) * 2, 7 + ((i * 7 + 3) % 11));
      icicle(ctx, 600 + i * 15, 268 + ((i + 1) % 3) * 2, 7 + ((i * 5 + 1) % 10));
    }
  }

  // Weather vane at the peak.
  const poleTop = ridge[1] - 34;
  line(ctx, CX, ridge[1] - 2, CX, poleTop, th.outline, 5);
  line(ctx, CX, ridge[1] - 2, CX, poleTop, "#d8c07c", 2);
  const ang = windy ? Math.sin(t * 2.4) * 0.65 + 0.15 : Math.sin(t * 0.6) * 0.08;
  ctx.save();
  ctx.translate(CX, poleTop + 5);
  ctx.rotate(ang);
  line(ctx, -15, 0, 17, 0, th.outline, 6);
  line(ctx, -15, 0, 17, 0, "#e8cf86", 3);
  ctx.beginPath();
  ctx.moveTo(21, 0);
  ctx.lineTo(11, -6);
  ctx.lineTo(11, 6);
  ctx.closePath();
  ctx.fillStyle = "#e8cf86";
  ctx.fill();
  ctx.strokeStyle = th.outline;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.restore();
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

function drawAtticWindow(ctx: Ctx, cx: number, cy: number, r: number, lightsOn: boolean, th: ExtTheme, snow: boolean) {
  // Outer trim ring.
  fillEllipse(ctx, cx, cy, r + 7, r + 7, th.outline);
  fillEllipse(ctx, cx, cy, r + 4, r + 4, th.trim);
  if (lightsOn) {
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
    g.addColorStop(0, th.windowTop);
    g.addColorStop(1, th.windowBottom);
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = "#18203a";
  }
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = th.outline;
  ctx.lineWidth = 4;
  ctx.stroke();
  // Cross mullions.
  line(ctx, cx, cy - r + 2, cx, cy + r - 2, th.trim, 5);
  line(ctx, cx - r + 2, cy, cx + r - 2, cy, th.trim, 5);
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(cx, cy, r - 4, Math.PI * 1.1, Math.PI * 1.6);
  ctx.lineTo(cx, cy);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  if (snow) {
    shapeRR(ctx, cx - r - 4, cy - r - 9, r * 2 + 8, 10, 5, "#f4f9ff", "#9fb6d8", 3);
    fillEllipse(ctx, cx - 8, cy - r - 6, 8, 4, "#ffffff");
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
  _seed = 0,
) {
  // Frame.
  shapeRR(ctx, x - 8, y - 8, w + 16, h + 16, 5, th.trim, th.outline, 4);

  // Lit glass.
  if (lightsOn) {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, th.windowTop);
    g.addColorStop(0.55, "#ffc46e");
    g.addColorStop(1, th.windowBottom);
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = "#1a2440";
  }
  ctx.fillRect(x, y, w, h);

  // Curtains either side.
  for (const side of [-1, 1] as const) {
    const outerX = side === -1 ? x : x + w;
    const innerX = side === -1 ? x + w * 0.36 : x + w * (1 - 0.36);
    ctx.beginPath();
    ctx.moveTo(outerX, y);
    ctx.lineTo(innerX, y);
    ctx.quadraticCurveTo(innerX - side * 6, y + h * 0.5, innerX - side * 16, y + h * 0.58);
    ctx.quadraticCurveTo(outerX - side * 2, y + h * 0.82, outerX, y + h);
    ctx.closePath();
    ctx.fillStyle = th.curtain;
    ctx.fill();
    ctx.strokeStyle = th.outline;
    ctx.lineWidth = 3.5;
    ctx.lineJoin = "round";
    ctx.stroke();
    // Fold highlight + tie-back.
    line(ctx, outerX - side * 8, y + 8, outerX - side * 10, y + h * 0.52, th.curtainShade, 3);
    shapeRR(ctx, innerX - side * 18 - (side === -1 ? 0 : 0), y + h * 0.54, 14, 7, 3.5, th.knob, th.outline, 2.5);
  }

  // Warm inner glow (candle/lamp feeling).
  if (lightsOn) {
    const glow = ctx.createRadialGradient(x + w / 2, y + h * 0.55, 2, x + w / 2, y + h * 0.55, w * 0.5);
    glow.addColorStop(0, "rgba(255, 250, 220, 0.55)");
    glow.addColorStop(1, "rgba(255, 250, 220, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x, y, w, h);
    const flick = 0.85 + 0.15 * Math.sin(t * 5 + x);
    fillEllipse(ctx, x + w / 2, y + h * 0.62, 5, 8, `rgba(90, 40, 24, ${0.55 * flick})`);
    fillEllipse(ctx, x + w / 2, y + h * 0.56, 3, 4.5, `rgba(255, 240, 180, ${0.9 * flick})`);
  }

  // Mullions.
  ctx.fillStyle = th.trim;
  ctx.fillRect(x + w / 2 - 2.5, y, 5, h);
  ctx.fillRect(x, y + h / 2 - 2.5, w, 5);
  ctx.strokeStyle = "rgba(11, 13, 27, 0.55)";
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);

  // Sill.
  shapeRR(ctx, x - 12, y + h + 4, w + 24, 9, 4, th.trim, th.outline, 3.5);
  line(ctx, x - 6, y + h + 7, x + w + 6, y + h + 7, "rgba(255, 255, 255, 0.35)", 2);

  if (snow) {
    // Snow cap on the sill + tiny icicles below.
    shapeRR(ctx, x - 12, y + h + 1, w + 24, 8, 4, "#f4f9ff", "#9fb6d8", 3);
    for (const [ix, len] of [
      [x + 6, 7],
      [x + w * 0.42, 5],
      [x + w * 0.7, 8],
    ] as const) {
      icicle(ctx, ix, y + h + 12, len);
    }
  }
  if (autumn && lightsOn) {
    // Tiny pumpkin glow on the sill.
    shapeEllipse(ctx, x + w - 10, y + h - 2, 8, 6, "#f08c2e", "#2a1410", 2.5);
    line(ctx, x + w - 10, y + h - 8, x + w - 9, y + h - 12, "#4a6b3a", 2.5);
  }
}

// ---------------------------------------------------------------------------
// Door + porch
// ---------------------------------------------------------------------------

function drawPorchFrame(ctx: Ctx, t: number, th: ExtTheme, snow: boolean, windy: boolean) {
  // Porch posts flank the door and reach the deck.
  for (const px of [402, 546]) {
    shapeRR(ctx, px, 308, 12, 138, 3, th.trim, th.outline, 4);
    line(ctx, px + 3, 314, px + 3, 438, "rgba(255, 255, 255, 0.3)", 2);
    shapeRR(ctx, px - 4, 438, 20, 10, 3, th.trim, th.outline, 4);
  }

  // Porch awning roof.
  shapeRR(ctx, 386, 292, 188, 16, 5, th.roof, th.outline, 5);
  line(ctx, 394, 296, 566, 296, th.roofHi, 3);
  if (snow) {
    shapeRR(ctx, 386, 283, 188, 12, 6, "#f4f9ff", "#9fb6d8", 3);
    for (const lx of [398, 428, 458, 488, 518, 548, 566]) fillEllipse(ctx, lx, 284, 11, 4.5, "#ffffff");
    for (let i = 0; i < 6; i++) icicle(ctx, 394 + i * 31, 308, 6 + ((i * 4) % 8));
  }

  // Wind flag on the right post.
  const fx = 560;
  const fy = 312;
  line(ctx, fx, fy, fx + 5, fy - 24, th.outline, 5);
  line(ctx, fx, fy, fx + 5, fy - 24, th.fence, 2);
  const segs = 4;
  const amp = windy ? 8 : 2.5;
  const speed = windy ? 9 : 2.4;
  for (let i = 0; i < segs; i++) {
    const x0 = fx + 5 + i * 11;
    const y0 = fy - 23 + Math.sin(t * speed + i * 1.1) * amp * (i / segs + 0.25);
    const x1 = x0 + 12;
    const y1 = fy - 23 + Math.sin(t * speed + (i + 1) * 1.1) * amp * ((i + 1) / segs + 0.25);
    ctx.beginPath();
    ctx.moveTo(x0, y0 - 7);
    ctx.lineTo(x1, y1 - 6);
    ctx.lineTo(x1, y1 + 4);
    ctx.lineTo(x0, y0 + 5);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? "#ff3d81" : "#ffd166";
    ctx.fill();
    ctx.strokeStyle = th.outline;
    ctx.lineWidth = 2.2;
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
  const D = HOUSE_DOOR_LANDSCAPE;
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
  const glow = ctx.createRadialGradient(D.x + D.w / 2, D.y + D.h * 0.44, 4, D.x + D.w / 2, D.y + D.h * 0.44, 78);
  glow.addColorStop(0, "rgba(255, 236, 180, 0.92)");
  glow.addColorStop(0.5, "rgba(255, 196, 110, 0.45)");
  glow.addColorStop(1, "rgba(255, 180, 90, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(D.x, D.y, D.w, D.h);
  // Floor boards in perspective.
  ctx.save();
  ctx.globalAlpha = 0.34;
  for (let i = 0; i < 4; i++) {
    line(ctx, D.x + 8 + i * 16, D.y + D.h - 22, D.x - 8 + i * 24, D.y + D.h, "#5a2f22", 3);
  }
  ctx.restore();
  // A tiny hallway ceiling light.
  fillEllipse(ctx, D.x + D.w / 2, D.y + 18, 8, 4.5, "rgba(255, 240, 196, 0.85)");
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
  shapeRR(ctx, lx, ly - 6, D.w, lh + 12, 3, th.door, th.outline, 5);
  // Wood tone strip + inner shade on the hinge side.
  ctx.fillStyle = th.doorShade;
  ctx.fillRect(lx, ly, 8, lh);
  ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
  ctx.fillRect(lx + 11, ly + 8, D.w - 22, 5);

  // Recessed panels (relative to the leaf height).
  for (const [py, ph] of [
    [ly + 14, lh * 0.42],
    [ly + lh * 0.53, lh * 0.4],
  ] as const) {
    shapeRR(ctx, lx + 11, py, D.w - 22, ph, 4, th.doorLight, th.outline, 3.5);
    shapeRR(ctx, lx + 16, py + 5, D.w - 32, ph - 10, 3.5, th.door, th.doorShade, 2.5);
  }

  // Seasonal wreath (only when the leaf is wide enough to read).
  if (k > 0.42) {
    const wx = lx + D.w / 2;
    const wy = ly + 46;
    ctx.save();
    ctx.strokeStyle = th.outline;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(wx, wy, 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = weather === "autumn" ? "#b5582c" : "#2f7a55";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(wx, wy, 14, 0, Math.PI * 2);
    ctx.stroke();
    // Berries / leaves.
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + 0.4;
      fillEllipse(
        ctx,
        wx + Math.cos(a) * 14,
        wy + Math.sin(a) * 14,
        3,
        3,
        weather === "autumn" ? (i % 2 ? "#ffb347" : "#ffd166") : weather === "snowy" ? "#ff4d6d" : "#ff7ab8",
      );
    }
    if (weather === "snowy") shapeEllipse(ctx, wx - 8, wy - 14, 8, 3.5, "#f4f9ff", "transparent", 0);
    // Bow.
    fillEllipse(ctx, wx - 4, wy + 16, 4.5, 3.5, th.doorShade);
    fillEllipse(ctx, wx + 4, wy + 16, 4.5, 3.5, th.doorShade);
    ctx.restore();
  }

  // Knob near the free edge.
  if (k > 0.24) {
    const kx = lx + D.w * k - 8;
    const ky = ly + lh * 0.57;
    fillEllipse(ctx, kx, ky, 4.8, 4.8, th.outline);
    fillEllipse(ctx, kx, ky, 3.2, 3.2, th.knob);
    fillEllipse(ctx, kx - 1, ky - 1, 1.2, 1.2, "#fff6d0");
  }
  ctx.restore();

  // Hinge edge highlight + edge thickness when nearly shut.
  line(ctx, lx + lw - 1.5, ly + 4, lx + lw - 1.5, ly + lh - 4, th.outline, 3);
  if (open < 0.25) {
    line(ctx, lx + 3, ly + 6, lx + 3, ly + lh - 6, "rgba(255, 255, 255, 0.12)", 2);
  }
}

function drawPorchFloor(ctx: Ctx, th: ExtTheme, snow: boolean) {
  shapeRR(ctx, 392, 446, 176, 12, 4, th.deck, th.outline, 4);
  line(ctx, 400, 450, 560, 450, th.deckHi, 3);
  shapeRR(ctx, 412, 458, 136, 12, 3, th.deck, th.outline, 4);
  shapeRR(ctx, 430, 470, 100, 11, 3, th.deck, th.outline, 4);

  // Doormat.
  shapeRR(ctx, 450, 451, 60, 8, 2, "#7a3d4a", th.outline, 2.5);
  line(ctx, 458, 455, 502, 455, "#ffd166", 2);

  if (snow) {
    shapeRR(ctx, 408, 455, 56, 6, 3, "#f4f9ff", "#9fb6d8", 2.5);
    shapeRR(ctx, 494, 456, 52, 6, 3, "#f4f9ff", "#9fb6d8", 2.5);
    shapeRR(ctx, 428, 467, 40, 5, 2.5, "#f4f9ff", "#9fb6d8", 2.5);
    shapeRR(ctx, 492, 469, 34, 5, 2.5, "#f4f9ff", "#9fb6d8", 2.5);
  }
}

function drawSconce(ctx: Ctx, t: number, th: ExtTheme, lightsOn: boolean) {
  const x = 532;
  const y = 342;
  // Backplate + arm.
  shapeRR(ctx, x - 5, y + 6, 10, 20, 3, th.trim, th.outline, 3);
  line(ctx, x, y + 11, x - 9, y + 5, th.outline, 6);
  line(ctx, x, y + 11, x - 9, y + 5, th.trim, 3);
  // Lantern shade.
  shapeRR(ctx, x - 18, y - 9, 16, 18, 4, th.outline, th.outline, 3.5);
  if (lightsOn) {
    const flicker = 0.86 + 0.14 * Math.sin(t * 11) * Math.sin(t * 3.3);
    const g = ctx.createLinearGradient(0, y - 7, 0, y + 7);
    g.addColorStop(0, "#fff8d6");
    g.addColorStop(1, "#ffb955");
    ctx.fillStyle = g;
    ctx.globalAlpha = flicker;
    ctx.fillRect(x - 15, y - 6, 10, 12);
    ctx.globalAlpha = 1;
    fillEllipse(ctx, x - 10, y, 2.5, 4.5, "#ffffff");
  } else {
    ctx.fillStyle = "#2c3348";
    ctx.fillRect(x - 15, y - 6, 10, 12);
  }
  // Little roof cap.
  shapeRR(ctx, x - 21, y - 13, 22, 6, 2, th.roofShade, th.outline, 2.5);
  // Soft halo.
  if (lightsOn) {
    const halo = ctx.createRadialGradient(x - 9, y, 2, x - 9, y, 40);
    halo.addColorStop(0, "rgba(255, 224, 150, 0.4)");
    halo.addColorStop(1, "rgba(255, 224, 150, 0)");
    ctx.fillStyle = halo;
    ctx.fillRect(x - 51, y - 42, 84, 84);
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
    [-6, 218],
    [742, 966],
  ];
  // Rails.
  for (const [x0, x1] of spans) {
    shapeRR(ctx, x0, 418, x1 - x0, 8, 2, th.fenceShade, th.outline, 3);
    shapeRR(ctx, x0, 442, x1 - x0, 8, 2, th.fenceShade, th.outline, 3);
  }
  // Pickets.
  for (const [x0, x1] of spans) {
    for (let x = x0 + 6; x < x1 - 6; x += 18) {
      const top = 402 + ((x / 18) % 3) * 2;
      ctx.beginPath();
      ctx.moveTo(x, top + 6);
      ctx.lineTo(x + 6, top);
      ctx.lineTo(x + 12, top + 6);
      ctx.lineTo(x + 12, 464);
      ctx.lineTo(x, 464);
      ctx.closePath();
      ctx.fillStyle = th.fence;
      ctx.fill();
      ctx.strokeStyle = th.outline;
      ctx.lineWidth = 3;
      ctx.lineJoin = "round";
      ctx.stroke();
      line(ctx, x + 3, top + 10, x + 3, 458, th.fenceShade, 2);
      if (snow) shapeRR(ctx, x - 2, top - 3, 16, 6.5, 3, "#f4f9ff", "#9fb6d8", 2);
    }
  }
  if (snow) {
    shapeEllipse(ctx, 96, 468, 110, 11, "#eaf4ff", "#a8bedf", 3);
    shapeEllipse(ctx, 862, 468, 110, 11, "#eaf4ff", "#a8bedf", 3);
  }
}

function drawMailbox(ctx: Ctx, x: number, groundY: number, th: ExtTheme, snow: boolean) {
  // Post.
  shapeRR(ctx, x - 5, groundY - 52, 10, 52, 3, th.fenceShade, th.outline, 3.5);
  shapeRR(ctx, x - 11, groundY - 6, 22, 7, 3, th.fenceShade, th.outline, 3);
  // Box body + rounded top.
  shapeRR(ctx, x - 21, groundY - 68, 42, 20, 6, th.mail, th.outline, 4);
  shapeEllipse(ctx, x, groundY - 66, 21, 13, th.mail, th.outline, 4);
  fillEllipse(ctx, x - 5, groundY - 72, 10, 3.5, "rgba(255, 255, 255, 0.16)");
  // Red flag.
  line(ctx, x + 17, groundY - 52, x + 17, groundY - 78, th.outline, 4);
  shapeRR(ctx, x + 17, groundY - 78, 13, 9, 2, "#e63950", th.outline, 2.5);
  // Little envelope peeking.
  shapeRR(ctx, x - 14, groundY - 56, 20, 12, 2, "#f6efe2", th.outline, 2.5);
  line(ctx, x - 14, groundY - 55, x - 4, groundY - 50, "#b9a58f", 2);
  line(ctx, x + 6, groundY - 55, x - 4, groundY - 50, "#b9a58f", 2);
  if (snow) shapeRR(ctx, x - 23, groundY - 82, 46, 9, 4.5, "#f4f9ff", "#9fb6d8", 3);
}

function drawPumpkins(ctx: Ctx) {
  const pumpkins: Array<[number, number, number]> = [
    [336, 476, 0.9],
    [624, 480, 0.85],
    [592, 488, 0.6],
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
  ctx.save();
  ctx.globalAlpha = 0.25;
  fillEllipse(ctx, x, y + 2, 46, 11, "#0b152a");
  ctx.restore();
  shapeEllipse(ctx, x, y, 48, 14, "#eef7ff", "#a8bedf", 3);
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
  shapeEllipse(ctx, x - 4, y - 95, 10, 4, "#f4f9ff", "#9fb6d8", 2);
}

function drawPath(ctx: Ctx, t: number, weather: WeatherPreset, th: ExtTheme) {
  const top = 478;
  const topL = 446;
  const topR = 514;
  const botL = 378;
  const botR = 582;
  const g = ctx.createLinearGradient(0, top, 0, H);
  g.addColorStop(0, th.pathTop);
  g.addColorStop(1, th.pathBottom);
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(topL, top);
    ctx.lineTo(topR, top);
    ctx.lineTo(botR, H);
    ctx.lineTo(botL, H);
    ctx.closePath();
  };
  path();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = th.outline;
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";
  ctx.stroke();

  // Stone slabs.
  ctx.save();
  path();
  ctx.clip();
  const joints = [490, 503, 517, 531];
  joints.forEach((y, r) => {
    line(ctx, 360, y, 600, y, th.pathJoint, 3);
    const u = (y - top) / (H - top);
    const left = topL + (botL - topL) * u;
    const right = topR + (botR - topR) * u;
    const cols = 4;
    for (let c = 1; c < cols; c++) {
      const px = left + ((right - left) * (c + (r % 2 ? 0.22 : -0.18))) / cols;
      line(ctx, px, y, px + (px - CX) * 0.16, joints[r + 1] ?? H + 6, "rgba(0, 0, 0, 0.22)", 2.5);
    }
  });
  // Soft stone highlights.
  ctx.globalAlpha = 0.22;
  for (let i = 0; i < 7; i++) {
    const y = 486 + i * 9 + (i % 2) * 3;
    const u = (y - top) / (H - top);
    const cx = CX + Math.sin(i * 2.1) * 46 * u;
    fillEllipse(ctx, cx, y, 16 + i * 2.2, 3.5, th.stoneHi);
  }
  ctx.globalAlpha = 1;

  if (weather === "snowy") {
    // Snow pushed to the edges + a few footprints down the middle.
    for (let i = 0; i < 8; i++) {
      const u = (i + 0.4) / 8;
      const y = top + u * (H - top);
      const left = topL + (botL - topL) * u;
      const right = topR + (botR - topR) * u;
      const ew = 12 + u * 22;
      shapeEllipse(ctx, left + ew * 0.45, y, ew, 5 + u * 5, "#eef7ff", "#a8bedf", 2.5);
      shapeEllipse(ctx, right - ew * 0.45, y + 4, ew, 5 + u * 5, "#eef7ff", "#a8bedf", 2.5);
    }
    for (let i = 0; i < 7; i++) {
      const u = (i + 0.6) / 7;
      const y = top + u * (H - top);
      const dir = i % 2 ? 1 : -1;
      fillEllipse(ctx, CX + dir * (7 + u * 10), y, 4 + u * 4, 2.5 + u * 2, "rgba(92, 122, 170, 0.42)");
    }
  } else if (weather === "autumn") {
    drawLeafLitter(ctx, t, { x: 400, y: 478, w: 180, h: 62 }, 20, 7);
    // Side drifts of raked leaves along the path.
    for (const [cx, cy, rx, ry] of [
      [392, 512, 32, 12],
      [574, 522, 28, 11],
    ] as const) {
      shapeEllipse(ctx, cx, cy, rx, ry, "#b5582c", th.outline, 3.5);
      for (let i = 0; i < 6; i++) {
        fillEllipse(ctx, cx - rx * 0.6 + i * rx * 0.24, cy - 3 + (i % 2) * 3, 4.5, 3, AUTUMN_CANOPY[i % AUTUMN_CANOPY.length]);
      }
    }
  } else if (weather === "windy") {
    drawLeaves(ctx, t, { x: 380, y: 478, w: 220, h: 62 }, 5, { wind: 24, swirl: 10, size: 0.8 });
  } else {
    ctx.save();
    ctx.globalAlpha = 0.16;
    for (let i = 0; i < 5; i++) {
      const y = 492 + i * 11;
      const u = (y - top) / (H - top);
      fillEllipse(ctx, CX + (i % 2 ? 26 : -28) * u, y, 22 + u * 14, 3, "#bfe4ff");
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawFireflies(ctx: Ctx, t: number) {
  for (let i = 0; i < 14; i++) {
    const cx = 40 + hash(i * 7.1) * 880;
    const cy = 392 + hash(i * 3.7) * 130;
    const x = cx + Math.sin(t * 0.8 + i * 2.1) * 15;
    const y = cy + Math.cos(t * 0.6 + i * 1.3) * 9;
    const a = 0.25 + 0.55 * Math.abs(Math.sin(t * (1.2 + hash(i) * 1.4) + i));
    ctx.save();
    ctx.globalAlpha = a;
    fillEllipse(ctx, x, y, 7, 7, "rgba(210, 255, 140, 0.22)");
    fillEllipse(ctx, x, y, 2.6, 2.6, "#d8ff8a");
    ctx.restore();
  }
}
