import { blitWorld, renderWorld, sampleCamera, type CameraKey } from "../engine/camera";
import { drawCharacter } from "../engine/character";
import { FPS } from "../engine/constants";
import { clamp, smoothstep, type Ctx } from "../engine/draw";
import { getFormat, type StageFormat } from "../engine/format";
import type { CharacterKind, CharacterState, Gesture } from "../engine/types";
import type { WeatherPreset } from "../engine/weather";
import { drawSet, type SetId } from "../sets";
import { HOUSE_DOOR_LANDSCAPE } from "../sets/houseExteriorLandscape";

/**
 * Set gallery: one short camera-moved showcase per background set, with the
 * cast placed via the set registry's suggested floor lines. Useful for
 * eyeballing every background in a single render, and as a worked example of
 * `drawSet` + `CameraKey`.
 *
 * Each format gets its own native framing (portrait 540x960, landscape
 * 960x540): camera keys and cast blocking are composed per stage, never
 * cropped or letterboxed.
 */

export interface GallerySegment {
  set: SetId;
  weather: WeatherPreset;
  cameraLabel: string;
  camera: CameraKey[];
  actors: (ctx: Ctx, local: number, t: number) => void;
}

export const GALLERY_SEGMENT_SECONDS = 2.2;
export const GALLERY_SEGMENT_FRAMES = Math.round(GALLERY_SEGMENT_SECONDS * FPS);

function blinkAt(t: number, times: number[]) {
  let b = 0;
  for (const bt of times) {
    const d = Math.abs(t - bt);
    if (d < 0.075) b = Math.max(b, 1 - d / 0.075);
  }
  return smoothstep(b);
}

function actor(
  kind: CharacterKind,
  x: number,
  y: number,
  scale: number,
  t: number,
  extra: Partial<CharacterState> = {},
): CharacterState {
  return {
    x,
    y,
    scale,
    flip: 1,
    t,
    walkPhase: 0,
    walkAmount: 0,
    jumpT: null,
    gesture: "explain",
    mouth: "X",
    blink: blinkAt(t, [0.86, 1.72, 2.4, 3.3, 4.15]),
    lookX: 0.04,
    lookY: 0.02,
    browRaise: 0.22,
    browTilt: 0,
    headTilt: Math.sin(t * 1.5) * 0.012,
    lean: -0.012,
    kind,
    ...extra,
  };
}

function groundPool(ctx: Ctx, x: number, y: number, color: string, radius: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius * 0.5, radius * 2, radius);
  ctx.restore();
}

function gestureFor(local: number, main: Gesture, alt: Gesture = "wave"): Gesture {
  return local > 1.46 && local < 2.06 ? alt : main;
}

// ---------------------------------------------------------------------------
// Portrait (540x960) gallery
// ---------------------------------------------------------------------------

function portraitSegments(): GallerySegment[] {
  return [
    {
      set: "house-office",
      weather: "clear-night",
      cameraLabel: "PUSH-IN",
      camera: [
        { t: 0, x: 270, y: 488, zoom: 1.0 },
        { t: 2.2, x: 270, y: 520, zoom: 1.3 },
      ],
      actors: (ctx, local, t) => {
        const g = gestureFor(local, "explain");
        const female = actor("female", 270, 700, 0.98, t, {
          gesture: g,
          lookX: Math.sin(t * 0.9) * 0.05,
          browRaise: g === "wave" ? 0.42 : 0.22,
          headTilt: g === "wave" ? -0.024 : Math.sin(t * 1.6) * 0.012,
        });
        groundPool(ctx, female.x, female.y + 6, "rgba(255, 140, 180, 0.13)", 96);
        drawCharacter(ctx, female);
      },
    },
    {
      set: "whiteboard-room",
      weather: "clear-night",
      cameraLabel: "PAN-UP",
      camera: [
        { t: 0, x: 276, y: 532, zoom: 1.05 },
        { t: 2.2, x: 270, y: 472, zoom: 1.1 },
      ],
      actors: (ctx, local, t) => {
        const g = gestureFor(local, "point", "explain");
        const geek = actor("geek", 262, 704, 1.0, t, {
          gesture: g,
          lookX: -0.06,
          lookY: -0.04,
          browRaise: g === "explain" ? 0.34 : 0.2,
          headTilt: g === "explain" ? 0.018 : -0.012,
          lean: -0.016,
        });
        groundPool(ctx, geek.x, geek.y + 6, "rgba(255, 180, 90, 0.16)", 96);
        drawCharacter(ctx, geek);
      },
    },
    {
      set: "server-room",
      weather: "clear-night",
      cameraLabel: "PUNCH-IN",
      camera: [
        { t: 0, x: 270, y: 470, zoom: 1.0 },
        { t: 2.2, x: 270, y: 512, zoom: 1.22 },
      ],
      actors: (ctx, local, t) => {
        const g = gestureFor(local, "explain");
        const female = actor("female", 270, 704, 0.98, t, {
          gesture: g,
          lookX: Math.sin(t * 1.1) * 0.05,
          browRaise: g === "wave" ? 0.42 : 0.24,
          headTilt: g === "wave" ? -0.024 : Math.sin(t * 1.6) * 0.012,
        });
        groundPool(ctx, female.x, female.y + 6, "rgba(80, 210, 255, 0.2)", 110);
        drawCharacter(ctx, female);
      },
    },
    {
      set: "cozy-kitchen",
      weather: "snowy",
      cameraLabel: "PULL-BACK",
      camera: [
        { t: 0, x: 284, y: 528, zoom: 1.16 },
        { t: 2.2, x: 270, y: 492, zoom: 1.0 },
      ],
      actors: (ctx, local, t) => {
        const g = gestureFor(local, "explain");
        const female = actor("female", 290, 722, 0.94, t, {
          gesture: g,
          lookX: 0.05,
          browRaise: g === "wave" ? 0.42 : 0.22,
          headTilt: g === "wave" ? -0.024 : Math.sin(t * 1.6) * 0.012,
        });
        const baby = actor("baby", 392, 800, 0.86, t, {
          babyMode: local > 0.5 ? "wave" : "sit",
          gesture: "idle",
          mouth: "X",
          lookX: 0.06,
          lookY: -0.02,
          browRaise: 0.5,
          headTilt: Math.sin(t * 2.2) * 0.02,
          lean: Math.sin(t * 1.9) * 0.015,
        });
        groundPool(ctx, female.x, female.y + 6, "rgba(255, 170, 100, 0.15)", 96);
        groundPool(ctx, baby.x, baby.y + 4, "rgba(120, 240, 255, 0.14)", 74);
        drawCharacter(ctx, female);
        drawCharacter(ctx, baby);
      },
    },
    {
      set: "house-exterior",
      weather: "autumn",
      cameraLabel: "SLOW DRIFT",
      camera: [
        { t: 0, x: 270, y: 488, zoom: 1.14 },
        { t: 2.2, x: 270, y: 512, zoom: 1.0 },
      ],
      actors: (ctx, local, t) => {
        const geek = actor("geek", 270, 670, 0.42, t, {
          gesture: "wave",
          lookX: 0.04,
          browRaise: 0.42,
          headTilt: -0.024,
          lean: 0.005,
        });
        ctx.save();
        ctx.beginPath();
        ctx.rect(226, 458, 88, 211);
        ctx.clip();
        drawCharacter(ctx, geek);
        ctx.restore();
      },
    },
    {
      set: "paddy-field",
      weather: "clear-night",
      cameraLabel: "BUND PUSH-IN",
      camera: [
        { t: 0, x: 270, y: 512, zoom: 1.0 },
        { t: 2.2, x: 270, y: 548, zoom: 1.18 },
      ],
      actors: (ctx, local, t) => {
        const g = gestureFor(local, "hips", "count");
        const guy = actor("godavari", 270, 700, 1.0, t, {
          gesture: g,
          lookX: 0.05,
          browRaise: g === "count" ? 0.34 : 0.2,
          headTilt: g === "hips" ? 0.03 : -0.012,
          lean: 0.01,
        });
        groundPool(ctx, guy.x, guy.y + 6, "rgba(255, 190, 90, 0.18)", 96);
        drawCharacter(ctx, guy);
      },
    },
  ];
}

// ---------------------------------------------------------------------------
// Landscape (960x540) gallery: wide blocking, camera keys from the manifest
// ---------------------------------------------------------------------------

function landscapeSegments(): GallerySegment[] {
  const D = HOUSE_DOOR_LANDSCAPE;
  return [
    {
      set: "house-office",
      weather: "clear-night",
      cameraLabel: "PUSH-IN",
      camera: [
        { t: 0, x: 480, y: 275, zoom: 1.0 },
        { t: 2.2, x: 480, y: 300, zoom: 1.16 },
      ],
      actors: (ctx, local, t) => {
        const g = gestureFor(local, "explain");
        const female = actor("female", 480, 500, 0.68, t, {
          gesture: g,
          lookX: Math.sin(t * 0.9) * 0.05,
          browRaise: g === "wave" ? 0.42 : 0.22,
          headTilt: g === "wave" ? -0.024 : Math.sin(t * 1.6) * 0.012,
        });
        groundPool(ctx, female.x, female.y + 5, "rgba(255, 140, 180, 0.13)", 72);
        drawCharacter(ctx, female);
      },
    },
    {
      set: "whiteboard-room",
      weather: "clear-night",
      cameraLabel: "PAN-UP",
      camera: [
        { t: 0, x: 480, y: 286, zoom: 1.08 },
        { t: 2.2, x: 480, y: 270, zoom: 1.1 },
      ],
      actors: (ctx, local, t) => {
        const g = gestureFor(local, "point", "explain");
        const geek = actor("geek", 452, 500, 0.68, t, {
          gesture: g,
          lookX: -0.06,
          lookY: -0.04,
          browRaise: g === "explain" ? 0.34 : 0.2,
          headTilt: g === "explain" ? 0.018 : -0.012,
          lean: -0.016,
        });
        groundPool(ctx, geek.x, geek.y + 5, "rgba(255, 180, 90, 0.16)", 72);
        drawCharacter(ctx, geek);
      },
    },
    {
      set: "server-room",
      weather: "clear-night",
      cameraLabel: "PUNCH-IN",
      camera: [
        { t: 0, x: 480, y: 274, zoom: 1.02 },
        { t: 2.2, x: 480, y: 302, zoom: 1.18 },
      ],
      actors: (ctx, local, t) => {
        const g = gestureFor(local, "explain");
        const female = actor("female", 480, 500, 0.68, t, {
          gesture: g,
          lookX: Math.sin(t * 1.1) * 0.05,
          browRaise: g === "wave" ? 0.42 : 0.24,
          headTilt: g === "wave" ? -0.024 : Math.sin(t * 1.6) * 0.012,
        });
        groundPool(ctx, female.x, female.y + 5, "rgba(80, 210, 255, 0.2)", 82);
        drawCharacter(ctx, female);
      },
    },
    {
      set: "cozy-kitchen",
      weather: "snowy",
      cameraLabel: "PULL-BACK",
      camera: [
        { t: 0, x: 480, y: 300, zoom: 1.22 },
        { t: 2.2, x: 480, y: 286, zoom: 1.08 },
      ],
      actors: (ctx, local, t) => {
        const g = gestureFor(local, "explain");
        const female = actor("female", 432, 506, 0.65, t, {
          gesture: g,
          lookX: 0.06,
          browRaise: g === "wave" ? 0.42 : 0.22,
          headTilt: g === "wave" ? -0.024 : Math.sin(t * 1.6) * 0.012,
        });
        const baby = actor("baby", 554, 518, 0.62, t, {
          babyMode: local > 0.5 ? "wave" : "sit",
          gesture: "idle",
          mouth: "X",
          lookX: -0.06,
          lookY: -0.02,
          browRaise: 0.5,
          headTilt: Math.sin(t * 2.2) * 0.02,
          lean: Math.sin(t * 1.9) * 0.015,
        });
        groundPool(ctx, female.x, female.y + 5, "rgba(255, 170, 100, 0.15)", 70);
        groundPool(ctx, baby.x, baby.y + 4, "rgba(120, 240, 255, 0.14)", 52);
        drawCharacter(ctx, female);
        drawCharacter(ctx, baby);
      },
    },
    {
      set: "house-exterior",
      weather: "autumn",
      cameraLabel: "SLOW DRIFT",
      camera: [
        { t: 0, x: 480, y: 284, zoom: 1.12 },
        { t: 2.2, x: 480, y: 270, zoom: 1.0 },
      ],
      actors: (ctx, local, t) => {
        const geek = actor("geek", 480, 451, 0.28, t, {
          gesture: "wave",
          lookX: 0.04,
          browRaise: 0.42,
          headTilt: -0.024,
          lean: 0.005,
        });
        ctx.save();
        ctx.beginPath();
        ctx.rect(D.x, D.y, D.w, D.h + 1);
        ctx.clip();
        drawCharacter(ctx, geek);
        ctx.restore();
      },
    },
    {
      set: "paddy-field",
      weather: "clear-night",
      cameraLabel: "BUND PUSH-IN",
      camera: [
        { t: 0, x: 480, y: 300, zoom: 1.02 },
        { t: 2.2, x: 480, y: 322, zoom: 1.16 },
      ],
      actors: (ctx, local, t) => {
        const g = gestureFor(local, "hips", "count");
        const guy = actor("godavari", 480, 432, 0.68, t, {
          gesture: g,
          lookX: 0.05,
          browRaise: g === "count" ? 0.34 : 0.2,
          headTilt: g === "hips" ? 0.03 : -0.012,
          lean: 0.01,
        });
        groundPool(ctx, guy.x, guy.y + 5, "rgba(255, 190, 90, 0.18)", 72);
        drawCharacter(ctx, guy);
      },
    },
  ];
}

export const GALLERY_SEGMENTS: GallerySegment[] = portraitSegments();
export const GALLERY_SEGMENTS_LANDSCAPE: GallerySegment[] = landscapeSegments();

export function getGallerySegments(format: StageFormat = "portrait"): GallerySegment[] {
  return format === "landscape" ? GALLERY_SEGMENTS_LANDSCAPE : GALLERY_SEGMENTS;
}

export const GALLERY_FRAMES = GALLERY_SEGMENT_FRAMES * GALLERY_SEGMENTS.length;

export interface GalleryFrameInfo {
  index: number;
  segment: GallerySegment;
  local: number;
}

export function galleryAt(t: number, format: StageFormat = "portrait"): GalleryFrameInfo {
  const segments = getGallerySegments(format);
  const raw = t / GALLERY_SEGMENT_SECONDS;
  const index = Math.min(segments.length - 1, Math.max(0, Math.floor(raw)));
  return {
    index,
    segment: segments[index],
    local: clamp(raw - index, 0, GALLERY_SEGMENT_SECONDS),
  };
}

export function drawGallery(ctx: Ctx, t: number, format: StageFormat = "portrait") {
  const { stageW, stageH } = getFormat(format);
  const { index, segment, local } = galleryAt(t, format);
  const cam = sampleCamera(segment.camera, local);
  const doorOpen = segment.set === "house-exterior" ? 0.62 + 0.08 * Math.sin(t * 1.4) : 0;

  const world = renderWorld(
    `shot-gallery-${format}`,
    (c) => {
      drawSet(c, segment.set, t, {
        energy: 0.34 + 0.16 * Math.sin(t * 2.1),
        weather: segment.weather,
        door: doorOpen,
        beforeDoor: segment.set === "house-exterior" ? (cc) => segment.actors(cc, local, t) : undefined,
        format,
      });
      if (segment.set !== "house-exterior") segment.actors(c, local, t);
    },
    stageW,
    stageH,
  );
  blitWorld(ctx, world, cam, "#050814", stageW, stageH);

  // Tiny pixel fade on each cut so the gallery reads as deliberate beats.
  const cutIn = 1 - smoothstep(clamp(local / 0.18));
  if (cutIn > 0) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = cutIn;
    ctx.fillStyle = "#050814";
    ctx.fillRect(0, 0, stageW, stageH);
    ctx.restore();
  }
  void index;
}
