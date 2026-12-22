import {
  capsule,
  clamp,
  easeInOut,
  fillEllipse,
  fillRR,
  line,
  pixelHeart,
  shapeEllipse,
  shapeRR,
  solveIK,
  type Ctx,
} from "./draw";
import type { CharacterState, Gesture, MouthShape } from "./types";

export const GEEK = {
  outline: "#17111f",
  skin: "#f4c79f",
  skinShade: "#d9956b",
  skinLight: "#ffddb9",
  hair: "#2a2038",
  hairHi: "#46305c",
  hoodie: "#ff9f1c",
  hoodieShade: "#d97706",
  hoodieLight: "#ffc14d",
  shirt: "#f6f1e7",
  pants: "#2c3352",
  pantsShade: "#1d2238",
  shoe: "#e9e7f2",
  shoeShade: "#b8b4c9",
  accent: "#ff3d81",
  lens: "rgba(120, 235, 255, 0.16)",
  lensGlint: "#d6fbff",
  mouth: "#4a1d28",
  tongue: "#e86577",
  teeth: "#fff7e9",
  blush: "rgba(255, 94, 140, 0.28)",
};

type Palette = typeof GEEK;

interface JumpPose {
  y: number;
  sx: number;
  sy: number;
  air: number;
  crouch: number;
}

function jumpPose(pRaw: number): JumpPose {
  const p = clamp(pRaw);
  if (p < 0.2) {
    const u = easeInOut(p / 0.2);
    return { y: 0, sx: 1 + 0.1 * u, sy: 1 - 0.15 * u, air: 0, crouch: u };
  }
  if (p < 0.74) {
    const u = (p - 0.2) / 0.54;
    const h = Math.sin(Math.PI * u) * 150;
    return { y: -h, sx: 0.95, sy: 1.07, air: 1, crouch: 0 };
  }
  const u = (p - 0.74) / 0.26;
  const squash = Math.sin(Math.PI * u);
  return { y: 0, sx: 1 + 0.13 * squash, sy: 1 - 0.17 * squash, air: 0, crouch: 0 };
}

interface GesturePose {
  near: { x: number; y: number };
  far: { x: number; y: number };
  open: boolean;
  point: boolean;
  shoulderLift: number;
  headTilt: number;
  lean: number;
}

function gesturePose(g: Gesture, t: number): GesturePose {
  const base = {
    near: { x: 76, y: -122 },
    far: { x: -76, y: -122 },
    open: false,
    point: false,
    shoulderLift: 0,
    headTilt: 0,
    lean: 0,
  };
  switch (g) {
    case "explain":
      return { ...base, near: { x: 110, y: -205 }, far: { x: -72, y: -130 }, open: true, lean: -0.02 };
    case "point":
      return {
        ...base,
        near: { x: 114, y: -252 },
        far: { x: -72, y: -130 },
        point: true,
        lean: -0.03,
        headTilt: 0.015,
      };
    case "shrug":
      return {
        ...base,
        near: { x: 98, y: -205 },
        far: { x: -98, y: -205 },
        open: true,
        shoulderLift: 8,
        headTilt: 0.035,
      };
    case "think":
      return {
        ...base,
        near: { x: 24, y: -302 },
        far: { x: -72, y: -130 },
        headTilt: -0.06,
        lean: 0.02,
      };
    case "adjust":
      return {
        ...base,
        near: { x: 34, y: -348 },
        far: { x: -72, y: -130 },
        headTilt: 0.015,
        lean: -0.01,
      };
    case "wave":
      return {
        ...base,
        near: { x: 98 + Math.sin(t * 12) * 10, y: -352 },
        far: { x: -72, y: -130 },
        open: true,
        headTilt: -0.025,
        lean: -0.015,
      };
    case "shock":
      return {
        ...base,
        near: { x: 108, y: -292 },
        far: { x: -108, y: -292 },
        open: true,
        shoulderLift: 10,
        headTilt: -0.045,
        lean: -0.035,
      };
    case "cheer":
      return {
        ...base,
        near: { x: 88, y: -362 },
        far: { x: -88, y: -362 },
        open: true,
        shoulderLift: 8,
        headTilt: -0.02,
        lean: -0.02,
      };
    default:
      return base;
  }
}

export function drawCharacter(ctx: Ctx, state: CharacterState) {
  const pal = GEEK;
  const jump = state.jumpT === null ? null : jumpPose(state.jumpT);
  const g = gesturePose(state.gesture, state.t);
  const jumpHeight = jump ? Math.max(0, -jump.y) : 0;

  // Floor shadow stays on the ground while he jumps.
  ctx.save();
  ctx.globalAlpha = 0.34 * (1 - clamp(jumpHeight / 340) * 0.75);
  ctx.fillStyle = "#05030b";
  ctx.beginPath();
  ctx.ellipse(state.x, state.y + 4, 82 * (1 - clamp(jumpHeight / 520) * 0.55), 15 * (1 - clamp(jumpHeight / 520) * 0.4), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(state.x, state.y + (jump?.y ?? 0));
  ctx.scale(state.scale * state.flip, state.scale);
  if (jump) ctx.scale(jump.sx, jump.sy);

  drawLeg(ctx, -1, state, jump, pal, true);
  drawLeg(ctx, 1, state, jump, pal, false);

  const bob = jump ? 0 : state.walkAmount * Math.abs(Math.sin(state.walkPhase)) * 2.5 + Math.sin(state.t * 2.2) * 1.2;
  ctx.save();
  ctx.translate(0, -108);
  ctx.rotate(state.lean + g.lean);
  ctx.translate(0, 108 + bob);

  drawArm(ctx, -1, g.far, g, state, pal, true);
  drawTorso(ctx, pal);
  drawHead(ctx, state, pal);
  drawArm(ctx, 1, g.near, g, state, pal, false);

  ctx.restore();
  ctx.restore();
}

function drawLeg(
  ctx: Ctx,
  side: number,
  state: CharacterState,
  jump: JumpPose | null,
  pal: Palette,
  far: boolean,
) {
  const hipX = side * 28;
  const hipY = -108;
  const offset = side === 1 ? 0 : Math.PI;
  let a = Math.sin(state.walkPhase + offset) * 0.55 * state.walkAmount;
  let knee = Math.max(0, Math.sin(state.walkPhase + offset + Math.PI / 2)) * 0.8 * state.walkAmount;

  if (jump && jump.air > 0) {
    a = side * 0.34;
    knee = 1.05;
  }
  if (jump && jump.crouch > 0) {
    a *= 0.4;
    knee += jump.crouch * 0.4;
  }

  const kx = hipX + Math.sin(a) * 50;
  const ky = hipY + Math.cos(a) * 50;
  const ka = a - knee;
  const ax = kx + Math.sin(ka) * 48;
  const ay = ky + Math.cos(ka) * 48;

  capsule(ctx, hipX, hipY, kx, ky, 31, far ? pal.pantsShade : pal.pants, pal.outline, 5);
  capsule(ctx, kx, ky, ax, ay, 25, far ? pal.pantsShade : pal.pants, pal.outline, 5);

  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(ka * 0.55);
  shapeRR(ctx, -20, -8, 42, 16, 6, far ? pal.shoeShade : pal.shoe, pal.outline, 5);
  ctx.fillStyle = pal.accent;
  ctx.fillRect(4, -5, 12, 5);
  ctx.restore();
}

function drawTorso(ctx: Ctx, pal: Palette) {
  // Hood bunched behind the neck.
  shapeEllipse(ctx, 0, -246, 56, 30, pal.hoodieShade, pal.outline, 5);

  ctx.beginPath();
  ctx.moveTo(-56, -246);
  ctx.quadraticCurveTo(-72, -220, -62, -180);
  ctx.lineTo(-50, -112);
  ctx.quadraticCurveTo(0, -100, 50, -112);
  ctx.lineTo(62, -180);
  ctx.quadraticCurveTo(72, -220, 56, -246);
  ctx.closePath();
  ctx.fillStyle = pal.hoodie;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 6;
  ctx.lineJoin = "round";
  ctx.stroke();

  // Hem and a soft left-side shade.
  line(ctx, -50, -113, 50, -113, pal.outline, 4);
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = pal.hoodieShade;
  ctx.beginPath();
  ctx.moveTo(-56, -246);
  ctx.quadraticCurveTo(-72, -220, -62, -180);
  ctx.lineTo(-50, -112);
  ctx.lineTo(-18, -106);
  ctx.lineTo(-18, -246);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Collar.
  ctx.beginPath();
  ctx.moveTo(-22, -252);
  ctx.lineTo(0, -232);
  ctx.lineTo(22, -252);
  ctx.closePath();
  ctx.fillStyle = pal.shirt;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Kangaroo pocket.
  shapeRR(ctx, -38, -186, 76, 38, 10, pal.hoodieShade, pal.outline, 4);
  line(ctx, -32, -184, 32, -184, pal.outline, 3);

  // Drawstrings.
  line(ctx, -14, -242, -18, -206, pal.shirt, 3);
  line(ctx, 14, -242, 18, -206, pal.shirt, 3);
  fillEllipse(ctx, -18, -204, 3.5, 3.5, pal.shirt);
  fillEllipse(ctx, 18, -204, 3.5, 3.5, pal.shirt);

  // Pixel heart badge.
  pixelHeart(ctx, 27, -222, 2.4, pal.accent);
}

function drawHead(ctx: Ctx, state: CharacterState, pal: Palette) {
  ctx.save();
  ctx.translate(0, -270);
  ctx.rotate(state.headTilt);
  ctx.translate(0, 270);

  // Neck.
  shapeRR(ctx, -14, -294, 28, 44, 8, pal.skin, pal.outline, 5);

  // Hair silhouette behind the face.
  ctx.beginPath();
  ctx.moveTo(-86, -338);
  ctx.lineTo(-92, -380);
  ctx.lineTo(-74, -374);
  ctx.lineTo(-80, -410);
  ctx.lineTo(-56, -402);
  ctx.lineTo(-50, -432);
  ctx.lineTo(-30, -416);
  ctx.lineTo(-10, -446);
  ctx.lineTo(10, -420);
  ctx.lineTo(32, -438);
  ctx.lineTo(48, -416);
  ctx.lineTo(72, -428);
  ctx.lineTo(70, -390);
  ctx.lineTo(90, -384);
  ctx.lineTo(86, -334);
  ctx.quadraticCurveTo(80, -288, 48, -282);
  ctx.lineTo(-48, -282);
  ctx.quadraticCurveTo(-80, -288, -86, -338);
  ctx.closePath();
  ctx.fillStyle = pal.hair;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 6;
  ctx.lineJoin = "round";
  ctx.stroke();

  // Ears.
  shapeEllipse(ctx, -80, -326, 15, 20, pal.skin, pal.outline, 5);
  shapeEllipse(ctx, 80, -326, 15, 20, pal.skin, pal.outline, 5);
  fillEllipse(ctx, -80, -326, 7, 11, pal.skinShade);
  fillEllipse(ctx, 80, -326, 7, 11, pal.skinShade);

  // Face.
  shapeEllipse(ctx, 0, -330, 78, 72, pal.skin, pal.outline, 6);
  ctx.save();
  ctx.globalAlpha = 0.22;
  fillEllipse(ctx, 0, -300, 46, 17, pal.skinShade);
  ctx.restore();

  // Bangs.
  ctx.beginPath();
  ctx.moveTo(-82, -356);
  ctx.lineTo(-76, -402);
  ctx.lineTo(-58, -382);
  ctx.lineTo(-48, -412);
  ctx.lineTo(-28, -384);
  ctx.lineTo(-10, -416);
  ctx.lineTo(6, -382);
  ctx.lineTo(24, -410);
  ctx.lineTo(40, -382);
  ctx.lineTo(58, -406);
  ctx.lineTo(76, -378);
  ctx.lineTo(82, -340);
  ctx.lineTo(64, -352);
  ctx.lineTo(44, -344);
  ctx.lineTo(20, -352);
  ctx.lineTo(0, -344);
  ctx.lineTo(-20, -352);
  ctx.lineTo(-44, -344);
  ctx.lineTo(-64, -352);
  ctx.closePath();
  ctx.fillStyle = pal.hair;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 5;
  ctx.stroke();

  // Sideburns + hair highlights.
  fillRR(ctx, -78, -344, 10, 36, 4, pal.hair);
  fillRR(ctx, 68, -344, 10, 36, 4, pal.hair);
  ctx.save();
  ctx.globalAlpha = 0.55;
  line(ctx, -58, -398, -48, -412, pal.hairHi, 4);
  line(ctx, 36, -402, 44, -416, pal.hairHi, 4);
  ctx.restore();

  drawGlasses(ctx, state, pal);
  drawBrows(ctx, state, pal);

  // Nose: a soft shadow, no outline, so only the mouth reads as a hole.
  ctx.save();
  ctx.globalAlpha = 0.8;
  fillEllipse(ctx, 0, -315, 6, 8, pal.skinShade);
  ctx.restore();
  fillEllipse(ctx, -2, -312, 2.2, 3, pal.skinLight);

  // Freckles and blush.
  ctx.save();
  ctx.globalAlpha = 0.55;
  fillEllipse(ctx, -50, -306, 3, 3, pal.skinShade);
  fillEllipse(ctx, -40, -312, 2.4, 2.4, pal.skinShade);
  fillEllipse(ctx, 50, -306, 3, 3, pal.skinShade);
  fillEllipse(ctx, 40, -312, 2.4, 2.4, pal.skinShade);
  ctx.restore();
  fillEllipse(ctx, -54, -314, 12, 6, pal.blush);
  fillEllipse(ctx, 54, -314, 12, 6, pal.blush);

  drawMouth(ctx, state.mouth, pal);

  ctx.restore();
}

function drawGlasses(ctx: Ctx, state: CharacterState, pal: Palette) {
  // Lenses first, eyes behind the frame, then frame + glints.
  shapeRR(ctx, -68, -366, 56, 46, 14, pal.lens, "transparent", 0);
  shapeRR(ctx, 12, -366, 56, 46, 14, pal.lens, "transparent", 0);

  drawEye(ctx, -40, -344, state, pal);
  drawEye(ctx, 40, -344, state, pal);

  shapeRR(ctx, -68, -366, 56, 46, 14, "transparent", pal.outline, 7);
  shapeRR(ctx, 12, -366, 56, 46, 14, "transparent", pal.outline, 7);
  line(ctx, -12, -344, 12, -344, pal.outline, 7);
  line(ctx, -68, -344, -84, -338, pal.outline, 5);
  line(ctx, 68, -344, 84, -338, pal.outline, 5);

  line(ctx, -58, -356, -48, -346, pal.lensGlint, 3);
  line(ctx, 22, -356, 32, -346, pal.lensGlint, 3);
}

function drawEye(ctx: Ctx, cx: number, cy: number, state: CharacterState, pal: Palette) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, 1 - state.blink * 0.92);
  shapeEllipse(ctx, 0, 0, 14, 11, pal.shirt, "transparent", 0);
  const px = state.lookX * 5.5;
  const py = state.lookY * 4;
  fillEllipse(ctx, px, py, 6, 7.5, pal.outline);
  fillEllipse(ctx, px + 2.4, py - 2.6, 2.1, 2.1, "#ffffff");
  ctx.restore();
}

function drawBrows(ctx: Ctx, state: CharacterState, pal: Palette) {
  const y = -384 - state.browRaise * 6;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 40, y);
    ctx.rotate(side * -state.browTilt);
    fillRR(ctx, -18, -4, 36, 8, 4, pal.hair);
    ctx.restore();
  }
}

function drawMouth(ctx: Ctx, shape: MouthShape, pal: Palette) {
  ctx.save();
  ctx.translate(0, -292);
  const ink = pal.mouth;
  const ol = pal.outline;

  switch (shape) {
    case "X":
      ctx.beginPath();
      ctx.moveTo(-15, -1);
      ctx.quadraticCurveTo(0, 7, 15, -1);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.stroke();
      break;
    case "A":
      line(ctx, -13, 0, 13, 0, ink, 4);
      break;
    case "B":
      shapeRR(ctx, -15, -6, 30, 13, 6, ink, ol, 3);
      fillRR(ctx, -11, -5, 22, 4, 2, pal.teeth);
      fillEllipse(ctx, 0, 4, 8, 3, pal.tongue);
      break;
    case "C":
      shapeRR(ctx, -19, -9, 38, 20, 8, ink, ol, 3);
      fillRR(ctx, -14, -8, 28, 5, 2, pal.teeth);
      fillEllipse(ctx, 0, 7, 11, 4, pal.tongue);
      break;
    case "D":
      shapeRR(ctx, -22, -12, 44, 28, 10, ink, ol, 3);
      fillRR(ctx, -16, -11, 32, 6, 2, pal.teeth);
      fillEllipse(ctx, 0, 10, 13, 6, pal.tongue);
      break;
    case "E":
      shapeEllipse(ctx, 0, 0, 14, 18, ink, ol, 3);
      fillEllipse(ctx, 0, 8, 9, 6, pal.tongue);
      break;
    case "F":
      shapeRR(ctx, -17, -7, 34, 15, 6, ink, ol, 3);
      fillRR(ctx, -13, -6, 26, 7, 2, pal.teeth);
      line(ctx, -12, 5, 12, 5, pal.tongue, 3);
      break;
    case "G":
      shapeEllipse(ctx, 0, 0, 10, 13, ink, ol, 3);
      fillEllipse(ctx, 0, 5, 6, 4, pal.tongue);
      break;
    case "H":
      shapeRR(ctx, -20, -10, 40, 23, 9, ink, ol, 3);
      fillRR(ctx, -15, -9, 30, 5, 2, pal.teeth);
      fillEllipse(ctx, 0, 8, 12, 5, pal.tongue);
      break;
  }
  ctx.restore();
}

function drawArm(
  ctx: Ctx,
  side: number,
  target: { x: number; y: number },
  g: GesturePose,
  state: CharacterState,
  pal: Palette,
  far: boolean,
) {
  const shoulderX = side * 60;
  const shoulderY = -238 - g.shoulderLift;
  const { ex, ey, hx, hy } = solveIK(shoulderX, shoulderY, target.x, target.y, 62, 58, side);
  const sleeve = far ? pal.hoodieShade : pal.hoodie;
  const cuff = far ? pal.hoodie : pal.hoodieLight;
  const skin = far ? pal.skinShade : pal.skin;

  capsule(ctx, shoulderX, shoulderY, ex, ey, 28, sleeve, pal.outline, 5);
  capsule(ctx, ex, ey, hx, hy, 23, sleeve, pal.outline, 5);

  // Cuff band.
  const cx = ex + (hx - ex) * 0.84;
  const cy = ey + (hy - ey) * 0.84;
  capsule(ctx, cx, cy, cx + (hx - ex) * 0.06, cy + (hy - ey) * 0.06, 25, cuff, pal.outline, 3);

  drawHand(ctx, hx, hy, Math.atan2(hy - ey, hx - ex), g.open, g.point, skin, pal, state, far);
}

function drawHand(
  ctx: Ctx,
  x: number,
  y: number,
  angle: number,
  open: boolean,
  point: boolean,
  skin: string,
  pal: Palette,
  state: CharacterState,
  far: boolean,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle + (far ? 0 : Math.sin(state.t * 2.4) * 0.02));
  shapeEllipse(ctx, 0, 0, 13, 12, skin, pal.outline, 4);

  if (point) {
    capsule(ctx, 5, 0, 30, 0, 7, skin, pal.outline, 2);
  } else if (open) {
    const tips = [
      [-7, 19],
      [-2, 21],
      [3, 21],
      [8, 19],
    ];
    tips.forEach(([ty, tx], i) => {
      capsule(ctx, 5, -6 + i * 4, tx, ty, 5, skin, pal.outline, 2);
    });
  } else {
    capsule(ctx, 5, -4, 15, -6, 6, skin, pal.outline, 2);
    capsule(ctx, 5, 3, 15, 4, 6, skin, pal.outline, 2);
  }
  ctx.restore();
}
