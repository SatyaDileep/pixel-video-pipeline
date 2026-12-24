import { Fragment } from "react";
import { Loop, OffthreadVideo, staticFile, useVideoConfig } from "remotion";
import { clamp, easeOut } from "../engine/draw";
import { getFormat, type StageFormat } from "../engine/format";
import { CLIP_LAYOUTS, TALK_LAYOUTS } from "./layout";
import { DIAGRAM_COLORS } from "./paint";
import type { DiagramColor, ResolvedClipScene, ResolvedTalkingHeadScene } from "./types";

function noteColor(color: DiagramColor | undefined) {
  return DIAGRAM_COLORS[color ?? "cyan"] ?? DIAGRAM_COLORS.cyan;
}

// ---------------------------------------------------------------------------
// Talking head: real footage inside the pixel CRT monitor drawn by the canvas
// ---------------------------------------------------------------------------

export function TalkingHeadOverlay({
  t,
  scene,
  format,
}: {
  t: number;
  scene: ResolvedTalkingHeadScene;
  format: StageFormat;
}) {
  const { fps } = useVideoConfig();
  const spec = getFormat(format);
  const scale = spec.scale;
  if (!scene.footage.exists) return null;
  const s = TALK_LAYOUTS[format].screen;
  const srcFrames =
    scene.footage.duration && scene.footage.duration > 0
      ? Math.max(1, Math.floor(scene.footage.duration * fps))
      : Math.max(1, scene.durationInFrames);
  const scanTop = ((t * 0.14) % 1) * 100;
  return (
    <div
      className="ep-footage-window"
      style={{
        left: s.x * scale,
        top: s.y * scale,
        width: s.w * scale,
        height: s.h * scale,
      }}
    >
      <Loop durationInFrames={srcFrames} name="Talking head footage">
        <OffthreadVideo
          src={staticFile(scene.footage.src)}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        />
      </Loop>
      <div className="ep-scanlines" />
      <div className="ep-scanbar" style={{ top: `${scanTop}%` }} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Clip: screen recording in a pixel browser frame + pinned field notes
// ---------------------------------------------------------------------------

function Dot({ color, size }: { color: string; size: number }) {
  return <span className="ep-browser-dot" style={{ background: color, width: size, height: size }} />;
}

export function ClipOverlay({
  t,
  scene,
  format,
}: {
  t: number;
  scene: ResolvedClipScene;
  format: StageFormat;
}) {
  const { fps } = useVideoConfig();
  const spec = getFormat(format);
  const scale = spec.scale;
  const L = CLIP_LAYOUTS[format];
  const frame = L.frame;
  const s = L.screen;
  const notes = L.notes;
  const clip = scene.clip;
  const border = Math.round(2 * scale);
  const barH = Math.round((s.y - frame.y - 2) * scale);
  const dotSize = 11;
  const srcFrames =
    clip.duration && clip.duration > 0
      ? Math.max(1, Math.floor(clip.duration * fps))
      : Math.max(1, scene.durationInFrames);

  return (
    <>
      {clip.exists ? (
        <div
          className="ep-clip-video"
          style={{
            left: s.x * scale,
            top: s.y * scale,
            width: s.w * scale,
            height: s.h * scale,
          }}
        >
          <Loop durationInFrames={srcFrames} name="Screen recording clip">
            <OffthreadVideo
              src={staticFile(clip.src)}
              muted
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
          </Loop>
          <div className="ep-scanlines ep-scanlines-soft" />
        </div>
      ) : null}

      {/* Browser chrome outline + title bar (the screen area itself stays transparent). */}
      <div
        className="ep-browser"
        style={{
          left: frame.x * scale,
          top: frame.y * scale,
          width: frame.w * scale,
          height: frame.h * scale,
          borderWidth: border,
        }}
      >
        <div
          className="ep-browser-bar"
          style={{ height: barH, borderBottomWidth: border }}
        >
          <div className="ep-browser-dots">
            <Dot color="#ff3d5a" size={dotSize} />
            <Dot color="#ffe03c" size={dotSize} />
            <Dot color="#7cfc9e" size={dotSize} />
          </div>
          <div className="ep-browser-title" style={{ fontSize: Math.round(11 * scale) }}>
            {(clip.label || "SCREEN RECORDING").toUpperCase()}
          </div>
          {clip.url ? (
            <div className="ep-browser-url" style={{ fontSize: Math.round(8 * scale) }}>
              {clip.url}
            </div>
          ) : null}
        </div>
      </div>

      {/* Pins anchored inside the recording window. */}
      {scene.notes.map((note) => {
        if (t < note.reveal) return null;
        const p = noteColor(note.color);
        const u = easeOut(clamp((t - note.reveal) / 0.28));
        const pulse = ((t - note.reveal) % 1.3) / 1.3;
        const x = (s.x + note.x * s.w) * scale;
        const y = (s.y + note.y * s.h) * scale;
        return (
          <Fragment key={`pin-${note.n}`}>
            <div
              className="ep-pin-ring"
              style={{
                left: x,
                top: y,
                borderColor: p.main,
                transform: `translate(-50%, -50%) scale(${0.85 + pulse * 1.15})`,
                opacity: (1 - u) + (1 - pulse) * 0.6 * u,
              }}
            />
            <div
              className="ep-pin"
              style={{
                left: x,
                top: y,
                borderColor: p.main,
                color: p.main,
                transform: `translate(-50%, -50%) scale(${0.55 + 0.45 * u})`,
                opacity: u,
              }}
            >
              {note.n}
            </div>
          </Fragment>
        );
      })}

      {/* Field notes column. */}
      <div
        className="ep-notes"
        style={{
          left: notes.x * scale,
          top: notes.y * scale,
          width: notes.w * scale,
          height: notes.h * scale,
        }}
      >
        <div className="ep-notes-head">
          <span className="ep-notes-label">
            <span className="ep-notes-dot" />
            FIELD NOTES
          </span>
          <span className="ep-notes-count">{scene.notes.length} PINS</span>
        </div>

        <div className="ep-notes-list">
          {scene.notes.map((note) => {
            const p = noteColor(note.color);
            if (t < note.reveal) {
              return (
                <div className="ep-note ep-note-ghost" key={`ghost-${note.n}`}>
                  <div className="ep-note-num">?</div>
                  <div className="ep-note-body">
                    <div className="ep-note-kicker">PIN {note.n}</div>
                    <div className="ep-note-text">AWAITING REVEAL</div>
                  </div>
                </div>
              );
            }
            const u = easeOut(clamp((t - note.reveal) / 0.32));
            return (
              <div
                className="ep-note"
                key={`note-${note.n}`}
                style={{
                  borderColor: p.main,
                  opacity: u,
                  transform: `translateY(${(1 - u) * 16}px)`,
                }}
              >
                <div
                  className="ep-note-num"
                  style={{ borderColor: p.main, color: p.main, background: p.soft }}
                >
                  {note.n}
                </div>
                <div className="ep-note-body">
                  <div className="ep-note-kicker" style={{ color: p.main }}>
                    PIN {note.n} // OBSERVATION
                  </div>
                  <div className="ep-note-text">{note.text.toUpperCase()}</div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="ep-notes-foot">RECORDING TEARDOWN // MODEL + CODE</div>
      </div>
    </>
  );
}
