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
  /** Iris colours for open (no-glasses) eyes: base + lower glow. */
  iris: string;
  irisLight: string;
  /** Hoodie / blazer / onesie / shirt. */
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
  /** Gold/brass hardware: buttons, pendant, earrings, hair clip. */
  metal: string;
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
  hair: "short" | "long" | "village";
  outfit: "hoodie" | "blazer" | "onesie" | "shirt-lungi";
  /** Draw a moustache above the mouth (godavari only). */
  mustache?: boolean;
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
      iris: "#3a2a5a",
      irisLight: "#6b53a0",
      top: "#ff9f1c",
      topShade: "#d97706",
      topLight: "#ffc14d",
      shirt: "#f6f1e7",
      bottom: "#2c3352",
      bottomShade: "#1d2238",
      shoe: "#e9e7f2",
      shoeShade: "#b8b4c9",
      accent: "#ff3d81",
      metal: "#ffd166",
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
    build: { shoulder: 52, arm: 24, hip: 24, thigh: 26, calf: 21, shadow: 76 },
    palette: {
      outline: "#1a1028",
      skin: "#ffd4b6",
      skinShade: "#e9a17f",
      skinLight: "#ffefe0",
      hair: "#452331",
      hairHi: "#8a4b60",
      iris: "#c9782d",
      irisLight: "#ffcf70",
      top: "#1c7077",
      topShade: "#124c58",
      topLight: "#35a3a0",
      shirt: "#fff4e4",
      bottom: "#232a4a",
      bottomShade: "#141832",
      shoe: "#1a1530",
      shoeShade: "#0e0b1c",
      accent: "#ff4f93",
      metal: "#ffd166",
      lens: "transparent",
      lensGlint: "transparent",
      mouth: "#5b1f2c",
      tongue: "#ef6f7f",
      teeth: "#fff7e9",
      blush: "rgba(255, 105, 140, 0.3)",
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
      iris: "#6b3f22",
      irisLight: "#b9793f",
      top: "#5fe0c8",
      topShade: "#37b39e",
      topLight: "#a8f5e5",
      shirt: "#fff3d6",
      bottom: "#f4e6c8",
      bottomShade: "#d8c39c",
      shoe: "#ffb347",
      shoeShade: "#d98c26",
      accent: "#ff3d81",
      metal: "#ffd166",
      lens: "transparent",
      lensGlint: "transparent",
      mouth: "#4a1d28",
      tongue: "#e86577",
      teeth: "#fff7e9",
      blush: "rgba(255, 94, 140, 0.34)",
    },
  },
  godavari: {
    kind: "godavari",
    glasses: false,
    hair: "village",
    outfit: "shirt-lungi",
    mustache: true,
    build: { shoulder: 58, arm: 27, hip: 27, thigh: 30, calf: 24, shadow: 80 },
    palette: {
      outline: "#1d120b",
      skin: "#cf9259",
      skinShade: "#a96f3d",
      skinLight: "#eab27c",
      hair: "#1d1712",
      hairHi: "#3d2f24",
      iris: "#2b1d12",
      irisLight: "#6b4a2c",
      top: "#2f7f6b",
      topShade: "#1f5c4c",
      topLight: "#57a98e",
      shirt: "#f1e6cf",
      bottom: "#e9ddc3",
      bottomShade: "#c9b48a",
      shoe: "#8a5a30",
      shoeShade: "#6d4522",
      accent: "#c22f37",
      metal: "#d9b45b",
      lens: "transparent",
      lensGlint: "transparent",
      mouth: "#4a1d28",
      tongue: "#e86577",
      teeth: "#fff7e9",
      blush: "rgba(146, 84, 40, 0.32)",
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
  /** Flip the arm IK bend so elbows flare outward (hands-on-hips). */
  elbowOut?: boolean;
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
    case "hips":
      // Hands on hips, elbows flared: the classic village-street stance.
      return {
        ...base,
        near: { x: 66, y: -138 },
        far: { x: -66, y: -138 },
        shoulderLift: 6,
        elbowOut: true,
        lean: 0.02,
        headTilt: 0.03,
      };
    case "count":
      // Counting off points on the fingers, near hand up by the shoulder.
      return {
        ...base,
        near: { x: 92, y: -258 + Math.sin(t * 6) * 4 },
        far: { x: -72, y: -135 },
        point: true,
        lean: -0.02,
        headTilt: -0.02,
      };
    case "laugh":
      // Both hands (closed) to the belly, little jiggle on the punchline.
      return {
        ...base,
        near: { x: 30, y: -156 + Math.sin(t * 10) * 3 },
        far: { x: -30, y: -156 + Math.sin(t * 10 + 0.4) * 3 },
        open: false,
        lean: -0.045,
        headTilt: -0.05,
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
  else if (def.outfit === "shirt-lungi") drawShirtBackTorso(ctx, def.palette);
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
  ctx.moveTo(-54, -136);
  ctx.lineTo(54, -136);
  ctx.quadraticCurveTo(64, -104, 68, -64);
  ctx.quadraticCurveTo(0, -52, -68, -64);
  ctx.quadraticCurveTo(-64, -104, -54, -136);
  ctx.closePath();
  ctx.fillStyle = pal.bottom;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 6;
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.save();
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = pal.bottomShade;
  ctx.beginPath();
  ctx.moveTo(-54, -136);
  ctx.lineTo(-22, -136);
  ctx.lineTo(-28, -58);
  ctx.lineTo(-68, -64);
  ctx.quadraticCurveTo(-62, -100, -54, -136);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  line(ctx, 0, -132, 0, -60, pal.bottomShade, 3);
  line(ctx, 0, -82, 0, -58, pal.outline, 3);

  // Tailored blazer back: shoulders, nipped waist, flared hem.
  ctx.beginPath();
  ctx.moveTo(-50, -250);
  ctx.quadraticCurveTo(-68, -224, -56, -190);
  ctx.quadraticCurveTo(-46, -168, -48, -150);
  ctx.quadraticCurveTo(-58, -128, -64, -110);
  ctx.quadraticCurveTo(0, -96, 64, -110);
  ctx.quadraticCurveTo(58, -128, 48, -150);
  ctx.quadraticCurveTo(46, -168, 56, -190);
  ctx.quadraticCurveTo(68, -224, 50, -250);
  ctx.quadraticCurveTo(0, -264, -50, -250);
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
  ctx.moveTo(-50, -250);
  ctx.lineTo(-26, -256);
  ctx.lineTo(-22, -102);
  ctx.lineTo(-62, -110);
  ctx.quadraticCurveTo(-48, -140, -46, -170);
  ctx.quadraticCurveTo(-66, -214, -50, -250);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Shoulder highlights, centre back seam + vent.
  line(ctx, -46, -244, -30, -248, pal.topLight, 4);
  line(ctx, 46, -244, 30, -248, pal.topLight, 4);
  line(ctx, 0, -252, 0, -100, pal.topShade, 3);
  line(ctx, 0, -128, 0, -100, pal.outline, 3);
  // Yoke seam.
  line(ctx, -46, -214, 46, -214, pal.topShade, 2.5);
  // Gold half-belt.
  shapeRR(ctx, -28, -168, 56, 10, 4, pal.topLight, pal.outline, 3);
  fillEllipse(ctx, -20, -163, 3.6, 3.6, pal.outline);
  fillEllipse(ctx, -20, -163, 2.4, 2.4, pal.metal);
  fillEllipse(ctx, 20, -163, 3.6, 3.6, pal.outline);
  fillEllipse(ctx, 20, -163, 2.4, 2.4, pal.metal);
  // Collar.
  line(ctx, -30, -250, 30, -250, pal.topLight, 5);
}

function drawBackHead(ctx: Ctx, state: CharacterState, def: CharacterDef) {
  if (def.hair === "long") drawBackHeadLong(ctx, state, def);
  else if (def.hair === "village") drawBackHeadVillage(ctx, state, def);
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

function drawBackHeadVillage(ctx: Ctx, state: CharacterState, def: CharacterDef) {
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

  // Close-cropped village haircut from behind: a smooth dome following the
  // skull, flat nape line above the collar — no spikes, no tufts.
  ctx.beginPath();
  ctx.moveTo(-84, -332);
  ctx.quadraticCurveTo(-86, -390, -44, -412);
  ctx.quadraticCurveTo(0, -424, 44, -412);
  ctx.quadraticCurveTo(86, -390, 84, -332);
  ctx.quadraticCurveTo(82, -298, 54, -288);
  ctx.quadraticCurveTo(0, -280, -54, -288);
  ctx.quadraticCurveTo(-82, -298, -84, -332);
  ctx.closePath();
  ctx.fillStyle = pal.hair;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 6;
  ctx.lineJoin = "round";
  ctx.stroke();

  // Comb lines sweeping from the side part (viewer-left) across the crown.
  ctx.save();
  ctx.globalAlpha = 0.5;
  line(ctx, -48, -380, -16, -396, pal.hairHi, 4);
  line(ctx, -16, -396, 24, -400, pal.hairHi, 4);
  line(ctx, -36, -352, -2, -366, pal.hairHi, 4);
  line(ctx, -2, -366, 38, -368, pal.hairHi, 4);
  ctx.restore();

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

  // Gold sparkle hair clip (same side as the front view).
  drawHairClip(ctx, 60, -394, 12, pal);

  // Gold-framed pink earrings peeking past the hair.
  for (const side of [-1, 1] as const) {
    fillEllipse(ctx, side * 90, -250, 8, 8, pal.outline);
    fillEllipse(ctx, side * 90, -250, 6, 6, pal.metal);
    fillEllipse(ctx, side * 90, -250, 3.4, 3.4, pal.accent);
    fillEllipse(ctx, side * 88.4, -252.2, 1.3, 1.3, "#fff4d8");
    fillEllipse(ctx, side * 90, -238, 2.6, 3.4, pal.outline);
    fillEllipse(ctx, side * 90, -238, 1.4, 1.9, pal.metal);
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

  const lungi = def.outfit === "shirt-lungi";
  const legMain = far ? pal.bottomShade : pal.bottom;
  capsule(ctx, hipX, hipY, kx, ky, lungi ? b.thigh + 3 : b.thigh, legMain, pal.outline, 5);
  if (lungi) {
    // Lungi wraps the calf to just below the knee (accent border at the
    // hem), bare calf below it.
    const mx = kx + (ax - kx) * 0.45;
    const my = ky + (ay - ky) * 0.45;
    const bx = kx + (ax - kx) * 0.38;
    const by = ky + (ay - ky) * 0.38;
    const hx2 = kx + (ax - kx) * 0.58;
    const hy2 = ky + (ay - ky) * 0.58;
    capsule(ctx, kx, ky, mx, my, b.calf + 2, legMain, pal.outline, 5);
    capsule(ctx, bx, by, hx2, hy2, b.calf + 3, pal.accent, pal.outline, 2);
    capsule(ctx, mx, my, ax, ay, b.calf - 3, far ? pal.skinShade : pal.skin, pal.outline, 5);
  } else {
    capsule(ctx, kx, ky, ax, ay, b.calf, legMain, pal.outline, 5);
  }

  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(ka * 0.55);
  if (lungi) {
    // Bare foot in a flat chappal: skin foot over a brown sole + strap.
    shapeRR(ctx, -19, 2, 40, 9, 4, pal.shoe, pal.outline, 4);
    shapeRR(ctx, -16, -6, 34, 10, 5, far ? pal.skinShade : pal.skin, pal.outline, 3);
    line(ctx, -6, -3, 7, 2, pal.accent, 4);
  } else if (def.outfit === "blazer") {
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
  else if (def.outfit === "shirt-lungi") drawShirtTorso(ctx, def.palette);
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
  // Pencil skirt with a little flare at the hem.
  ctx.beginPath();
  ctx.moveTo(-54, -136);
  ctx.lineTo(54, -136);
  ctx.quadraticCurveTo(64, -104, 68, -64);
  ctx.quadraticCurveTo(0, -52, -68, -64);
  ctx.quadraticCurveTo(-64, -104, -54, -136);
  ctx.closePath();
  ctx.fillStyle = pal.bottom;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 6;
  ctx.lineJoin = "round";
  ctx.stroke();

  ctx.save();
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = pal.bottomShade;
  ctx.beginPath();
  ctx.moveTo(-54, -136);
  ctx.lineTo(-22, -136);
  ctx.lineTo(-28, -58);
  ctx.lineTo(-68, -64);
  ctx.quadraticCurveTo(-62, -100, -54, -136);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Skirt slit + crease.
  line(ctx, 0, -118, 0, -60, pal.bottomShade, 3);
  line(ctx, 36, -72, 42, -58, pal.bottomShade, 3);
  fillEllipse(ctx, 0, -116, 3.6, 3.6, pal.metal);

  // Tailored double-breasted blazer: nipped waist, flared hem.
  ctx.beginPath();
  ctx.moveTo(-50, -250);
  ctx.quadraticCurveTo(-68, -224, -56, -190);
  ctx.quadraticCurveTo(-46, -168, -48, -150);
  ctx.quadraticCurveTo(-58, -128, -64, -110);
  ctx.quadraticCurveTo(0, -96, 64, -110);
  ctx.quadraticCurveTo(58, -128, 48, -150);
  ctx.quadraticCurveTo(46, -168, 56, -190);
  ctx.quadraticCurveTo(68, -224, 50, -250);
  ctx.quadraticCurveTo(0, -264, -50, -250);
  ctx.closePath();
  ctx.fillStyle = pal.top;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 6;
  ctx.lineJoin = "round";
  ctx.stroke();

  // Left-side shade.
  ctx.save();
  ctx.globalAlpha = 0.34;
  ctx.fillStyle = pal.topShade;
  ctx.beginPath();
  ctx.moveTo(-50, -250);
  ctx.lineTo(-26, -256);
  ctx.lineTo(-22, -102);
  ctx.lineTo(-62, -110);
  ctx.quadraticCurveTo(-48, -140, -46, -170);
  ctx.quadraticCurveTo(-66, -214, -50, -250);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Shoulder highlights.
  line(ctx, -46, -244, -30, -248, pal.topLight, 4);
  line(ctx, 46, -244, 30, -248, pal.topLight, 4);

  // Blouse V-neck.
  ctx.beginPath();
  ctx.moveTo(-19, -256);
  ctx.lineTo(0, -190);
  ctx.lineTo(19, -256);
  ctx.closePath();
  ctx.fillStyle = pal.shirt;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 4;
  ctx.lineJoin = "round";
  ctx.stroke();
  // Collarbone hint in the blouse.
  line(ctx, -7, -246, 0, -234, pal.skinShade, 2.5);
  line(ctx, 7, -246, 0, -234, pal.skinShade, 2.5);

  // Gold pendant on a thin chain.
  line(ctx, -8, -254, 0, -226, pal.metal, 2.5);
  line(ctx, 8, -254, 0, -226, pal.metal, 2.5);
  fillEllipse(ctx, 0, -220, 6, 6.5, pal.outline);
  fillEllipse(ctx, 0, -220, 4.6, 5.1, pal.metal);
  fillEllipse(ctx, -1.4, -222, 1.6, 1.8, "#fff6d8");

  // Wide notched lapels.
  for (const side of [-1, 1] as const) {
    ctx.beginPath();
    ctx.moveTo(side * 20, -256);
    ctx.lineTo(side * 56, -236);
    ctx.lineTo(side * 36, -212);
    ctx.lineTo(side * 42, -202);
    ctx.lineTo(side * 12, -186);
    ctx.lineTo(side * 6, -198);
    ctx.closePath();
    ctx.fillStyle = side < 0 ? pal.top : pal.topLight;
    ctx.fill();
    ctx.strokeStyle = pal.outline;
    ctx.lineWidth = 4;
    ctx.lineJoin = "round";
    ctx.stroke();
  }

  // Double-breasted closure: centre seam + two columns of gold buttons.
  line(ctx, 0, -188, 0, -104, pal.outline, 3);
  line(ctx, 22, -194, 20, -112, pal.topShade, 3);
  for (const [bx, by] of [
    [-16, -166],
    [-16, -138],
    [16, -166],
    [16, -138],
  ] as const) {
    fillEllipse(ctx, bx, by, 6, 6, pal.outline);
    fillEllipse(ctx, bx, by, 4.4, 4.4, pal.metal);
    fillEllipse(ctx, bx - 1.2, by - 1.4, 1.4, 1.4, "#fff6d8");
  }

  // Pocket flaps with a hint of gold.
  line(ctx, -58, -122, -36, -118, pal.topLight, 4);
  line(ctx, 58, -122, 36, -118, pal.topLight, 4);
  fillEllipse(ctx, -37, -118, 2.2, 2.2, pal.metal);
  fillEllipse(ctx, 37, -118, 2.2, 2.2, pal.metal);

  // Waist shaping seam.
  line(ctx, -42, -142, 42, -142, pal.topShade, 2.5);
}

// ---------------------------------------------------------------------------
// Shirt + lungi (godavari): checked shirt, kanduva towel over one shoulder,
// lungi wrap panel with a bordered hem. Legs/arms branch on the outfit too.
// ---------------------------------------------------------------------------

function shirtPath(ctx: Ctx) {
  ctx.beginPath();
  ctx.moveTo(-56, -246);
  ctx.quadraticCurveTo(-72, -220, -62, -180);
  ctx.lineTo(-54, -134);
  ctx.quadraticCurveTo(0, -124, 54, -134);
  ctx.lineTo(62, -180);
  ctx.quadraticCurveTo(72, -220, 56, -246);
  ctx.closePath();
}

function drawShirtChecks(ctx: Ctx, pal: CharacterPalette) {
  ctx.save();
  shirtPath(ctx);
  ctx.clip();
  ctx.globalAlpha = 0.32;
  ctx.fillStyle = pal.topShade;
  for (const x of [-38, -14, 14, 38]) ctx.fillRect(x - 3, -252, 6, 132);
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = pal.topLight;
  for (const y of [-216, -186, -156]) ctx.fillRect(-62, y, 124, 5);
  ctx.restore();
}

function drawLungiPanel(ctx: Ctx, pal: CharacterPalette, front: boolean) {
  ctx.beginPath();
  ctx.moveTo(-56, -138);
  ctx.lineTo(56, -138);
  ctx.quadraticCurveTo(64, -104, 64, -84);
  ctx.quadraticCurveTo(0, -74, -64, -84);
  ctx.quadraticCurveTo(-64, -104, -56, -138);
  ctx.closePath();
  ctx.fillStyle = pal.bottom;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 6;
  ctx.lineJoin = "round";
  ctx.stroke();

  // Fold creases.
  ctx.save();
  ctx.globalAlpha = 0.55;
  line(ctx, -30, -134, -34, -82, pal.bottomShade, 3);
  line(ctx, 0, -136, 0, -78, pal.bottomShade, 3);
  line(ctx, 30, -134, 34, -82, pal.bottomShade, 3);
  ctx.restore();

  // Woven border at the hem.
  line(ctx, -58, -90, 58, -90, pal.accent, 6);
  line(ctx, -58, -97, 58, -97, pal.metal, 2);

  if (front) {
    // Front knot with two short tails.
    shapeEllipse(ctx, 36, -122, 7, 6, pal.bottomShade, pal.outline, 3);
    line(ctx, 40, -118, 52, -104, pal.accent, 4);
    line(ctx, 34, -116, 44, -100, pal.accent, 4);
  }
}

function drawKanduva(ctx: Ctx, pal: CharacterPalette, side: 1 | -1) {
  // Striped cotton towel over one shoulder, hanging front (and back).
  ctx.save();
  ctx.translate(side * 46, -198);
  ctx.rotate(side * 0.1);
  shapeRR(ctx, -16, -60, 32, 120, 5, pal.shirt, pal.outline, 4);
  fillRR(ctx, -16, -60, 32, 11, 3, pal.accent);
  fillRR(ctx, -16, -52, 32, 4, 2, pal.metal);
  fillRR(ctx, -16, 38, 32, 11, 3, pal.accent);
  fillRR(ctx, -16, 30, 32, 4, 2, pal.metal);
  for (const fx of [-10, -3, 4, 11]) line(ctx, fx, 60, fx + (fx > 0 ? 2 : -2), 70, pal.shirt, 3);
  ctx.restore();
}

function drawShirtTorso(ctx: Ctx, pal: CharacterPalette) {
  shirtPath(ctx);
  ctx.fillStyle = pal.top;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 6;
  ctx.lineJoin = "round";
  ctx.stroke();

  drawShirtChecks(ctx, pal);

  // Left-side shade.
  ctx.save();
  shirtPath(ctx);
  ctx.clip();
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = pal.topShade;
  ctx.fillRect(-74, -252, 26, 134);
  ctx.restore();

  // Inner-shirt V + collar flaps.
  ctx.beginPath();
  ctx.moveTo(-21, -254);
  ctx.lineTo(0, -222);
  ctx.lineTo(21, -254);
  ctx.closePath();
  ctx.fillStyle = pal.shirt;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 4;
  ctx.lineJoin = "round";
  ctx.stroke();
  for (const side of [-1, 1] as const) {
    ctx.beginPath();
    ctx.moveTo(side * 18, -254);
    ctx.lineTo(side * 38, -238);
    ctx.lineTo(side * 16, -226);
    ctx.closePath();
    ctx.fillStyle = pal.topShade;
    ctx.fill();
    ctx.strokeStyle = pal.outline;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Button placket.
  line(ctx, 0, -222, 0, -140, pal.topShade, 4);
  for (const by of [-204, -180, -156]) shapeEllipse(ctx, 0, by, 5, 5, pal.shirt, pal.outline, 3);

  // Chest pocket (viewer-left).
  shapeRR(ctx, -46, -198, 28, 26, 3, pal.topShade, pal.outline, 3);
  line(ctx, -46, -190, -18, -190, pal.outline, 3);

  drawLungiPanel(ctx, pal, true);
  drawKanduva(ctx, pal, 1);
}

function drawShirtBackTorso(ctx: Ctx, pal: CharacterPalette) {
  shirtPath(ctx);
  ctx.fillStyle = pal.top;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 6;
  ctx.lineJoin = "round";
  ctx.stroke();

  drawShirtChecks(ctx, pal);

  // Centre back seam + shoulder yoke.
  line(ctx, 0, -250, 0, -136, pal.topShade, 4);
  line(ctx, -46, -208, 46, -208, pal.topShade, 3);

  drawLungiPanel(ctx, pal, false);
  drawKanduva(ctx, pal, -1);
}

function drawHead(ctx: Ctx, state: CharacterState, def: CharacterDef) {
  if (def.hair === "long") drawHeadLong(ctx, state, def);
  else if (def.hair === "village") drawHeadVillage(ctx, state, def);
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

  if (def.mustache) drawMustache(ctx, pal);
  drawMouth(ctx, state.mouth, pal);

  ctx.restore();
}

/**
 * Village haircut (godavari): short, flat hair combed to one side with a
 * visible parting — the everyday rural Indian men's cut. A smooth dome
 * hugging the skull (lower profile than the geek's spikes), a side-swept
 * fringe hairline, a thin scalp line at the part, comb strokes, and slim
 * sideburns. No points anywhere.
 */
function drawHeadVillage(ctx: Ctx, state: CharacterState, def: CharacterDef) {
  const pal = def.palette;
  ctx.save();
  ctx.translate(0, -270);
  ctx.rotate(state.headTilt);
  ctx.translate(0, 270);

  // Neck.
  shapeRR(ctx, -14, -294, 28, 44, 8, pal.skin, pal.outline, 5);

  // Hair silhouette behind the face: smooth skull-hugging dome.
  ctx.beginPath();
  ctx.moveTo(-84, -330);
  ctx.quadraticCurveTo(-88, -392, -46, -416);
  ctx.quadraticCurveTo(0, -430, 46, -416);
  ctx.quadraticCurveTo(88, -392, 84, -330);
  ctx.quadraticCurveTo(80, -290, 48, -284);
  ctx.lineTo(-48, -284);
  ctx.quadraticCurveTo(-80, -290, -84, -330);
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

  // Combed hair mass over the forehead: side-swept fringe, hairline higher
  // at the viewer-left temple and sweeping gently down to the right.
  ctx.beginPath();
  ctx.moveTo(-80, -360);
  ctx.quadraticCurveTo(-84, -394, -42, -412);
  ctx.quadraticCurveTo(0, -422, 44, -410);
  ctx.quadraticCurveTo(80, -396, 78, -346);
  ctx.quadraticCurveTo(42, -350, 6, -358);
  ctx.quadraticCurveTo(-32, -366, -60, -364);
  ctx.quadraticCurveTo(-73, -363, -80, -360);
  ctx.closePath();
  ctx.fillStyle = pal.hair;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";
  ctx.stroke();

  // Scalp line at the side parting (viewer-left of centre), combed back.
  ctx.save();
  ctx.globalAlpha = 0.85;
  line(ctx, -44, -402, -30, -360, pal.skinLight, 3);
  ctx.restore();

  // Comb strokes following the sweep + a soft crown highlight.
  ctx.save();
  ctx.globalAlpha = 0.5;
  line(ctx, -56, -388, -20, -374, pal.hairHi, 3.5);
  line(ctx, -20, -374, 28, -364, pal.hairHi, 3.5);
  line(ctx, -44, -402, -6, -390, pal.hairHi, 3.5);
  line(ctx, -6, -390, 36, -382, pal.hairHi, 3.5);
  ctx.restore();

  // Slim sideburns.
  fillRR(ctx, -80, -352, 10, 28, 4, pal.hair);
  fillRR(ctx, 70, -348, 10, 28, 4, pal.hair);

  drawOpenEyes(ctx, state, pal, false);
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

  if (def.mustache) drawMustache(ctx, pal);
  drawMouth(ctx, state.mouth, pal);

  ctx.restore();
}

function drawHairClip(ctx: Ctx, x: number, y: number, r: number, pal: CharacterPalette) {
  // Four-point sparkle clip: gold with a pink gem centre.
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.28);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.4;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = pal.metal;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 4;
  ctx.lineJoin = "round";
  ctx.stroke();
  fillEllipse(ctx, 0, 0, r * 0.34, r * 0.34, pal.accent);
  fillEllipse(ctx, -r * 0.12, -r * 0.14, r * 0.12, r * 0.12, "#ffffff");
  ctx.restore();
}

function drawHeadLong(ctx: Ctx, state: CharacterState, def: CharacterDef) {
  const pal = def.palette;
  const t = state.t;
  ctx.save();
  ctx.translate(0, -270);
  ctx.rotate(state.headTilt);
  ctx.translate(0, 270);

  // Neck.
  shapeRR(ctx, -11, -294, 22, 48, 8, pal.skin, pal.outline, 5);

  // Long hair falling behind the shoulders.
  for (const side of [-1, 1] as const) {
    const sway = Math.sin(t * 1.6 + side * 0.8) * 3;
    ctx.beginPath();
    ctx.moveTo(side * 80, -374);
    ctx.quadraticCurveTo(side * 112, -332, side * 104 + sway, -258);
    ctx.quadraticCurveTo(side * 100 + sway, -214, side * 70 + sway, -200);
    ctx.quadraticCurveTo(side * 48 + sway, -200, side * 46, -238);
    ctx.lineTo(side * 46, -320);
    ctx.closePath();
    ctx.fillStyle = pal.hair;
    ctx.fill();
    ctx.strokeStyle = pal.outline;
    ctx.lineWidth = 6;
    ctx.lineJoin = "round";
    ctx.stroke();
  }

  // Crown volume.
  shapeEllipse(ctx, 0, -362, 95, 86, pal.hair, pal.outline, 6);

  // Face: soft heart shape, full cheeks and a gently tapered chin.
  ctx.beginPath();
  ctx.moveTo(0, -398);
  ctx.bezierCurveTo(44, -398, 72, -374, 72, -336);
  ctx.bezierCurveTo(72, -300, 46, -270, 16, -264);
  ctx.quadraticCurveTo(0, -261, -16, -264);
  ctx.bezierCurveTo(-46, -270, -72, -300, -72, -336);
  ctx.bezierCurveTo(-72, -374, -44, -398, 0, -398);
  ctx.closePath();
  ctx.fillStyle = pal.skin;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 6;
  ctx.lineJoin = "round";
  ctx.stroke();

  // Side locks framing the cheeks.
  for (const side of [-1, 1] as const) {
    const sway = Math.sin(t * 1.5 + side * 0.6) * 2;
    ctx.beginPath();
    ctx.moveTo(side * 82, -364);
    ctx.quadraticCurveTo(side * 104, -316, side * 86 + sway, -264);
    ctx.quadraticCurveTo(side * 78 + sway, -240, side * 64 + sway, -234);
    ctx.quadraticCurveTo(side * 66, -274, side * 62, -304);
    ctx.quadraticCurveTo(side * 60, -338, side * 66, -362);
    ctx.closePath();
    ctx.fillStyle = pal.hair;
    ctx.fill();
    ctx.strokeStyle = pal.outline;
    ctx.lineWidth = 5;
    ctx.lineJoin = "round";
    ctx.stroke();
    ctx.save();
    ctx.globalAlpha = 0.55;
    line(ctx, side * 82, -338, side * 86 + sway * 0.5, -286, pal.hairHi, 4);
    ctx.restore();
  }

  // Soft swept bangs with a smooth forehead edge (no sharp peak).
  ctx.beginPath();
  ctx.moveTo(-86, -354);
  ctx.quadraticCurveTo(-106, -414, -58, -438);
  ctx.quadraticCurveTo(0, -460, 58, -438);
  ctx.quadraticCurveTo(106, -414, 86, -354);
  ctx.quadraticCurveTo(78, -386, 54, -397);
  ctx.quadraticCurveTo(26, -408, -2, -400);
  ctx.quadraticCurveTo(-34, -391, -58, -393);
  ctx.quadraticCurveTo(-77, -395, -86, -354);
  ctx.closePath();
  ctx.fillStyle = pal.hair;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";
  ctx.stroke();

  // Sleek fringe highlights.
  ctx.save();
  ctx.globalAlpha = 0.65;
  line(ctx, -46, -434, -62, -414, pal.hairHi, 4);
  line(ctx, -62, -414, -68, -400, pal.hairHi, 3);
  line(ctx, 40, -432, 56, -414, pal.hairHi, 4);
  line(ctx, 56, -414, 62, -402, pal.hairHi, 3);
  ctx.restore();

  // Gold sparkle hair clip on the swept side.
  drawHairClip(ctx, 60, -394, 12, pal);

  // Gold-framed pink earrings with a tiny drop.
  for (const side of [-1, 1] as const) {
    fillEllipse(ctx, side * 84, -250, 8.5, 8.5, pal.outline);
    fillEllipse(ctx, side * 84, -250, 6.4, 6.4, pal.metal);
    fillEllipse(ctx, side * 84, -250, 3.6, 3.6, pal.accent);
    fillEllipse(ctx, side * 82.4, -252.4, 1.4, 1.4, "#fff4d8");
    fillEllipse(ctx, side * 84, -238, 2.8, 3.6, pal.outline);
    fillEllipse(ctx, side * 84, -238, 1.5, 2, pal.metal);
  }

  // Eyes: big glossy amber eyes, upper lashes, no glasses.
  drawOpenEyes(ctx, state, pal, true);
  drawBrows(ctx, state, pal, true);

  // Tiny button nose.
  ctx.save();
  ctx.globalAlpha = 0.8;
  fillEllipse(ctx, 0, -317, 3.4, 2.4, pal.skinShade);
  ctx.restore();
  fillEllipse(ctx, -1, -318.4, 1.6, 1.2, pal.skinLight);

  // Blush + freckles.
  fillEllipse(ctx, -46, -305, 11.5, 5.5, pal.blush);
  fillEllipse(ctx, 46, -305, 11.5, 5.5, pal.blush);
  ctx.save();
  ctx.globalAlpha = 0.4;
  for (const [fx, fy] of [
    [-51, -298],
    [-44, -296],
    [-57, -301],
    [51, -298],
    [44, -296],
    [57, -301],
  ] as const) {
    fillEllipse(ctx, fx, fy, 1.5, 1.5, pal.skinShade);
  }
  ctx.restore();

  drawMouth(ctx, state.mouth, pal, 0.82);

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

/** Eyes without a frame: glossy amber eyes with soft upper lashes (female / no-glasses adults). */
function drawOpenEyes(ctx: Ctx, state: CharacterState, pal: CharacterPalette, lashes: boolean) {
  for (const side of [-1, 1] as const) {
    const cx = side * 34;
    const cy = -340;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, 1 - state.blink * 0.94);

    // Sclera with a soft outline.
    shapeEllipse(ctx, 0, 0, 17, 18, pal.shirt, pal.outline, 3);

    // Iris + pupil, clipped to the sclera.
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, 15.5, 16.5, 0, 0, Math.PI * 2);
    ctx.clip();
    const px = state.lookX * 5;
    const py = state.lookY * 4 + 1;
    fillEllipse(ctx, px, py, 12.5, 14.5, pal.iris);
    // Warm lower glow.
    fillEllipse(ctx, px, py + 6, 8.5, 7, pal.irisLight);
    // Pupil.
    fillEllipse(ctx, px, py - 1.5, 6, 7.4, "#241220");
    // Upper-lid shadow across the top of the iris.
    ctx.save();
    ctx.globalAlpha = 0.28;
    fillEllipse(ctx, px, py - 13, 14, 6.5, "#1a1028");
    ctx.restore();
    // Highlights.
    fillEllipse(ctx, px - 4.6, py - 6.4, 4.2, 4.7, "#ffffff");
    fillEllipse(ctx, px + 4.6, py + 5.2, 2.2, 2.2, "rgba(255,255,255,0.9)");
    fillEllipse(ctx, px + 6.4, py - 5.4, 1.3, 1.3, "rgba(255,255,255,0.75)");
    ctx.restore();

    if (lashes) {
      // Thick upper lash line with an upturned outer flick.
      ctx.beginPath();
      ctx.moveTo(-16 * side, -5);
      ctx.quadraticCurveTo(-2 * side, -23, 17 * side, -8);
      ctx.strokeStyle = pal.outline;
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.stroke();
      line(ctx, 16 * side, -8, 25 * side, -15, pal.outline, 4);
      line(ctx, 22 * side, -12, 27 * side, -18, pal.outline, 2.5);
    }
    ctx.restore();
  }
}

function drawBrows(ctx: Ctx, state: CharacterState, pal: CharacterPalette, thin: boolean) {
  if (thin) {
    // Soft arched brows, well below the fringe.
    const y = -376 - state.browRaise * 7;
    for (const side of [-1, 1] as const) {
      ctx.save();
      ctx.translate(side * 35, y);
      ctx.rotate(side * -state.browTilt * 0.7 + side * 0.045);
      ctx.beginPath();
      ctx.moveTo(-14 * side, 3);
      ctx.quadraticCurveTo(-2 * side, -5, 14 * side, 1);
      ctx.strokeStyle = pal.hair;
      ctx.lineWidth = 4.5;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.restore();
    }
    return;
  }
  const y = -384 - state.browRaise * 6;
  const w = 36;
  const h = 8;
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(side * 36, y);
    ctx.rotate(side * -state.browTilt);
    fillRR(ctx, -w / 2, -h / 2, w, h, h / 2, pal.hair);
    ctx.restore();
  }
}

/** Thick moustache between nose (y-315) and mouth (y-292); drawn before
 *  the mouth so open lip-sync shapes break through its centre. */
function drawMustache(ctx: Ctx, pal: CharacterPalette) {
  fillEllipse(ctx, -15, -304, 17, 5.5, pal.hair);
  fillEllipse(ctx, 15, -304, 17, 5.5, pal.hair);
  fillRR(ctx, -9, -307, 18, 8, 3, pal.hair);
  line(ctx, -29, -306, -38, -311, pal.hair, 4);
  line(ctx, 29, -306, 38, -311, pal.hair, 4);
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
  const bend = g.elbowOut ? -side : side;
  const { ex, ey, hx, hy } = solveIK(shoulderX, shoulderY, target.x, target.y, 62, 58, bend);
  const sleeve = far ? pal.topShade : pal.top;
  const cuff = def.outfit === "blazer" ? pal.shirt : far ? pal.top : pal.topLight;
  const skin = far ? pal.skinShade : pal.skin;
  const rolled = def.outfit === "shirt-lungi";

  capsule(ctx, shoulderX, shoulderY, ex, ey, b.arm, sleeve, pal.outline, 5);
  // Rolled-up shirt sleeves: bare forearm below the elbow cuff.
  capsule(ctx, ex, ey, hx, hy, b.arm - 5, rolled ? skin : sleeve, pal.outline, 5);

  // Cuff band (at the elbow for rolled sleeves, at the wrist otherwise).
  const cuffAt = rolled ? 0.16 : 0.84;
  const cx = ex + (hx - ex) * cuffAt;
  const cy = ey + (hy - ey) * cuffAt;
  capsule(ctx, cx, cy, cx + (hx - ex) * (rolled ? 0.04 : 0.06), cy + (hy - ey) * (rolled ? 0.04 : 0.06), b.arm - (rolled ? 6 : 3), cuff, pal.outline, 3);

  // Pendant accents on blazer cuffs.
  if (def.outfit === "blazer") {
    const dx = hx - ex;
    const dy = hy - ey;
    const len = Math.max(1, Math.hypot(dx, dy));
    fillEllipse(ctx, cx - (dy / len) * 4, cy + (dx / len) * 4, 3, 3, pal.outline);
    fillEllipse(ctx, cx - (dy / len) * 4, cy + (dx / len) * 4, 2, 2, pal.metal);
  }

  // Pointing applies to the near hand only — the far hand stays a fist
  // (drawing an index finger on both hands left a stick on the hanging arm).
  drawHand(ctx, hx, hy, Math.atan2(hy - ey, hx - ex), g.open, g.point && !far, skin, pal, state, far);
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
  // Local axes: +x along the forearm toward the fingertips.
  shapeEllipse(ctx, 0, 0, 13, 12, skin, pal.outline, 4);

  if (point) {
    // Two fingers extended together (index + middle): a single raised
    // finger reads as an offensive gesture, a pair reads as pointing /
    // counting. Thumb bump below; ring/little fingers stay curled.
    capsule(ctx, 4, -3.5, 27, -3.5, 6, skin, pal.outline, 2.5);
    capsule(ctx, 4, 3.5, 25, 3.5, 6, skin, pal.outline, 2.5);
    shapeEllipse(ctx, 6, 8, 5.5, 4.5, skin, pal.outline, 3);
  } else if (open) {
    // Splayed fingers: four chunky capsules fanning from the palm + thumb.
    const tips: Array<[number, number]> = [
      [21, -11],
      [25, -4],
      [25, 4],
      [21, 11],
    ];
    tips.forEach(([tx, ty], i) => {
      capsule(ctx, 6, -7 + i * 4.5, tx, ty, 6, skin, pal.outline, 2.5);
    });
    capsule(ctx, 1, 7, 9, 15, 5.5, skin, pal.outline, 2.5);
  } else {
    // Closed fist: nothing protrudes. A thumb bump on the lower side plus
    // knuckle grooves inside the hand read as curled fingers at this scale
    // (protruding finger capsules read as sticks in hanging/hips poses).
    shapeEllipse(ctx, 8, 6, 6, 5, skin, pal.outline, 3);
    line(ctx, 2, -8, 2, 2, pal.outline, 2.5);
    line(ctx, 7, -7, 7, 3, pal.outline, 2.5);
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
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = "#05030b";
  ctx.beginPath();
  const shadowRx = mode === "crawl" ? 82 : 62;
  ctx.ellipse(state.x, state.y + 2, shadowRx * state.scale, 11 * state.scale, 0, 0, Math.PI * 2);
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
  const amt = clamp(state.walkAmount, 0, 1);
  const phase = state.walkPhase;
  const bob = Math.abs(Math.sin(phase)) * 2.5 * amt;
  // Diagonal gait: near arm + far leg swing together, opposite pair mirrors them.
  const swing = Math.sin(phase) * amt;
  const liftPos = Math.max(0, Math.cos(phase)) * amt;
  const liftNeg = Math.max(0, -Math.cos(phase)) * amt;

  ctx.save();
  ctx.translate(0, -bob);

  // Far side limbs (shaded, behind the body).
  drawBabyCrawlArm(ctx, 22, -62, -swing, liftNeg * 10, pal, true);
  drawBabyCrawlLeg(ctx, -30, -48, swing * 0.8, liftPos * 7, pal, true);

  // Onesie torso: rounded bean from hips to shoulders.
  ctx.save();
  ctx.translate(-8, -56);
  ctx.rotate(-0.1);
  shapeEllipse(ctx, 0, 0, 40, 27, pal.top, pal.outline, 6);
  // Back shade along the lower-rear side.
  ctx.save();
  ctx.globalAlpha = 0.32;
  ctx.fillStyle = pal.topShade;
  ctx.beginPath();
  ctx.ellipse(0, 0, 40, 27, 0, Math.PI * 0.55, Math.PI * 1.45);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Soft highlight along the back.
  ctx.save();
  ctx.globalAlpha = 0.5;
  fillEllipse(ctx, -6, -12, 22, 7, pal.topLight);
  ctx.restore();
  ctx.restore();

  // Little snaps down the onesie's back.
  for (const bx of [-30, -20, -10]) {
    fillEllipse(ctx, bx, -68, 2.2, 2.2, pal.shirt);
  }

  // Near-side leg + arm.
  drawBabyCrawlLeg(ctx, -22, -50, -swing * 0.8, liftNeg * 7, pal, false);
  drawBabyCrawlArm(ctx, 12, -64, swing, liftPos * 11, pal, false);

  // Big head leading the crawl.
  ctx.save();
  ctx.translate(46, -92);
  ctx.rotate(-0.05);
  drawBabyHead(ctx, state, pal);
  ctx.restore();

  ctx.restore();
}

function drawBabyCrawlArm(
  ctx: Ctx,
  sx: number,
  sy: number,
  swing: number,
  lift: number,
  pal: CharacterPalette,
  far: boolean,
) {
  const suit = far ? pal.topShade : pal.top;
  const skin = far ? pal.skinShade : pal.skin;
  const hx = sx + 22 + swing * 8;
  const hy = -12 - lift;
  // Elbow bows slightly back so the arm reads as a soft bend.
  const ex = (sx + hx) * 0.5 - 5;
  const ey = (sy + hy) * 0.5 - 2;
  capsule(ctx, sx, sy, ex, ey, 13.5, suit, pal.outline, 5.5);
  capsule(ctx, ex, ey, hx, hy - 4, 11.5, suit, pal.outline, 5.5);
  // Hand planted flat on the floor.
  shapeEllipse(ctx, hx, hy + 2, 11.5, 9.5, skin, pal.outline, 4.5);
}

function drawBabyCrawlLeg(
  ctx: Ctx,
  hipX: number,
  hipY: number,
  swing: number,
  lift: number,
  pal: CharacterPalette,
  far: boolean,
) {
  const suit = far ? pal.topShade : pal.top;
  const boot = far ? pal.shoeShade : pal.shoe;
  // Knee planted on the floor; foot tucked out behind the knee.
  const kx = hipX + 20 + swing * 6;
  const ky = -15;
  const fx = kx - 25 + swing * 3;
  const fy = -11 - lift;
  capsule(ctx, hipX, hipY, kx, ky, 15, suit, pal.outline, 5.5);
  capsule(ctx, kx, ky, fx, fy, 12.5, suit, pal.outline, 5.5);
  shapeEllipse(ctx, fx - 2, fy + 2, 13, 10, boot, pal.outline, 4.5);
}

function drawBabySit(ctx: Ctx, state: CharacterState, pal: CharacterPalette, wave: boolean) {
  const t = state.t;
  const breathe = Math.sin(t * 2.6) * 1.2;

  // Chubby bent legs with rounded booties, drawn behind the onesie.
  for (const side of [-1, 1] as const) {
    const suit = side === -1 ? pal.topShade : pal.top;
    const boot = side === -1 ? pal.shoeShade : pal.shoe;
    capsule(ctx, side * 17, -40, side * 30, -24, 15.5, suit, pal.outline, 5.5);
    capsule(ctx, side * 30, -24, side * 39, -15, 13, suit, pal.outline, 5.5);
    ctx.save();
    ctx.translate(side * 43, -11);
    ctx.rotate(side * 0.25);
    shapeEllipse(ctx, 0, 0, 12.5, 9, boot, pal.outline, 4.5);
    ctx.restore();
  }

  ctx.save();
  ctx.translate(0, breathe);

  // Onesie: little pear body, round belly, narrow shoulders.
  ctx.beginPath();
  ctx.moveTo(-26, -86);
  ctx.quadraticCurveTo(-38, -74, -37, -54);
  ctx.quadraticCurveTo(-38, -32, -18, -27);
  ctx.lineTo(18, -27);
  ctx.quadraticCurveTo(38, -32, 37, -54);
  ctx.quadraticCurveTo(38, -74, 26, -86);
  ctx.quadraticCurveTo(0, -94, -26, -86);
  ctx.closePath();
  ctx.fillStyle = pal.top;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 6;
  ctx.lineJoin = "round";
  ctx.stroke();

  // Side shade + round belly highlight.
  ctx.save();
  ctx.globalAlpha = 0.32;
  ctx.fillStyle = pal.topShade;
  ctx.beginPath();
  ctx.moveTo(-26, -86);
  ctx.quadraticCurveTo(-38, -74, -37, -54);
  ctx.quadraticCurveTo(-38, -32, -18, -27);
  ctx.lineTo(-6, -27);
  ctx.quadraticCurveTo(-20, -50, -12, -88);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = 0.5;
  fillEllipse(ctx, 5, -60, 19, 16, pal.topLight);
  ctx.restore();

  // Snap placket + tiny heart badge.
  for (const by of [-78, -66]) {
    fillEllipse(ctx, 0, by, 3.2, 3.2, pal.outline);
    fillEllipse(ctx, 0, by, 2, 2, pal.shirt);
  }
  pixelHeart(ctx, 17, -74, 1.5, pal.accent);

  // Arms sprout from the shoulder seams.
  drawBabySitArm(ctx, -26, -78, -32, -44, pal);
  if (wave) {
    const wx = 60 + Math.sin(t * 13) * 10;
    const wy = -130 + Math.cos(t * 13) * 4;
    drawBabySitArm(ctx, 26, -78, wx, wy, pal);
  } else {
    drawBabySitArm(ctx, 26, -78, 32, -44, pal);
  }

  ctx.restore();

  // Head.
  ctx.save();
  ctx.translate(0, -126 + breathe);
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
) {
  const ang = Math.atan2(hy - sy, hx - sx);
  const len = Math.hypot(hx - sx, hy - sy);
  // Gentle bend at the elbow, bowing outward.
  const nx = -Math.sin(ang);
  const ny = Math.cos(ang);
  const mx = sx + Math.cos(ang) * len * 0.5 + nx * 5;
  const my = sy + Math.sin(ang) * len * 0.5 + ny * 5;
  capsule(ctx, sx, sy, mx, my, 13.5, pal.top, pal.outline, 5.5);
  capsule(ctx, mx, my, hx, hy, 12.5, pal.top, pal.outline, 5.5);

  // Mitten-like hand with a thumb nub.
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(ang);
  shapeEllipse(ctx, 6, 0, 11.5, 11, pal.skin, pal.outline, 4);
  shapeEllipse(ctx, 2, -9.5, 4.8, 6, pal.skin, pal.outline, 3.2);
  ctx.restore();
}

/** Head is drawn around the origin (head centre). No glasses. */
function drawBabyHead(ctx: Ctx, state: CharacterState, pal: CharacterPalette) {
  // Ears.
  for (const side of [-1, 1] as const) {
    shapeEllipse(ctx, side * 52, 4, 9.5, 11, pal.skin, pal.outline, 4.5);
    fillEllipse(ctx, side * 52, 4, 4, 5.5, pal.skinShade);
  }

  // Head.
  shapeEllipse(ctx, 0, 0, 53, 47, pal.skin, pal.outline, 6);

  // Soft jaw warmth.
  ctx.save();
  ctx.globalAlpha = 0.16;
  fillEllipse(ctx, 0, 31, 20, 6, pal.skinShade);
  ctx.restore();

  // Hair: soft cap + one cute swoosh curl.
  ctx.save();
  ctx.translate(-8, -42);
  ctx.rotate(-0.2);
  shapeEllipse(ctx, 0, 0, 25, 9.5, pal.hair, pal.outline, 4.5);
  ctx.restore();
  ctx.save();
  ctx.translate(7, -48);
  ctx.rotate(0.5);
  shapeEllipse(ctx, 0, 0, 8.5, 12.5, pal.hair, pal.outline, 4.5);
  ctx.restore();
  line(ctx, -22, -45, -10, -49, pal.hairHi, 3.5);
  line(ctx, 7, -55, 12, -49, pal.hairHi, 3);

  // Big glossy eyes.
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(side * 19, -3);
    ctx.scale(1, 1 - state.blink * 0.93);
    shapeEllipse(ctx, 0, 0, 11, 13, pal.shirt, pal.outline, 2.8);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, 9.6, 11.6, 0, 0, Math.PI * 2);
    ctx.clip();
    const px = state.lookX * 3.8;
    const py = state.lookY * 3.4 + 1;
    fillEllipse(ctx, px, py, 7, 8.6, pal.hair);
    fillEllipse(ctx, px, py + 4, 4.6, 4.4, pal.irisLight);
    fillEllipse(ctx, px, py - 0.6, 3.8, 4.8, "#1a1024");
    fillEllipse(ctx, px - 2.8, py - 4, 2.6, 3, "#ffffff");
    fillEllipse(ctx, px + 2.8, py + 3.6, 1.3, 1.3, "rgba(255,255,255,0.9)");
    ctx.restore();
    ctx.restore();
  }

  // Soft little brows.
  const by = -21 - state.browRaise * 4;
  ctx.save();
  ctx.strokeStyle = pal.hair;
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  for (const side of [-1, 1] as const) {
    ctx.beginPath();
    ctx.moveTo(side * 27, by + 1);
    ctx.quadraticCurveTo(side * 20, by - 3.5, side * 11, by - 1);
    ctx.stroke();
  }
  ctx.restore();

  // Cheeks + nose.
  fillEllipse(ctx, -34, 13, 10, 5.5, pal.blush);
  fillEllipse(ctx, 34, 13, 10, 5.5, pal.blush);
  fillEllipse(ctx, 0, 6, 2.8, 2.2, pal.skinShade);

  // Mouth.
  drawMouthAt(ctx, state.mouth, pal, 22, 0.62);
}
