import { clamp, easeOut, type Ctx } from "../engine/draw";
import { getFormat, type StageFormat } from "../engine/format";
import { drawScreenOverlay, drawSpotlight } from "../engine/set";
import type { Gesture } from "../engine/types";
import { getSetLayout } from "../sets";
import { CLIP_LAYOUTS, TALK_LAYOUTS, type StageRect } from "./layout";
import {
  PALETTE,
  drawCornerBrackets,
  drawGlitchBars,
  drawMascot,
  drawPanel,
  drawPixText,
  drawStageBackdrop,
  drawWrappedText,
  fitFontSize,
  fitWrappedSize,
  lipMouth,
  measurePix,
  paletteFor,
  popAt,
  talkGesture,
  wrapLines,
} from "./paint";
import type {
  ResolvedClipScene,
  ResolvedDiagramCard,
  ResolvedDiagramScene,
  ResolvedEndcardScene,
  ResolvedMonologueScene,
  ResolvedTalkingHeadScene,
  ResolvedTitleScene,
} from "./types";

// ---------------------------------------------------------------------------
// Title card
// ---------------------------------------------------------------------------

export function drawTitleCard(ctx: Ctx, t: number, format: StageFormat, scene: ResolvedTitleScene) {
  const { stageW: W, stageH: H } = getFormat(format);
  const portrait = format === "portrait";
  drawStageBackdrop(ctx, t * 0.85, format, {
    energy: 0.3 + 0.12 * Math.sin(t * 2.2),
    dim: 0.58,
  });
  drawGlitchBars(ctx, t, format, 1);

  const lines = scene.lines.map((l) => l.toUpperCase());
  const kicker = scene.kicker.toUpperCase();
  const sub = (scene.sub ?? "").toUpperCase();
  const accent = (scene.accent ?? "").toUpperCase();

  const cx = portrait ? W / 2 : 346;
  const bracket = portrait ? { x: 36, y: 146, w: W - 72 } : { x: 36, y: 78, w: 624 };
  const kickerY = portrait ? 214 : 120;
  const top = portrait ? 262 : 176;
  const usable = portrait ? W - 116 : 600;
  const maxSize = portrait ? 26 : 36;
  const size = fitFontSize(ctx, lines, usable, maxSize, 10);
  const lh = Math.round(size * 1.72);
  const subY = top + lh * lines.length + 30;
  const bracketBottom = subY + (portrait ? 54 : 50);

  const gx = portrait ? W / 2 : 822;
  const gy = portrait ? 872 : 520;
  const gs = portrait ? 0.78 : 0.66;
  drawSpotlight(ctx, gx, gy - 190 * gs, 250 * gs + 80, 0.18);

  drawCornerBrackets(
    ctx,
    bracket.x,
    bracket.y,
    bracket.w,
    bracketBottom - bracket.y,
    18,
    "rgba(45, 226, 230, 0.55)",
    3,
  );

  // Kicker chip.
  const ka = easeOut(clamp((t - 0.08) / 0.3));
  const ks = fitFontSize(ctx, kicker, bracket.w - 60, portrait ? 11 : 13, 7);
  const kw = measurePix(ctx, kicker, ks) + 28;
  const kh = ks + 18;
  if (ka > 0) {
    drawPanel(ctx, cx - kw / 2, kickerY - kh / 2, kw, kh, {
      fill: "rgba(11, 7, 20, 0.88)",
      border: PALETTE.yellow,
      borderW: 2,
      alpha: ka,
    });
    drawPixText(ctx, kicker, cx, kickerY + 1, {
      size: ks,
      color: PALETTE.yellow,
      align: "center",
      alpha: ka,
      shadowOffset: 2,
    });
  }

  // Title lines pop in one by one.
  let lastEndX = cx;
  let lastY = top;
  lines.forEach((line, i) => {
    const start = 0.3 + i * 0.2;
    const u = popAt(t, start, 0.24);
    const y = top + i * lh + lh / 2;
    if (u <= 0) return;
    const isAccent = accent.length > 0 && line.includes(accent);
    drawPixText(ctx, line, cx, y + (1 - u) * 12, {
      size,
      color: isAccent ? PALETTE.yellow : PALETTE.paper,
      align: "center",
      alpha: u,
      shadowOffset: Math.max(3, Math.round(size * 0.15)),
    });
    lastEndX = cx + measurePix(ctx, line, size) / 2;
    lastY = y;
  });

  const allShown = t >= 0.3 + (lines.length - 1) * 0.2 + 0.24;
  if (allShown && Math.floor(t * 3) % 2 === 0) {
    const cur = Math.round(size * 0.55);
    ctx.fillStyle = PALETTE.cyan;
    ctx.fillRect(Math.round(lastEndX + 8), Math.round(lastY - cur / 2), cur, cur);
  }

  // Subtitle line.
  const subStart = 0.3 + lines.length * 0.2 + 0.18;
  const su = popAt(t, subStart, 0.3);
  if (sub && su > 0) {
    const ss = fitFontSize(ctx, sub, bracket.w - 40, portrait ? 9 : 10, 6);
    ctx.save();
    ctx.globalAlpha *= su;
    ctx.fillStyle = PALETTE.yellow;
    ctx.fillRect(Math.round(cx - 26), Math.round(subY - 19), 52, 3);
    ctx.restore();
    drawPixText(ctx, sub, cx, subY, {
      size: ss,
      color: PALETTE.muted,
      align: "center",
      alpha: su * 0.95,
      shadowOffset: 2,
    });
  }

  drawMascot(ctx, {
    t,
    x: gx,
    y: gy,
    scale: gs,
    gesture: "wave",
    kind: scene.character ?? "geek",
    seed: 3,
    browRaise: 0.35,
    lookX: portrait ? 0 : -0.28,
    lookY: portrait ? -0.05 : -0.02,
  });

  drawGlitchBars(ctx, t + 1.7, format, 0.8);
  drawScreenOverlay(ctx, t, W, H);
}

// ---------------------------------------------------------------------------
// Diagrams (split + three)
// ---------------------------------------------------------------------------

function drawGhost(ctx: Ctx, x: number, y: number, w: number, h: number, color: string, label: string) {
  ctx.save();
  ctx.globalAlpha *= 0.35;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 8]);
  ctx.strokeRect(Math.round(x + 1), Math.round(y + 1), Math.round(w - 2), Math.round(h - 2));
  ctx.setLineDash([]);
  drawPixText(ctx, label, x + w / 2, y + h / 2, {
    size: 8,
    color: PALETTE.dim,
    align: "center",
    shadow: false,
  });
  ctx.restore();
}

export function drawDiagram(ctx: Ctx, t: number, format: StageFormat, scene: ResolvedDiagramScene) {
  const { stageW: W, stageH: H } = getFormat(format);
  const portrait = format === "portrait";
  drawStageBackdrop(ctx, t, format, { energy: 0.26, dim: 0.74, grid: true });
  drawGlitchBars(ctx, t, format, 0.6);

  // Header.
  const titleText = scene.title.toUpperCase();
  const subText = (scene.subtitle ?? "").toUpperCase();
  const cx = portrait ? W / 2 : 480;
  const titleY = portrait ? 146 : 80;
  const titleSize = fitFontSize(ctx, titleText, portrait ? W - 110 : 760, portrait ? 24 : 28, 10);
  const titleU = popAt(t, 0.06, 0.28);
  drawPixText(ctx, titleText, cx, titleY + (1 - titleU) * 8, {
    size: titleSize,
    color: PALETTE.paper,
    align: "center",
    alpha: titleU,
    shadowOffset: portrait ? 3 : 4,
  });
  ctx.save();
  ctx.globalAlpha *= titleU;
  const barW = Math.max(64, Math.min(140, titleText.length * titleSize * 0.45));
  ctx.fillStyle = PALETTE.yellow;
  ctx.fillRect(Math.round(cx - barW / 2), Math.round(titleY + titleSize * 0.82), Math.round(barW), 3);
  ctx.restore();
  if (subText) {
    const ss = fitFontSize(ctx, subText, portrait ? W - 90 : 760, portrait ? 9 : 10, 6);
    drawPixText(ctx, subText, cx, titleY + (portrait ? 42 : 36), {
      size: ss,
      color: PALETTE.muted,
      align: "center",
      alpha: titleU * 0.95,
      shadowOffset: 2,
    });
  }

  if (scene.template === "split") {
    const geo = portrait
      ? { cardY: 200, cardH: 400, margin: 24, gap: 14, verdictX: 36, verdictY: 612, verdictW: 468, verdictH: 76 }
      : { cardY: 140, cardH: 256, margin: 70, gap: 28, verdictX: 70, verdictY: 412, verdictW: 820, verdictH: 50 };
    const cardW = Math.floor((W - geo.margin * 2 - geo.gap) / 2);
    scene.cards.slice(0, 2).forEach((card, i) => {
      const x = geo.margin + i * (cardW + geo.gap);
      drawSplitCard(ctx, t, format, card, x, geo.cardY, cardW, geo.cardH, i);
    });
    if (scene.verdict) {
      drawVerdictBanner(ctx, t, format, scene.verdict, geo.verdictX, geo.verdictY, geo.verdictW, geo.verdictH);
    }
  } else {
    const titleInner = portrait ? W - 52 - 108 - 18 : 241;
    const cardTitleSize = scene.cards.slice(0, 3).reduce((min, card) => {
      const fitted = fitWrappedSize(
        ctx,
        (card.title ?? "").toUpperCase(),
        titleInner,
        2,
        16,
        8,
      );
      return Math.min(min, fitted);
    }, 16);
    if (portrait) {
      const x = 26;
      const w = W - 52;
      const h = 168;
      const gap = 16;
      const y0 = 204;
      scene.cards.slice(0, 3).forEach((card, i) => {
        drawThreeCard(ctx, t, format, card, x, y0 + i * (h + gap), w, h, i, cardTitleSize);
      });
    } else {
      const margin = 44;
      const gap = 20;
      const w = 277;
      const y = 136;
      const h = 286;
      scene.cards.slice(0, 3).forEach((card, i) => {
        drawThreeCard(ctx, t, format, card, margin + i * (w + gap), y, w, h, i, cardTitleSize);
      });
    }
  }

  drawScreenOverlay(ctx, t, W, H);
}

function drawSplitCard(
  ctx: Ctx,
  t: number,
  format: StageFormat,
  card: ResolvedDiagramCard,
  x: number,
  y: number,
  w: number,
  h: number,
  idx: number,
) {
  const portrait = format === "portrait";
  const p = paletteFor(card.color, idx === 0 ? "cyan" : "pink");
  const u = popAt(t, card.reveal, 0.3);
  if (u <= 0) {
    drawGhost(ctx, x, y, w, h, p.main, "...");
    return;
  }
  const yy = Math.round(y + (1 - u) * 14);
  ctx.save();
  ctx.globalAlpha *= u;

  drawPanel(ctx, x, yy, w, h, {
    fill: PALETTE.panel,
    border: p.main,
    borderW: 3,
    shadow: "rgba(0, 0, 0, 0.55)",
    shadowOff: 6,
  });

  const padX = portrait ? 12 : 14;
  const headerH = portrait ? 100 : 68;
  ctx.fillStyle = p.soft;
  ctx.fillRect(x + 3, yy + 3, w - 6, headerH - 3);
  ctx.fillStyle = p.main;
  ctx.fillRect(x + 3, yy + headerH - 3, w - 6, 3);

  const label = (card.label ?? "").toUpperCase();
  const labelSize = fitFontSize(ctx, label, w - 20, portrait ? 17 : 20, 8);
  drawPixText(ctx, label, x + w / 2, yy + (portrait ? 32 : 23), {
    size: labelSize,
    color: p.main,
    align: "center",
    shadowOffset: 2,
  });
  if (card.sub) {
    const sub = card.sub.toUpperCase();
    const subSize = fitFontSize(ctx, sub, w - 24, 9, 6);
    drawPixText(ctx, sub, x + w / 2, yy + (portrait ? 66 : 47), {
      size: subSize,
      color: PALETTE.muted,
      align: "center",
      shadowOffset: 2,
    });
  }

  // Items.
  const metrics = portrait
    ? { itemTop: 112, itemH: 46, itemGap: 8, itemFont: 11, stripH: 84, stripPad: 12, verdictMax: 12 }
    : { itemTop: 78, itemH: 26, itemGap: 5, itemFont: 11, stripH: 62, stripPad: 10, verdictMax: 13 };
  const ix = x + padX;
  const iw = w - padX * 2;
  (card.items ?? []).forEach((raw, j) => {
    const iy = yy + metrics.itemTop + j * (metrics.itemH + metrics.itemGap);
    const iu = popAt(t, card.reveal + 0.32 + j * 0.2, 0.2);
    if (iu <= 0) {
      ctx.save();
      ctx.fillStyle = "rgba(255, 255, 255, 0.035)";
      ctx.fillRect(ix, iy, iw, metrics.itemH);
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.globalAlpha *= iu;
    ctx.fillStyle = p.soft;
    ctx.fillRect(ix, iy, iw, metrics.itemH);
    ctx.fillStyle = p.main;
    ctx.fillRect(ix, iy, 4, metrics.itemH);
    ctx.fillRect(ix + 14, iy + Math.round(metrics.itemH / 2) - 4, 8, 8);
    const text = raw.toUpperCase();
    const fs = fitFontSize(ctx, text, iw - 44, metrics.itemFont, 7);
    drawPixText(ctx, text, ix + 30, iy + Math.round(metrics.itemH / 2), {
      size: fs,
      color: PALETTE.paper,
      shadowOffset: 2,
    });
    ctx.restore();
  });

  // Verdict strip inside the card.
  if (card.verdict) {
    const sy = yy + h - metrics.stripPad - metrics.stripH;
    const vu = popAt(t, card.reveal + 0.95, 0.25);
    if (vu > 0) {
      ctx.save();
      ctx.globalAlpha *= vu;
      ctx.fillStyle = p.shine;
      ctx.fillRect(ix, sy, iw, metrics.stripH);
      ctx.strokeStyle = p.main;
      ctx.lineWidth = 2;
      ctx.strokeRect(ix + 1, sy + 1, iw - 2, metrics.stripH - 2);
      const text = card.verdict.toUpperCase();
      const vs = fitWrappedSize(ctx, text, iw - 16, 2, metrics.verdictMax, 7);
      const vlines = wrapLines(ctx, text, iw - 16, vs).slice(0, 2);
      const vlh = Math.round(vs * 1.65);
      const vTop = sy + (metrics.stripH - vlines.length * vlh) / 2;
      vlines.forEach((ln, i) => {
        drawPixText(ctx, ln, ix + iw / 2, vTop + i * vlh + vlh / 2, {
          size: vs,
          color: p.main,
          align: "center",
          shadowOffset: 2,
        });
      });
      ctx.restore();
    }
  }

  ctx.restore();
}

function drawVerdictBanner(
  ctx: Ctx,
  t: number,
  format: StageFormat,
  verdict: { text: string; reveal: number },
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const portrait = format === "portrait";
  const u = popAt(t, verdict.reveal, 0.28);
  if (u <= 0) return;
  ctx.save();
  ctx.globalAlpha *= u;
  const yy = Math.round(y + (1 - u) * 12);
  const blink = Math.floor((t - verdict.reveal) * 4) % 2 === 0;
  drawPanel(ctx, x, yy, w, h, {
    fill: "rgba(30, 6, 20, 0.94)",
    border: blink ? PALETTE.pink : PALETTE.yellow,
    borderW: 3,
    shadow: "rgba(0, 0, 0, 0.55)",
    shadowOff: 6,
  });
  const text = verdict.text.toUpperCase();
  const size = fitWrappedSize(ctx, text, w - 48, 2, portrait ? 12 : 13, 8);
  const lines = wrapLines(ctx, text, w - 48, size).slice(0, 2);
  const lh = Math.round(size * 1.62);
  const top = yy + (h - lines.length * lh) / 2;
  lines.forEach((ln, i) => {
    drawPixText(ctx, ln, x + w / 2, top + i * lh + lh / 2, {
      size,
      color: PALETTE.yellow,
      align: "center",
      shadowOffset: 2,
    });
  });
  ctx.restore();
}

function drawThreeCard(
  ctx: Ctx,
  t: number,
  format: StageFormat,
  card: ResolvedDiagramCard,
  x: number,
  y: number,
  w: number,
  h: number,
  idx: number,
  titleSize: number,
) {
  const portrait = format === "portrait";
  const defaults = ["cyan", "yellow", "pink"] as const;
  const p = paletteFor(card.color, defaults[idx % 3]);
  const u = popAt(t, card.reveal, 0.3);
  if (u <= 0) {
    drawGhost(ctx, x, y, w, h, p.main, "...");
    return;
  }
  const yy = Math.round(y + (1 - u) * 14);
  ctx.save();
  ctx.globalAlpha *= u;

  drawPanel(ctx, x, yy, w, h, {
    fill: PALETTE.panel,
    border: p.main,
    borderW: 3,
    shadow: "rgba(0, 0, 0, 0.55)",
    shadowOff: 6,
  });

  const n = (card.n ?? String(idx + 1).padStart(2, "0")).padStart(2, "0");
  const title = (card.title ?? "").toUpperCase();
  const desc = (card.desc ?? "").toUpperCase();

  if (portrait) {
    const bx = x + 18;
    const by = yy + 20;
    const bw = 74;
    const bh = 62;
    ctx.fillStyle = p.soft;
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = p.main;
    ctx.lineWidth = 3;
    ctx.strokeRect(bx + 1.5, by + 1.5, bw - 3, bh - 3);
    drawPixText(ctx, n, bx + bw / 2, by + bh / 2 + 1, {
      size: 24,
      color: p.main,
      align: "center",
      shadowOffset: 3,
    });

    const tx = x + 108;
    const tw = w - 108 - 18;
    const ts = titleSize;
    const tlines = wrapLines(ctx, title, tw, ts).slice(0, 2);
    const tlh = Math.round(ts * 1.5);
    tlines.forEach((ln, i) => {
      drawPixText(ctx, ln, tx, yy + 30 + i * tlh, {
        size: ts,
        color: PALETTE.paper,
        shadowOffset: 2,
      });
    });
    const descTop = yy + 30 + tlines.length * tlh + 2;
    drawWrappedText(ctx, desc, tx, descTop, tw, {
      size: 10,
      color: PALETTE.muted,
      lineHeight: 16.5,
      maxLines: 3,
    });
    ctx.fillStyle = p.main;
    ctx.fillRect(tx, yy + h - 16, 36, 3);
  } else {
    const bx = x + 18;
    const by = yy + 18;
    const bw = 60;
    const bh = 48;
    ctx.fillStyle = p.soft;
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = p.main;
    ctx.lineWidth = 3;
    ctx.strokeRect(bx + 1.5, by + 1.5, bw - 3, bh - 3);
    drawPixText(ctx, n, bx + bw / 2, by + bh / 2 + 1, {
      size: 19,
      color: p.main,
      align: "center",
      shadowOffset: 2,
    });
    const pulse = Math.floor(t * 2 + idx) % 2 === 0;
    ctx.fillStyle = pulse ? p.main : "rgba(255, 255, 255, 0.16)";
    ctx.fillRect(x + w - 30, yy + 24, 8, 8);

    const innerW = w - 36;
    const ts = titleSize;
    const tlines = wrapLines(ctx, title, innerW, ts).slice(0, 2);
    const tlh = Math.round(ts * 1.5);
    let cy = yy + 90;
    tlines.forEach((ln, i) => {
      drawPixText(ctx, ln, x + 18, cy + i * tlh, {
        size: ts,
        color: PALETTE.paper,
        shadowOffset: 2,
      });
    });
    cy += tlines.length * tlh + 8;
    drawWrappedText(ctx, desc, x + 18, cy, innerW, {
      size: 11,
      color: PALETTE.muted,
      lineHeight: 18.5,
      maxLines: 4,
    });
    ctx.fillStyle = p.main;
    ctx.fillRect(x + 18, yy + h - 16, 36, 3);
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Monologue (pixel host on a set, lip-synced to VO)
// ---------------------------------------------------------------------------

export function drawMonologue(ctx: Ctx, t: number, format: StageFormat, scene: ResolvedMonologueScene) {
  const { stageW: W, stageH: H } = getFormat(format);
  drawStageBackdrop(ctx, t, format, {
    set: scene.set,
    energy: 0.34 + 0.08 * Math.sin(t * 1.6),
  });
  const layout = getSetLayout(scene.set, format);
  const [x, y] = layout.charPos;
  const portrait = format === "portrait";
  const scale = portrait ? 1 : 0.68;
  const drawY = portrait ? y : y - 6;
  const vStart = scene.voiceDelay;
  const vEnd = vStart + (scene.voice?.duration ?? 0);
  const talking = t >= vStart && t < vEnd;
  const gesture = talkGesture(t, { start: vStart, end: vEnd }, scene.gesture);
  const look =
    gesture === "point"
      ? { x: 0.34, y: -0.12 }
      : gesture === "explain"
        ? { x: 0.08, y: -0.02 }
        : { x: 0.03, y: 0 };
  drawMascot(ctx, {
    t,
    x,
    y: drawY,
    scale,
    gesture,
    mouth: lipMouth(scene.lipsync, t - vStart, talking),
    seed: scene.index,
    lookX: look.x,
    lookY: look.y,
    browRaise: talking ? 0.26 : 0.06,
    kind: scene.character ?? "geek",
  });
  drawScreenOverlay(ctx, t, W, H);
}

// ---------------------------------------------------------------------------
// End card
// ---------------------------------------------------------------------------

export function drawEndcard(
  ctx: Ctx,
  t: number,
  format: StageFormat,
  scene: ResolvedEndcardScene,
  kicker: string,
  handle: string,
) {
  const { stageW: W, stageH: H } = getFormat(format);
  const portrait = format === "portrait";
  drawStageBackdrop(ctx, t, format, { set: scene.set, energy: 0.4, dim: 0.56 });
  drawGlitchBars(ctx, t, format, 0.6);

  // Dark glass panel keeps the closing copy crisp over the detailed set.
  drawPanel(
    ctx,
    portrait ? 24 : 28,
    portrait ? 112 : 44,
    portrait ? W - 48 : 604,
    portrait ? 330 : 328,
    {
      fill: "rgba(8, 5, 18, 0.86)",
      border: "rgba(45, 226, 230, 0.5)",
      borderW: 3,
      shadow: "rgba(255, 45, 111, 0.4)",
      shadowOff: 6,
    },
  );

  const lines = scene.headline.map((l) => l.toUpperCase());
  const align: CanvasTextAlign = portrait ? "center" : "left";
  const ax = portrait ? W / 2 : 48;
  const usable = portrait ? W - 64 : 560;
  const kickerY = portrait ? 152 : 84;
  const headTop = portrait ? 204 : 130;
  const size = fitFontSize(ctx, lines, usable, portrait ? 24 : 30, 10);
  const lh = Math.round(size * 1.68);
  const headBottom = headTop + lh * lines.length;

  // Kicker chip.
  const ku = popAt(t, 0.08, 0.28);
  const kickerText = kicker.toUpperCase();
  const ks = fitFontSize(ctx, kickerText, usable - 40, portrait ? 10 : 11, 6);
  const kw = measurePix(ctx, kickerText, ks) + 28;
  const kh = ks + 18;
  if (ku > 0 && kickerText) {
    const kx = align === "center" ? ax - kw / 2 : ax;
    drawPanel(ctx, kx, kickerY - kh / 2, kw, kh, {
      fill: "rgba(11, 7, 20, 0.88)",
      border: PALETTE.yellow,
      borderW: 2,
      alpha: ku,
    });
    drawPixText(ctx, kickerText, kx + kw / 2, kickerY + 1, {
      size: ks,
      color: PALETTE.yellow,
      align: "center",
      alpha: ku,
      shadowOffset: 2,
    });
  }

  // Headline.
  lines.forEach((line, i) => {
    const u = popAt(t, 0.16 + i * 0.18, 0.26);
    if (u <= 0) return;
    const y = headTop + i * lh + lh / 2;
    drawPixText(ctx, line, ax, y + (1 - u) * 10, {
      size,
      color: i === 0 ? PALETTE.yellow : PALETTE.paper,
      align,
      alpha: u,
      shadowOffset: Math.max(3, Math.round(size * 0.15)),
    });
  });

  let cursorY = headBottom + 12;

  if (scene.next) {
    const nu = popAt(t, 0.55, 0.26);
    const nextText = scene.next.toUpperCase();
    const pillW = portrait ? usable : 566;
    const pillH = portrait ? 46 : 42;
    const pillX = portrait ? ax - pillW / 2 : ax;
    if (nu > 0) {
      drawPanel(ctx, pillX, cursorY, pillW, pillH, {
        fill: "rgba(11, 7, 20, 0.9)",
        border: PALETTE.pink,
        borderW: 3,
        shadow: "rgba(0, 0, 0, 0.5)",
        shadowOff: 4,
        alpha: nu,
      });
      const ns = fitWrappedSize(ctx, nextText, pillW - 28, 2, portrait ? 9 : 10, 6);
      const nlines = wrapLines(ctx, nextText, pillW - 28, ns).slice(0, 2);
      const nlh = Math.round(ns * 1.6);
      const nTop = cursorY + (pillH - nlines.length * nlh) / 2;
      nlines.forEach((ln, i) => {
        drawPixText(ctx, ln, pillX + pillW / 2, nTop + i * nlh + nlh / 2, {
          size: ns,
          color: PALETTE.pink,
          align: "center",
          alpha: nu,
          shadowOffset: 2,
        });
      });
    }
    cursorY += pillH + (portrait ? 22 : 18);
  }

  if (scene.cta) {
    const cu = popAt(t, 0.72, 0.26);
    const ctaText = scene.cta.toUpperCase();
    const cs = fitFontSize(ctx, ctaText, usable, portrait ? 9 : 10, 6);
    drawPixText(ctx, ctaText, ax, cursorY + 8, {
      size: cs,
      color: PALETTE.muted,
      align,
      alpha: cu,
      shadowOffset: 2,
    });
    cursorY += 22;
  }

  if (handle) {
    const hu = popAt(t, 0.82, 0.26);
    const hs = fitFontSize(ctx, handle.toUpperCase(), usable, portrait ? 10 : 11, 6);
    drawPixText(ctx, handle.toUpperCase(), ax, cursorY + 8, {
      size: hs,
      color: PALETTE.cyan,
      align,
      alpha: hu,
      shadowOffset: 2,
    });
  }

  // Pixel host: waves / explains through the VO, then cheers.
  const gx = portrait ? W / 2 : 800;
  const gy = portrait ? 884 : 478;
  const gs = portrait ? 0.6 : 0.68;
  drawSpotlight(ctx, gx, gy - 190 * gs, 240 * gs + 70, 0.2);

  const vStart = scene.voiceDelay;
  const vEnd = vStart + (scene.voice?.duration ?? 0);
  const talking = t >= vStart && t < vEnd;
  let gesture: Gesture = "idle";
  if (t >= vEnd - 0.05) gesture = "cheer";
  else if (t >= vStart) {
    const u = (t - vStart) / Math.max(0.001, vEnd - vStart);
    gesture = u < 0.32 && scene.gesture === "wave" ? "wave" : "explain";
  } else if (t > 0.15 && scene.gesture === "wave") {
    gesture = "wave";
  }
  const jumpT = t >= vEnd - 0.1 && t <= vEnd + 0.7 ? clamp((t - (vEnd - 0.1)) / 0.8) : null;
  drawMascot(ctx, {
    t,
    x: gx,
    y: gy,
    scale: gs,
    gesture,
    mouth: lipMouth(scene.lipsync, t - vStart, talking),
    seed: 7,
    browRaise: gesture === "cheer" ? 0.75 : talking ? 0.3 : 0.2,
    lookX: 0,
    lookY: gesture === "cheer" ? -0.16 : 0,
    jumpT: jumpT !== null && jumpT > 0 && jumpT < 1 ? jumpT : null,
    kind: scene.character ?? "geek",
  });

  drawScreenOverlay(ctx, t, W, H);
}

// ---------------------------------------------------------------------------
// Screen placeholder shared by the camera + screen-recording frames
// ---------------------------------------------------------------------------

function drawScreenPlaceholder(
  ctx: Ctx,
  t: number,
  s: StageRect,
  opts: { icon: "camera" | "screen"; title: string; path: string },
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(s.x, s.y, s.w, s.h);
  ctx.clip();

  const g = ctx.createLinearGradient(0, s.y, 0, s.y + s.h);
  g.addColorStop(0, "#0e0b1e");
  g.addColorStop(1, "#070512");
  ctx.fillStyle = g;
  ctx.fillRect(s.x, s.y, s.w, s.h);

  // Blueprint grid.
  ctx.strokeStyle = "rgba(45, 226, 230, 0.075)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = s.x + 20; x < s.x + s.w; x += 24) {
    ctx.moveTo(Math.round(x) + 0.5, s.y);
    ctx.lineTo(Math.round(x) + 0.5, s.y + s.h);
  }
  for (let y = s.y + 20; y < s.y + s.h; y += 24) {
    ctx.moveTo(s.x, Math.round(y) + 0.5);
    ctx.lineTo(s.x + s.w, Math.round(y) + 0.5);
  }
  ctx.stroke();

  // Marching dashed border.
  ctx.strokeStyle = "rgba(45, 226, 230, 0.5)";
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 8]);
  ctx.lineDashOffset = -t * 22;
  ctx.strokeRect(s.x + 8, s.y + 8, s.w - 16, s.h - 16);
  ctx.setLineDash([]);

  const cx = s.x + s.w / 2;
  const cy = s.y + s.h / 2;

  if (opts.icon === "camera") {
    const bw = 86;
    const bh = 56;
    const bx = Math.round(cx - bw / 2);
    const by = Math.round(cy - bh / 2 - 30);
    ctx.fillStyle = PALETTE.cyan;
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillRect(bx + 18, by - 10, 26, 10);
    ctx.fillRect(bx + bw, by + 14, 10, 28);
    ctx.fillStyle = "#0a0818";
    ctx.fillRect(bx + 6, by + 6, bw - 12, bh - 12);
    ctx.fillStyle = PALETTE.cyan;
    ctx.beginPath();
    ctx.arc(bx + bw / 2, by + bh / 2, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0a0818";
    ctx.beginPath();
    ctx.arc(bx + bw / 2, by + bh / 2, 8, 0, Math.PI * 2);
    ctx.fill();
    if (Math.floor(t * 2.5) % 2 === 0) {
      ctx.fillStyle = "#ff3d5a";
      ctx.fillRect(bx + bw - 18, by + 8, 8, 8);
    }
  } else {
    const bw = 104;
    const bh = 66;
    const bx = Math.round(cx - bw / 2);
    const by = Math.round(cy - bh / 2 - 28);
    ctx.fillStyle = "#0a0818";
    ctx.fillRect(bx - 6, by - 6, bw + 12, bh + 12);
    ctx.strokeStyle = PALETTE.cyan;
    ctx.lineWidth = 4;
    ctx.strokeRect(bx - 2, by - 2, bw + 4, bh + 4);
    ctx.fillStyle = PALETTE.yellow;
    ctx.beginPath();
    ctx.moveTo(cx - 12, by + bh / 2 - 14);
    ctx.lineTo(cx + 16, by + bh / 2);
    ctx.lineTo(cx - 12, by + bh / 2 + 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.cyan;
    ctx.fillRect(cx - 20, by + bh + 12, 40, 5);
    ctx.fillRect(cx - 28, by + bh + 17, 56, 5);
  }

  const titleSize = fitFontSize(ctx, opts.title, s.w - 60, 12, 7);
  drawPixText(ctx, opts.title, cx, cy + 38, {
    size: titleSize,
    color: PALETTE.yellow,
    align: "center",
    shadowOffset: 2,
  });

  const pathSize = fitWrappedSize(ctx, opts.path, s.w - 48, 2, 7, 5);
  const plines = wrapLines(ctx, opts.path, s.w - 48, pathSize).slice(0, 2);
  const plh = Math.round(pathSize * 1.7);
  plines.forEach((ln, i) => {
    drawPixText(ctx, ln, cx, cy + 60 + i * plh, {
      size: pathSize,
      color: PALETTE.muted,
      align: "center",
      shadow: false,
      alpha: 0.9,
    });
  });

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Talking-head (real face footage inside a pixel CRT monitor)
// ---------------------------------------------------------------------------

export function drawTalkBackdrop(ctx: Ctx, t: number, format: StageFormat, scene: ResolvedTalkingHeadScene) {
  const { stageW: W, stageH: H } = getFormat(format);
  const L = TALK_LAYOUTS[format];
  const portrait = format === "portrait";
  drawStageBackdrop(ctx, t, format, { energy: 0.3 + 0.08 * Math.sin(t * 1.8), dim: 0.56 });
  drawGlitchBars(ctx, t, format, 0.5);
  drawSpotlight(ctx, L.screen.x + L.screen.w / 2, L.screen.y + L.screen.h / 2, 330, 0.1);

  // Monitor bezel.
  const o = L.outer;
  drawPanel(ctx, o.x, o.y, o.w, o.h, {
    fill: "#221d38",
    border: "#3d3663",
    borderW: 3,
    shadow: "rgba(0, 0, 0, 0.6)",
    shadowOff: 8,
  });
  ctx.save();
  ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
  ctx.fillRect(o.x + 4, o.y + 4, o.w - 8, 6);
  ctx.restore();

  // Screen well.
  const s = L.screen;
  ctx.fillStyle = "#05040b";
  ctx.fillRect(s.x - 5, s.y - 5, s.w + 10, s.h + 10);
  if (!scene.footage.exists) {
    const file = scene.footage.src.split("/").pop() ?? "face.mp4";
    drawScreenPlaceholder(ctx, t, s, {
      icon: "camera",
      title: "CAMERA FEED PENDING",
      path: `DROP ${file.toUpperCase()} > PUBLIC/${scene.footage.src.toUpperCase()}`,
    });
  } else {
    ctx.fillStyle = "#07060f";
    ctx.fillRect(s.x, s.y, s.w, s.h);
  }

  // Bezel details: vents, brand, LED.
  const by = o.y + o.h - 12;
  ctx.save();
  ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
  for (let i = 0; i < 5; i++) ctx.fillRect(o.x + 18 + i * 9, by, 5, 3);
  const brand = "GEEKVISION // 30FPS";
  const brandW = measurePix(ctx, brand, 6);
  drawPixText(ctx, brand, o.x + o.w - 16, by + 1, {
    size: 6,
    color: "rgba(185, 200, 232, 0.55)",
    align: "right",
    shadow: false,
  });
  if (Math.floor(t * 2.4) % 2 === 0) {
    ctx.fillStyle = "#ff3d5a";
    ctx.fillRect(o.x + o.w - 16 - brandW - 14, by - 2, 6, 6);
  }
  ctx.restore();

  // Nameplate with live equalizer.
  const np = L.nameplate;
  const na = easeOut(clamp((t - 0.1) / 0.3));
  if (na > 0) {
    ctx.save();
    ctx.globalAlpha *= na;
    drawPanel(ctx, np.x, np.y, np.w, np.h, {
      fill: "rgba(11, 7, 20, 0.94)",
      border: PALETTE.cyan,
      borderW: 3,
      shadow: PALETTE.pink,
      shadowOff: 4,
    });
    const npText = (scene.nameplate ?? "SATYA DILEEP").toUpperCase();
    const eqW = portrait ? 74 : 82;
    const avail = np.w - 28 - eqW - 14;
    const fs = fitFontSize(ctx, npText, avail, 10, 6);
    ctx.fillStyle = PALETTE.yellow;
    ctx.fillRect(np.x + 14, np.y + Math.round(np.h / 2) - 4, 8, 8);
    drawPixText(ctx, npText, np.x + 30, np.y + Math.round(np.h / 2) + 1, {
      size: fs,
      color: PALETTE.paper,
      shadowOffset: 2,
    });
    const eqX = np.x + np.w - eqW - 8;
    const bars = 7;
    for (let i = 0; i < bars; i++) {
      const hgt = 6 + Math.round((Math.sin(t * (5 + i * 1.3) + i * 1.7) * 0.5 + 0.5) * (np.h - 22));
      ctx.fillStyle = i % 2 === 0 ? PALETTE.cyan : PALETTE.yellow;
      ctx.fillRect(eqX + i * 9, np.y + np.h - 9 - hgt, 6, hgt);
    }
    ctx.restore();
  }

  // Landscape: "ON AIR" sign in the right margin.
  if (!portrait) {
    drawPanel(ctx, 776, 96, 132, 52, {
      fill: "rgba(11, 7, 20, 0.9)",
      border: PALETTE.yellow,
      borderW: 3,
      shadow: PALETTE.pink,
      shadowOff: 4,
    });
    const on = Math.floor(t * 2) % 2 === 0;
    ctx.fillStyle = on ? "#ff3d5a" : "rgba(255, 61, 90, 0.3)";
    ctx.fillRect(790, 117, 10, 10);
    drawPixText(ctx, "ON AIR", 846, 123, {
      size: 13,
      color: PALETTE.yellow,
      align: "center",
      shadowOffset: 2,
    });
  }

  // Pixel host reacting to the real face feed.
  const m = L.mascot;
  drawSpotlight(ctx, m.x, m.y - 190 * m.scale, 240 * m.scale + 60, 0.16);
  const gesture: Gesture = Math.floor(t / 2.3) % 2 === 0 ? "idle" : "explain";
  drawMascot(ctx, {
    t,
    x: m.x,
    y: m.y,
    scale: m.scale,
    gesture,
    seed: 11,
    lookX: portrait ? 0.02 : 0.52,
    lookY: portrait ? -0.42 : -0.28,
    browRaise: 0.16,
  });

  drawScreenOverlay(ctx, t, W, H);
}

// ---------------------------------------------------------------------------
// Clip (screen recording backdrop; browser chrome + notes are HTML layers)
// ---------------------------------------------------------------------------

export function drawClipBackdrop(ctx: Ctx, t: number, format: StageFormat, scene: ResolvedClipScene) {
  const { stageW: W, stageH: H } = getFormat(format);
  const L = CLIP_LAYOUTS[format];
  drawStageBackdrop(ctx, t, format, { energy: 0.26 + 0.06 * Math.sin(t * 1.6), dim: 0.64 });
  drawGlitchBars(ctx, t, format, 0.5);
  drawSpotlight(ctx, L.screen.x + L.screen.w / 2, L.screen.y + L.screen.h / 2, 330, 0.09);
  drawCornerBrackets(
    ctx,
    L.frame.x - 10,
    L.frame.y - 10,
    L.frame.w + 20,
    L.frame.h + 20,
    16,
    "rgba(45, 226, 230, 0.5)",
    2,
  );
  if (!scene.clip.exists) {
    const file = scene.clip.src.split("/").pop() ?? "clip.mp4";
    drawScreenPlaceholder(ctx, t, L.screen, {
      icon: "screen",
      title: "SCREEN RECORDING PENDING",
      path: `DROP ${file.toUpperCase()} > PUBLIC/${scene.clip.src.toUpperCase()}`,
    });
  }
  drawScreenOverlay(ctx, t, W, H);
}
