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
import type { CharacterKind, CharacterState, Gesture, MouthShape } from "./types";

export interface CharacterPalette {
  outline: string;
  skin: string;
  skinShade: string;
  skinLight: string;
  hair: string;
  hairHi: string;
  /** Hoodie / blazer / onesie. */
  top: string;
  topShade: string;
  topLight: string;
  /** Inner shirt / blouse / diaper. */
  shirt: string;
  /** Pants / skirt. */
  bottom: string;
  bottomShade: string;
  shoe: string;
  shoeShade: string;
  accent: string;
  lens: string;
  lensGlint: string;
  mouth: string;
  tongue: string;
  teeth: string;
  blush: string;
}

export interface CharacterDef {
  kind: CharacterKind;
  palette: CharacterPalette;
  glasses: boolean;
  hair: "short" | "long";
  outfit: "hoodie" | "blazer" | "onesie";
  build: {
    shoulder: number;
    arm: number;
    hip: number;
    thigh: number;
    calf: number;
    shadow: number;
  };
}

export const CHARACTERS: Record<CharacterKind, CharacterDef> = {
  geek: {
    kind: "geek",
    glasses: true,
    hair: "short",
    outfit: "hoodie",
    build: { shoulder: 60, arm: 28, hip: 28, thigh: 31, calf: 25, shadow: 82 },
    palette: {
      outline: "#17111f",
      skin: "#f4c79f",
      skinShade: "#d9956b",
      skinLight: "#ffddb9",
      hair: "#2a2038",
      hairHi: "#46305c",
      top: "#ff9f1c",
      topShade: "#d97706",
      topLight: "#ffc14d",
      shirt: "#f6f1e7",
      bottom: "#2c3352",
      bottomShade: "#1d2238",
      shoe: "#e9e7f2",
      shoeShade: "#b8b4c9",
      accent: "#ff3d81",
      lens: "rgba(120, 235, 255, 0.16)",
      lensGlint: "#d6fbff",
      mouth: "#4a1d28",
      tongue: "#e86577",
      teeth: "#fff7e9",
      blush: "rgba(255, 94, 140, 0.28)",
    },
  },
  female: {
    kind: "female",
    glasses: false,
    hair: "long",
    outfit: "blazer",
    build: { shoulder: 54, arm: 25, hip: 24, thigh: 27, calf: 22, shadow: 76 },
    palette: {
      outline: "#14101f",
      skin: "#f7c9a4",
      skinShade: "#dd9a74",
      skinLight: "#ffe2c6",
      hair: "#3d241c",
      hairHi: "#6b3d27",
      top: "#2e4a7d",
      topShade: "#1f3359",
      topLight: "#4a6ba6",
      shirt: "#f8f3ea",
      bottom: "#222a46",
      bottomShade: "#151a2e",
      shoe: "#191622",
      shoeShade: "#0f0d15",
      accent: "#ff3d81",
      lens: "transparent",
      lensGlint: "transparent",
      mouth: "#5b1f2c",
      tongue: "#ef6f7f",
      teeth: "#fff7e9",
      blush: "rgba(255, 110, 140, 0.3)",
    },
  },
  baby: {
    kind: "baby",
    glasses: false,
    hair: "short",
    outfit: "onesie",
    build: { shoulder: 31, arm: 20, hip: 16, thigh: 22, calf: 18, shadow: 64 },
    palette: {
      outline: "#1c1426",
      skin: "#ffd3ae",
      skinShade: "#e8a377",
      skinLight: "#fff0dd",
      hair: "#7a4a2a",
      hairHi: "#a76b3e",
      top: "#5fe0c8",
      topShade: "#37b39e",
      topLight: "#a8f5e5",
      shirt: "#fff3d6",
      bottom: "#f4e6c8",
      bottomShade: "#d8c39c",
      shoe: "#ffb347",
      shoeShade: "#d98c26",
      accent: "#ff3d81",
      lens: "transparent",
      lensGlint: "transparent",
      mouth: "#4a1d28",
      tongue: "#e86577",
      teeth: "#fff7e9",
      blush: "rgba(255, 94, 140, 0.34)",
    },
  },
};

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
    case "type":
      return {
        ...base,
        near: { x: 94, y: -204 + Math.sin(t * 15) * 7 },
        far: { x: -88, y: -208 - Math.sin(t * 15 + 0.8) * 7 },
        lean: 0.015,
        headTilt: 0.01,
      };
    default:
      return base;
  }
}

export function drawCharacter(ctx: Ctx, state: CharacterState) {
  const kind = state.kind ?? "geek";
  const def = CHARACTERS[kind];
  if (kind === "baby") drawBaby(ctx, state, def);
  else drawAdult(ctx, state, def);
}

// ---------------------------------------------------------------------------
// Adults: shared rig, per-character palette + outfit + hair.
// ---------------------------------------------------------------------------

function drawAdult(ctx: Ctx, state: CharacterState, def: CharacterDef) {
  const pal = def.palette;
  const jump = state.jumpT === null ? null : jumpPose(state.jumpT);
  const g = gesturePose(state.gesture, state.t);
  const jumpHeight = jump ? Math.max(0, -jump.y) : 0;
  const turn = clamp(state.turn ?? 0);
  const back = turn >= 0.5;
  // Squash the sprite horizontally through the spin so a turn reads as a
  // quick 2-3 frame rotation, then show the back-facing drawing.
  const turnScale = Math.max(0.16, Math.abs(Math.cos(Math.PI * turn)));

  // Floor shadow stays on the ground while jumping.
  ctx.save();
  ctx.globalAlpha = 0.34 * (1 - clamp(jumpHeight / 340) * 0.75);
  ctx.fillStyle = "#05030b";
  ctx.beginPath();
  ctx.ellipse(
    state.x,
    state.y + 4,
    def.build.shadow * (1 - clamp(jumpHeight / 520) * 0.55),
    15 * (1 - clamp(jumpHeight / 520) * 0.4),
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(state.x, state.y + (jump?.y ?? 0));
  ctx.scale(state.scale * state.flip * turnScale, state.scale);
  if (jump) ctx.scale(jump.sx, jump.sy);

  drawLeg(ctx, -1, state, jump, def, true);
  drawLeg(ctx, 1, state, jump, def, false);

  const bob = jump ? 0 : state.walkAmount * Math.abs(Math.sin(state.walkPhase)) * 2.5 + Math.sin(state.t * 2.2) * 1.2;
  ctx.save();
  ctx.translate(0, -108);
  ctx.rotate(state.lean + (back ? 0 : g.lean));
  ctx.translate(0, 108 + bob);

  if (back) {
    drawArm(ctx, -1, g.far, g, state, def, true);
    drawBackTorso(ctx, def);
    drawBackHead(ctx, state, def);
    drawArm(ctx, 1, g.near, g, state, def, false);
  } else {
    drawArm(ctx, -1, g.far, g, state, def, true);
    drawTorso(ctx, def);
    drawHead(ctx, state, def);
    drawArm(ctx, 1, g.near, g, state, def, false);
  }

  ctx.restore();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Back view (state.turn >= 0.5). Only used by adults during turn-around beats.
// ---------------------------------------------------------------------------

function drawBackTorso(ctx: Ctx, def: CharacterDef) {
  if (def.outfit === "blazer") drawBlazerBackTorso(ctx, def.palette);
  else drawHoodieBackTorso(ctx, def.palette);
}

function drawHoodieBackTorso(ctx: Ctx, pal: CharacterPalette) {
  // Body silhouette (same cut as the front).
  ctx.beginPath();
  ctx.moveTo(-56, -246);
  ctx.quadraticCurveTo(-72, -220, -62, -180);
  ctx.lineTo(-50, -112);
  ctx.quadraticCurveTo(0, -100, 50, -112);
  ctx.lineTo(62, -180);
  ctx.quadraticCurveTo(72, -220, 56, -246);
  ctx.closePath();
  ctx.fillStyle = pal.top;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 6;
  ctx.lineJoin = "round";
  ctx.stroke();

  // Side shade.
  ctx.save();
  ctx.globalAlpha = 0.32;
  ctx.fillStyle = pal.topShade;
  ctx.beginPath();
  ctx.moveTo(-56, -246);
  ctx.quadraticCurveTo(-72, -220, -62, -180);
  ctx.lineTo(-50, -112);
  ctx.lineTo(-22, -106);
  ctx.lineTo(-22, -246);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Hood bunched on the upper back.
  ctx.beginPath();
  ctx.moveTo(-44, -250);
  ctx.quadraticCurveTo(-50, -214, -28, -200);
  ctx.quadraticCurveTo(0, -188, 28, -200);
  ctx.quadraticCurveTo(50, -214, 44, -250);
  ctx.closePath();
  ctx.fillStyle = pal.topShade;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";
  ctx.stroke();
  line(ctx, 0, -244, 0, -202, pal.outline, 3);

  // Yoke + hem seams.
  line(ctx, -50, -164, 50, -164, pal.topShade, 4);
  line(ctx, -48, -114, 48, -114, pal.outline, 4);
  // Small woven tag under the hood.
  fillRR(ctx, 18, -186, 14, 9, 2, pal.accent);
  line(ctx, 22, -182, 28, -182, "#ffe9f2", 2);
}

function drawBlazerBackTorso(ctx: Ctx, pal: CharacterPalette) {
  // Pencil skirt.
  ctx.beginPath();
  ctx.moveTo(-56, -134);
  ctx.lineTo(56, -134);
  ctx.quadraticCurveTo(66, -104, 66, -68);
  ctx.quadraticCurveTo(0, -58, -66, -68);
  ctx.quadraticCurveTo(-66, -104, -56, -134);
  ctx.closePath();
  ctx.fillStyle = pal.bottom;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 6;
  ctx.lineJoin = "round";
  ctx.stroke();
  line(ctx, 0, -132, 0, -66, pal.bottomShade, 3);

  // Tailored blazer back.
  ctx.beginPath();
  ctx.moveTo(-52, -250);
  ctx.quadraticCurveTo(-68, -226, -58, -186);
  ctx.quadraticCurveTo(-48, -150, -60, -112);
  ctx.lineTo(-44, -112);
  ctx.quadraticCurveTo(0, -104, 44, -112);
  ctx.lineTo(60, -112);
  ctx.quadraticCurveTo(48, -150, 58, -186);
  ctx.quadraticCurveTo(68, -226, 52, -250);
  ctx.quadraticCurveTo(0, -262, -52, -250);
  ctx.closePath();
  ctx.fillStyle = pal.top;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 6;
  ctx.lineJoin = "round";
  ctx.stroke();

  // Side shade.
  ctx.save();
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = pal.topShade;
  ctx.beginPath();
  ctx.moveTo(-52, -250);
  ctx.lineTo(-26, -255);
  ctx.lineTo(-24, -108);
  ctx.lineTo(-44, -112);
  ctx.lineTo(-60, -112);
  ctx.lineTo(-58, -186);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Centre back seam + vent.
  line(ctx, 0, -252, 0, -110, pal.topShade, 3);
  line(ctx, 0, -132, 0, -108, pal.outline, 3);
  // Half-belt.
  shapeRR(ctx, -26, -166, 52, 9, 3, pal.topLight, pal.outline, 3);
  fillEllipse(ctx, -20, -161.5, 3, 3, pal.accent);
  fillEllipse(ctx, 20, -161.5, 3, 3, pal.accent);
  // Collar.
  line(ctx, -30, -250, 30, -250, pal.topLight, 5);
}

function drawBackHead(ctx: Ctx, state: CharacterState, def: CharacterDef) {
  if (def.hair === "long") drawBackHeadLong(ctx, state, def);
  else drawBackHeadShort(ctx, state, def);
}

function drawBackHeadShort(ctx: Ctx, state: CharacterState, def: CharacterDef) {
  const pal = def.palette;
  ctx.save();
  ctx.translate(0, -270);
  ctx.rotate(state.headTilt);
  ctx.translate(0, 270);

  // Neck under the hairline.
  shapeRR(ctx, -14, -300, 28, 62, 8, pal.skin, pal.outline, 5);
  ctx.save();
  ctx.globalAlpha = 0.45;
  fillEllipse(ctx, 0, -286, 12, 6, pal.skinShade);
  ctx.restore();

  // Ears peeking out either side of the hair.
  shapeEllipse(ctx, -86, -326, 14, 19, pal.skin, pal.outline, 5);
  shapeEllipse(ctx, 86, -326, 14, 19, pal.skin, pal.outline, 5);
  fillEllipse(ctx, -86, -326, 6, 10, pal.skinShade);
  fillEllipse(ctx, 86, -326, 6, 10, pal.skinShade);

  // Full back-of-head hair with the same spiky silhouette as the front.
  ctx.beginPath();
  ctx.moveTo(-84, -330);
  ctx.lineTo(-92, -368);
  ctx.lineTo(-74, -378);
  ctx.lineTo(-80, -410);
  ctx.lineTo(-58, -402);
  ctx.lineTo(-50, -434);
  ctx.lineTo(-30, -418);
  ctx.lineTo(-10, -446);
  ctx.lineTo(10, -420);
  ctx.lineTo(32, -438);
  ctx.lineTo(48, -416);
  ctx.lineTo(72, -428);
  ctx.lineTo(70, -390);
  ctx.lineTo(90, -384);
  ctx.lineTo(84, -330);
  ctx.quadraticCurveTo(82, -294, 54, -286);
  // Nape tufts.
  ctx.lineTo(42, -274);
  ctx.lineTo(28, -288);
  ctx.lineTo(12, -274);
  ctx.lineTo(0, -290);
  ctx.lineTo(-12, -274);
  ctx.lineTo(-28, -288);
  ctx.lineTo(-42, -274);
  ctx.lineTo(-54, -286);
  ctx.quadraticCurveTo(-82, -294, -84, -330);
  ctx.closePath();
  ctx.fillStyle = pal.hair;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 6;
  ctx.lineJoin = "round";
  ctx.stroke();

  // Hair highlights + a centre crown swirl.
  ctx.save();
  ctx.globalAlpha = 0.55;
  line(ctx, -54, -398, -38, -414, pal.hairHi, 4);
  line(ctx, 36, -402, 48, -416, pal.hairHi, 4);
  line(ctx, -30, -362, -12, -380, pal.hairHi, 4);
  line(ctx, 18, -350, 40, -368, pal.hairHi, 4);
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = 0.8;
  line(ctx, 2, -430, 2, -396, pal.hairHi, 3);
  ctx.restore();

  // Hair tie / hood shadow line at the nape.
  line(ctx, -38, -292, 38, -292, pal.hairHi, 4);
  ctx.restore();
}

function drawBackHeadLong(ctx: Ctx, state: CharacterState, def: CharacterDef) {
  const pal = def.palette;
  ctx.save();
  ctx.translate(0, -270);
  ctx.rotate(state.headTilt);
  ctx.translate(0, 270);

  // Neck.
  shapeRR(ctx, -13, -300, 26, 56, 8, pal.skin, pal.outline, 5);

  // Long hair curtain down the back.
  const sway = Math.sin(state.t * 1.4) * 2.5;
  ctx.beginPath();
  ctx.moveTo(-86, -356);
  ctx.quadraticCurveTo(-104, -300, -96 + sway, -238);
  ctx.quadraticCurveTo(-88 + sway, -200, -58 + sway, -194);
  ctx.lineTo(-46, -180 + sway * 0.4);
  ctx.lineTo(-28 + sway, -200);
  ctx.lineTo(0, -188 + sway * 0.5);
  ctx.lineTo(28 + sway, -200);
  ctx.lineTo(48 + sway, -180);
  ctx.lineTo(62 + sway, -196);
  ctx.quadraticCurveTo(90 + sway, -204, 96 + sway, -242);
  ctx.quadraticCurveTo(104, -300, 86, -356);
  ctx.quadraticCurveTo(72, -430, 0, -436);
  ctx.quadraticCurveTo(-72, -430, -86, -356);
  ctx.closePath();
  ctx.fillStyle = pal.hair;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 6;
  ctx.lineJoin = "round";
  ctx.stroke();

  // Top volume highlight.
  ctx.save();
  ctx.globalAlpha = 0.55;
  line(ctx, -46, -410, -22, -422, pal.hairHi, 4);
  line(ctx, 18, -422, 44, -412, pal.hairHi, 4);
  line(ctx, -66, -338, -72, -250, pal.hairHi, 4);
  line(ctx, 64, -334, 72, -244, pal.hairHi, 4);
  ctx.restore();
  // Crown parting.
  ctx.save();
  ctx.globalAlpha = 0.8;
  line(ctx, 0, -432, 0, -356, pal.hairHi, 3);
  ctx.restore();

  // Earrings peeking past the hair.
  for (const side of [-1, 1] as const) {
    shapeEllipse(ctx, side * 88, -252, 5, 6, pal.accent, pal.outline, 3);
  }
  ctx.restore();
}

function drawLeg(
  ctx: Ctx,
  side: number,
  state: CharacterState,
  jump: JumpPose | null,
  def: CharacterDef,
  far: boolean,
) {
  const pal = def.palette;
  const b = def.build;
  const hipX = side * b.hip;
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

  capsule(ctx, hipX, hipY, kx, ky, b.thigh, far ? pal.bottomShade : pal.bottom, pal.outline, 5);
  capsule(ctx, kx, ky, ax, ay, b.calf, far ? pal.bottomShade : pal.bottom, pal.outline, 5);

  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(ka * 0.55);
  if (def.outfit === "blazer") {
    // Low-heeled pump: pointed toe plus a slim heel.
    ctx.beginPath();
    ctx.moveTo(-17, -8);
    ctx.lineTo(6, -7);
    ctx.lineTo(24, 1);
    ctx.quadraticCurveTo(25, 7, 16, 7);
    ctx.lineTo(-14, 8);
    ctx.closePath();
    ctx.fillStyle = far ? pal.shoeShade : pal.shoe;
    ctx.fill();
    ctx.strokeStyle = pal.outline;
    ctx.lineWidth = 5;
    ctx.lineJoin = "round";
    ctx.stroke();
    line(ctx, -13, 6, -13, 14, pal.shoeShade, 5);
  } else {
    shapeRR(ctx, -20, -8, 42, 16, 6, far ? pal.shoeShade : pal.shoe, pal.outline, 5);
    ctx.fillStyle = pal.accent;
    ctx.fillRect(4, -5, 12, 5);
  }
  ctx.restore();
}

function drawTorso(ctx: Ctx, def: CharacterDef) {
  if (def.outfit === "blazer") drawBlazerTorso(ctx, def.palette);
  else drawHoodieTorso(ctx, def.palette);
}

function drawHoodieTorso(ctx: Ctx, pal: CharacterPalette) {
  // Hood bunched behind the neck.
  shapeEllipse(ctx, 0, -246, 56, 30, pal.topShade, pal.outline, 5);

  ctx.beginPath();
  ctx.moveTo(-56, -246);
  ctx.quadraticCurveTo(-72, -220, -62, -180);
  ctx.lineTo(-50, -112);
  ctx.quadraticCurveTo(0, -100, 50, -112);
  ctx.lineTo(62, -180);
  ctx.quadraticCurveTo(72, -220, 56, -246);
  ctx.closePath();
  ctx.fillStyle = pal.top;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 6;
  ctx.lineJoin = "round";
  ctx.stroke();

  // Hem and a soft left-side shade.
  line(ctx, -50, -113, 50, -113, pal.outline, 4);
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = pal.topShade;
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
  shapeRR(ctx, -38, -186, 76, 38, 10, pal.topShade, pal.outline, 4);
  line(ctx, -32, -184, 32, -184, pal.outline, 3);

  // Drawstrings.
  line(ctx, -14, -242, -18, -206, pal.shirt, 3);
  line(ctx, 14, -242, 18, -206, pal.shirt, 3);
  fillEllipse(ctx, -18, -204, 3.5, 3.5, pal.shirt);
  fillEllipse(ctx, 18, -204, 3.5, 3.5, pal.shirt);

  // Pixel heart badge.
  pixelHeart(ctx, 27, -222, 2.4, pal.accent);
}

function drawBlazerTorso(ctx: Ctx, pal: CharacterPalette) {
  // Pencil skirt.
  ctx.beginPath();
  ctx.moveTo(-56, -134);
  ctx.lineTo(56, -134);
  ctx.quadraticCurveTo(66, -104, 66, -68);
  ctx.quadraticCurveTo(0, -58, -66, -68);
  ctx.quadraticCurveTo(-66, -104, -56, -134);
  ctx.closePath();
  ctx.fillStyle = pal.bottom;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 6;
  ctx.lineJoin = "round";
  ctx.stroke();

  ctx.save();
  ctx.globalAlpha = 0.42;
  ctx.fillStyle = pal.bottomShade;
  ctx.beginPath();
  ctx.moveTo(-56, -134);
  ctx.lineTo(-22, -134);
  ctx.lineTo(-28, -64);
  ctx.lineTo(-64, -68);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  line(ctx, 8, -128, 10, -70, pal.bottomShade, 3);

  // Tailored blazer body.
  ctx.beginPath();
  ctx.moveTo(-52, -250);
  ctx.quadraticCurveTo(-68, -226, -58, -186);
  ctx.quadraticCurveTo(-48, -150, -60, -112);
  ctx.lineTo(-44, -112);
  ctx.quadraticCurveTo(0, -104, 44, -112);
  ctx.lineTo(60, -112);
  ctx.quadraticCurveTo(48, -150, 58, -186);
  ctx.quadraticCurveTo(68, -226, 52, -250);
  ctx.quadraticCurveTo(0, -262, -52, -250);
  ctx.closePath();
  ctx.fillStyle = pal.top;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 6;
  ctx.lineJoin = "round";
  ctx.stroke();

  // Side shade.
  ctx.save();
  ctx.globalAlpha = 0.32;
  ctx.fillStyle = pal.topShade;
  ctx.beginPath();
  ctx.moveTo(-52, -250);
  ctx.lineTo(-28, -255);
  ctx.lineTo(-25, -108);
  ctx.lineTo(-44, -112);
  ctx.lineTo(-60, -112);
  ctx.lineTo(-58, -186);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Blouse V.
  ctx.beginPath();
  ctx.moveTo(-18, -252);
  ctx.lineTo(0, -196);
  ctx.lineTo(18, -252);
  ctx.closePath();
  ctx.fillStyle = pal.shirt;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Notched lapels.
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 20, -252);
    ctx.lineTo(side * 50, -234);
    ctx.lineTo(side * 30, -196);
    ctx.lineTo(side * 6, -196);
    ctx.lineTo(side * 2, -208);
    ctx.closePath();
    ctx.fillStyle = side < 0 ? pal.top : pal.topLight;
    ctx.fill();
    ctx.strokeStyle = pal.outline;
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  // Center closure + buttons.
  line(ctx, 0, -194, 0, -110, pal.outline, 3);
  fillEllipse(ctx, 0, -172, 5.5, 5.5, pal.accent);
  fillEllipse(ctx, 0, -146, 5.5, 5.5, pal.accent);

  // Pocket flaps.
  line(ctx, -48, -148, -26, -144, pal.topLight, 4);
  line(ctx, 48, -148, 26, -144, pal.topLight, 4);

  // Pendant.
  fillEllipse(ctx, 0, -220, 4.5, 5.5, pal.accent);
  fillEllipse(ctx, -1.5, -222, 1.6, 1.8, "#ffd6e6");
}

function drawHead(ctx: Ctx, state: CharacterState, def: CharacterDef) {
  if (def.hair === "long") drawHeadLong(ctx, state, def);
  else drawHeadShort(ctx, state, def);
}

function drawHeadShort(ctx: Ctx, state: CharacterState, def: CharacterDef) {
  const pal = def.palette;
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

  if (def.glasses) {
    drawGlasses(ctx, state, pal);
  } else {
    drawOpenEyes(ctx, state, pal, false);
  }
  drawBrows(ctx, state, pal, false);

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

function drawHeadLong(ctx: Ctx, state: CharacterState, def: CharacterDef) {
  const pal = def.palette;
  ctx.save();
  ctx.translate(0, -270);
  ctx.rotate(state.headTilt);
  ctx.translate(0, 270);

  // Neck.
  shapeRR(ctx, -13, -294, 26, 46, 8, pal.skin, pal.outline, 5);

  // Long hair falling over both shoulders.
  for (const side of [-1, 1] as const) {
    const sway = Math.sin(state.t * 1.6 + side) * 3;
    ctx.beginPath();
    ctx.moveTo(side * 78, -372);
    ctx.quadraticCurveTo(side * 108, -336, side * 102 + sway, -262);
    ctx.quadraticCurveTo(side * 100 + sway, -218, side * 70 + sway, -204);
    ctx.quadraticCurveTo(side * 50 + sway, -206, side * 48, -244);
    ctx.lineTo(side * 50, -322);
    ctx.closePath();
    ctx.fillStyle = pal.hair;
    ctx.fill();
    ctx.strokeStyle = pal.outline;
    ctx.lineWidth = 6;
    ctx.lineJoin = "round";
    ctx.stroke();
  }

  // Crown volume.
  shapeEllipse(ctx, 0, -360, 96, 88, pal.hair, pal.outline, 6);

  // Face.
  shapeEllipse(ctx, 0, -330, 74, 70, pal.skin, pal.outline, 6);
  ctx.save();
  ctx.globalAlpha = 0.2;
  fillEllipse(ctx, 0, -300, 42, 15, pal.skinShade);
  ctx.restore();

  // Side locks framing the cheeks.
  for (const side of [-1, 1] as const) {
    ctx.beginPath();
    ctx.moveTo(side * 84, -360);
    ctx.quadraticCurveTo(side * 96, -310, side * 78, -260);
    ctx.quadraticCurveTo(side * 60, -260, side * 60, -300);
    ctx.lineTo(side * 62, -348);
    ctx.closePath();
    ctx.fillStyle = pal.hair;
    ctx.fill();
    ctx.strokeStyle = pal.outline;
    ctx.lineWidth = 5;
    ctx.lineJoin = "round";
    ctx.stroke();
  }

  // Side-swept bangs.
  ctx.beginPath();
  ctx.moveTo(-80, -346);
  ctx.quadraticCurveTo(-92, -412, -44, -424);
  ctx.quadraticCurveTo(16, -440, 72, -412);
  ctx.quadraticCurveTo(92, -394, 84, -356);
  ctx.quadraticCurveTo(66, -380, 40, -382);
  ctx.quadraticCurveTo(10, -382, -22, -392);
  ctx.quadraticCurveTo(-54, -376, -80, -346);
  ctx.closePath();
  ctx.fillStyle = pal.hair;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";
  ctx.stroke();

  // Hair highlights.
  ctx.save();
  ctx.globalAlpha = 0.55;
  line(ctx, -46, -410, -18, -418, pal.hairHi, 4);
  line(ctx, 20, -416, 46, -408, pal.hairHi, 4);
  line(ctx, -88, -330, -92, -286, pal.hairHi, 4);
  line(ctx, 90, -334, 94, -290, pal.hairHi, 4);
  ctx.restore();

  // Earrings.
  for (const side of [-1, 1] as const) {
    shapeEllipse(ctx, side * 82, -254, 5.5, 6.5, pal.accent, pal.outline, 3);
  }

  // No glasses for the female character.
  drawOpenEyes(ctx, state, pal, true);
  drawBrows(ctx, state, pal, true);

  // Nose.
  ctx.save();
  ctx.globalAlpha = 0.75;
  fillEllipse(ctx, 0, -316, 5, 6.5, pal.skinShade);
  ctx.restore();
  fillEllipse(ctx, -1.5, -313, 2, 2.8, pal.skinLight);

  // Blush + a few freckles.
  fillEllipse(ctx, -50, -308, 13, 6.5, pal.blush);
  fillEllipse(ctx, 50, -308, 13, 6.5, pal.blush);
  ctx.save();
  ctx.globalAlpha = 0.45;
  fillEllipse(ctx, -46, -302, 2.4, 2.4, pal.skinShade);
  fillEllipse(ctx, 46, -302, 2.4, 2.4, pal.skinShade);
  ctx.restore();

  drawMouth(ctx, state.mouth, pal, 0.9);

  ctx.restore();
}

function drawGlasses(ctx: Ctx, state: CharacterState, pal: CharacterPalette) {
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

function drawEye(ctx: Ctx, cx: number, cy: number, state: CharacterState, pal: CharacterPalette) {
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

/** Eyes without a frame: used by the female (eyelashes) and other no-glasses adults. */
function drawOpenEyes(ctx: Ctx, state: CharacterState, pal: CharacterPalette, lashes: boolean) {
  const open = 1 - state.blink;
  for (const side of [-1, 1] as const) {
    const cx = side * 36;
    ctx.save();
    ctx.translate(cx, -342);
    ctx.scale(1, 1 - state.blink * 0.94);
    shapeEllipse(ctx, 0, 0, 15, 12, pal.shirt, pal.outline, 3);
    const px = state.lookX * 5.5;
    const py = state.lookY * 4;
    fillEllipse(ctx, px, py, 7, 8.5, pal.outline);
    fillEllipse(ctx, px + 2.4, py - 2.8, 2.2, 2.2, "#ffffff");
    ctx.restore();
    if (lashes) {
      line(ctx, cx + side * 8, -342 - 11 * open, cx + side * 20, -342 - 15 * open, pal.outline, 4);
    }
  }
}

function drawBrows(ctx: Ctx, state: CharacterState, pal: CharacterPalette, thin: boolean) {
  const y = -384 - state.browRaise * 6 + (thin ? -4 : 0);
  const w = thin ? 26 : 36;
  const h = thin ? 4.5 : 8;
  const arch = thin ? 0.04 : 0;
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(side * 36, y);
    ctx.rotate(side * -state.browTilt + side * arch);
    fillRR(ctx, -w / 2, -h / 2, w, h, h / 2, pal.hair);
    ctx.restore();
  }
}

function drawMouth(ctx: Ctx, shape: MouthShape, pal: CharacterPalette, scale = 1) {
  drawMouthAt(ctx, shape, pal, -292, scale);
}

function drawMouthAt(ctx: Ctx, shape: MouthShape, pal: CharacterPalette, y: number, scale = 1) {
  ctx.save();
  ctx.translate(0, y);
  ctx.scale(scale, scale);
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
  def: CharacterDef,
  far: boolean,
) {
  const pal = def.palette;
  const b = def.build;
  const shoulderX = side * b.shoulder;
  const shoulderY = -238 - g.shoulderLift;
  const { ex, ey, hx, hy } = solveIK(shoulderX, shoulderY, target.x, target.y, 62, 58, side);
  const sleeve = far ? pal.topShade : pal.top;
  const cuff = def.outfit === "blazer" ? pal.shirt : far ? pal.top : pal.topLight;
  const skin = far ? pal.skinShade : pal.skin;

  capsule(ctx, shoulderX, shoulderY, ex, ey, b.arm, sleeve, pal.outline, 5);
  capsule(ctx, ex, ey, hx, hy, b.arm - 5, sleeve, pal.outline, 5);

  // Cuff band.
  const cx = ex + (hx - ex) * 0.84;
  const cy = ey + (hy - ey) * 0.84;
  capsule(ctx, cx, cy, cx + (hx - ex) * 0.06, cy + (hy - ey) * 0.06, b.arm - 3, cuff, pal.outline, 3);

  // Pendant accents on blazer cuffs.
  if (def.outfit === "blazer") {
    const dx = hx - ex;
    const dy = hy - ey;
    const len = Math.max(1, Math.hypot(dx, dy));
    fillEllipse(ctx, cx - (dy / len) * 4, cy + (dx / len) * 4, 2.6, 2.6, pal.accent);
  }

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
  pal: CharacterPalette,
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

// ---------------------------------------------------------------------------
// Baby: big head, small body, crawl / sit / wave only. Never stands.
// ---------------------------------------------------------------------------

function drawBaby(ctx: Ctx, state: CharacterState, def: CharacterDef) {
  const pal = def.palette;
  const mode = state.babyMode ?? "sit";

  ctx.save();
  ctx.globalAlpha = 0.32;
  ctx.fillStyle = "#05030b";
  ctx.beginPath();
  const shadowRx = mode === "crawl" ? 80 : 66;
  ctx.ellipse(state.x, state.y + 3, shadowRx * state.scale, 12 * state.scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(state.x, state.y);
  ctx.scale(state.scale * state.flip, state.scale);
  if (mode === "crawl") drawBabyCrawl(ctx, state, pal);
  else drawBabySit(ctx, state, pal, mode === "wave");
  ctx.restore();
}

function drawBabyCrawl(ctx: Ctx, state: CharacterState, pal: CharacterPalette) {
  const amt = state.walkAmount;
  const phase = state.walkPhase;
  const bob = Math.abs(Math.sin(phase)) * 3 * amt;
  const legFar = Math.sin(phase);
  const legNear = -Math.sin(phase);
  const armFar = Math.sin(phase + Math.PI);
  const armNear = Math.sin(phase);

  ctx.save();
  ctx.translate(0, -bob);

  // Far limbs behind the torso.
  drawBabyCrawlLimb(ctx, -24, -56, -44, -28, -56 + legFar * 10, -8 - Math.max(0, legFar) * 8, pal, true, true);
  drawBabyCrawlLimb(
    ctx,
    20,
    -66,
    16 + armFar * 8,
    -42,
    16 + armFar * 12,
    -8 - Math.max(0, armFar) * 10,
    pal,
    false,
    true,
  );

  // Torso in the onesie.
  ctx.save();
  ctx.translate(-2, -64);
  ctx.rotate(-0.14);
  shapeEllipse(ctx, 0, 0, 48, 34, pal.top, pal.outline, 6);
  // Back seam shading.
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = pal.topShade;
  ctx.beginPath();
  ctx.ellipse(0, 0, 48, 34, 0, Math.PI * 0.45, Math.PI * 1.55);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.restore();

  // Diaper over the rear.
  shapeEllipse(ctx, -32, -56, 25, 26, pal.shirt, pal.outline, 5, -0.12);
  line(ctx, -50, -46, -26, -62, pal.bottomShade, 3);

  // Near limbs.
  drawBabyCrawlLimb(ctx, -16, -52, -34, -22, -44 + legNear * 9, -8 - Math.max(0, legNear) * 8, pal, true, false);
  drawBabyCrawlLimb(
    ctx,
    26,
    -68,
    30 + armNear * 10,
    -40,
    30 + armNear * 14,
    -8 - Math.max(0, armNear) * 12,
    pal,
    false,
    false,
  );

  // Big head leading the crawl.
  ctx.save();
  ctx.translate(40, -96);
  ctx.rotate(-0.06);
  drawBabyHead(ctx, state, pal);
  ctx.restore();

  ctx.restore();
}

function drawBabyCrawlLimb(
  ctx: Ctx,
  hx: number,
  hy: number,
  mx: number,
  my: number,
  ex: number,
  ey: number,
  pal: CharacterPalette,
  leg: boolean,
  far: boolean,
) {
  const skin = far ? pal.skinShade : pal.skin;
  capsule(ctx, hx, hy, mx, my, leg ? 22 : 20, skin, pal.outline, 5);
  capsule(ctx, mx, my, ex, ey, leg ? 18 : 17, skin, pal.outline, 5);
  if (leg) {
    shapeEllipse(ctx, ex, ey, 13, 9, far ? pal.shoeShade : pal.shoe, pal.outline, 4);
  } else {
    shapeEllipse(ctx, ex, ey, 11, 10, skin, pal.outline, 4);
    // Sleeve cap over the shoulder.
    shapeEllipse(ctx, hx, hy, 17, 15, far ? pal.topShade : pal.top, pal.outline, 5);
  }
}

function drawBabySit(ctx: Ctx, state: CharacterState, pal: CharacterPalette, wave: boolean) {
  const t = state.t;
  const breathe = Math.sin(t * 2.6) * 1.4;

  // Legs splayed forward while sitting.
  for (const side of [-1, 1] as const) {
    capsule(ctx, side * 14, -38, side * 36, -24, 22, side === -1 ? pal.skinShade : pal.skin, pal.outline, 5);
    capsule(ctx, side * 36, -24, side * 48, -10, 18, side === -1 ? pal.skinShade : pal.skin, pal.outline, 5);
    shapeEllipse(ctx, side * 54, -11, 14, 10, side === -1 ? pal.shoeShade : pal.shoe, pal.outline, 4);
  }

  ctx.save();
  ctx.translate(0, breathe);

  // Body.
  shapeEllipse(ctx, 0, -58, 36, 42, pal.top, pal.outline, 6);
  shapeRR(ctx, -15, -60, 30, 22, 8, pal.topLight, "transparent", 0);

  // Arms.
  drawBabySitArm(ctx, -31, -70, -43, -38, pal, false);
  if (wave) {
    const wx = 76 + Math.sin(t * 13) * 11;
    const wy = -130 + Math.cos(t * 13) * 4;
    drawBabySitArm(ctx, 31, -70, wx, wy, pal, true);
  } else {
    drawBabySitArm(ctx, 31, -70, 43, -38, pal, false);
  }

  // Diaper.
  shapeEllipse(ctx, 0, -24, 35, 18, pal.shirt, pal.outline, 5);

  ctx.restore();

  // Head.
  ctx.save();
  ctx.translate(0, -122 + breathe);
  ctx.rotate(state.headTilt);
  drawBabyHead(ctx, state, pal);
  ctx.restore();
}

function drawBabySitArm(
  ctx: Ctx,
  sx: number,
  sy: number,
  hx: number,
  hy: number,
  pal: CharacterPalette,
  open: boolean,
) {
  const ang = Math.atan2(hy - sy, hx - sx);
  const len = Math.hypot(hx - sx, hy - sy);
  const mx = sx + Math.cos(ang) * len * 0.52 - Math.sin(ang) * 5;
  const my = sy + Math.sin(ang) * len * 0.52 + Math.cos(ang) * 5;
  capsule(ctx, sx, sy, mx, my, 19, pal.skin, pal.outline, 5);
  capsule(ctx, mx, my, hx, hy, 17, pal.skin, pal.outline, 5);
  shapeEllipse(ctx, sx, sy, 17, 15, pal.top, pal.outline, 5);
  ctx.save();
  ctx.translate(hx, hy);
  if (open) ctx.rotate(ang);
  shapeEllipse(ctx, 0, 0, 12, 12, pal.skin, pal.outline, 4);
  if (open) {
    for (const a of [-0.55, -0.18, 0.18, 0.55]) {
      capsule(ctx, Math.cos(a) * 7, Math.sin(a) * 7, Math.cos(a) * 18, Math.sin(a) * 18, 6, pal.skin, pal.outline, 2);
    }
  }
  ctx.restore();
}

/** Head is drawn around the origin (head centre). No glasses. */
function drawBabyHead(ctx: Ctx, state: CharacterState, pal: CharacterPalette) {
  // Ears.
  for (const side of [-1, 1] as const) {
    shapeEllipse(ctx, side * 52, 2, 10, 12, pal.skin, pal.outline, 4);
    fillEllipse(ctx, side * 52, 2, 4, 6, pal.skinShade);
  }

  // Head.
  shapeEllipse(ctx, 0, 0, 54, 50, pal.skin, pal.outline, 6);

  // Hair tuft.
  shapeEllipse(ctx, -8, -46, 11, 9, pal.hair, pal.outline, 4, 0.5);
  shapeEllipse(ctx, 6, -50, 16, 11, pal.hair, pal.outline, 4, -0.35);
  line(ctx, 12, -56, 20, -62, pal.hairHi, 4);

  // Big eyes.
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(side * 20, -6);
    ctx.scale(1, 1 - state.blink * 0.93);
    shapeEllipse(ctx, 0, 0, 11, 13, pal.shirt, pal.outline, 3);
    const px = state.lookX * 3.5;
    const py = state.lookY * 3;
    fillEllipse(ctx, px, py + 1, 6, 8, pal.outline);
    fillEllipse(ctx, px + 2.2, py - 1.8, 2.4, 2.8, "#ffffff");
    ctx.restore();
  }

  // Brows.
  const by = -25 - state.browRaise * 4;
  line(ctx, -29, by, -12, by - 1, pal.hair, 4);
  line(ctx, 12, by - 1, 29, by, pal.hair, 4);

  // Cheeks + nose.
  fillEllipse(ctx, -36, 13, 11, 6, pal.blush);
  fillEllipse(ctx, 36, 13, 11, 6, pal.blush);
  fillEllipse(ctx, 0, 4, 3.5, 3, pal.skinShade);

  // Mouth.
  drawMouthAt(ctx, state.mouth, pal, 20, 0.62);
}
