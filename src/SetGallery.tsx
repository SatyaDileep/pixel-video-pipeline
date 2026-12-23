import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { getFormat } from "./engine/format";
import type { StageFormat } from "./engine/format";
import type { WeatherPreset } from "./engine/weather";
import { drawGallery, galleryAt, getGallerySegments } from "./shots/gallery";
import { getSet, setSupportsWeather } from "./sets";
import "./styles.css";

const WEATHER_LABEL: Record<WeatherPreset, string> = {
  "clear-night": "CLEAR NIGHT",
  snowy: "SNOWY NIGHT",
  windy: "WINDY NIGHT",
  autumn: "AUTUMN DUSK",
};

/**
 * Background library gallery: 5 sets x 2.2 s, each with its own camera move
 * and a small cast moment. `drawSet` / `SETS` in src/sets drive everything;
 * set metadata comes from src/data/library.json.
 */
export interface SetGalleryProps {
  format?: StageFormat;
}

export function SetGallery({ format = "portrait" }: SetGalleryProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { stageW, stageH, outputW, outputH } = getFormat(format);

  const [fontHandle] = useState(() => delayRender("Loading Press Start 2P"));
  useEffect(() => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      continueRender(fontHandle);
    };
    const face = new FontFace(
      "Press Start 2P",
      `url('${staticFile("fonts/PressStart2P-Regular.ttf")}') format('truetype')`,
      { weight: "400", style: "normal" },
    );
    face
      .load()
      .then((loaded) => {
        document.fonts.add(loaded);
        finish();
      })
      .catch((err) => {
        console.error("Pixel font failed to load", err);
        finish();
      });
    const timer = setTimeout(finish, 8000);
    return () => clearTimeout(timer);
  }, [fontHandle]);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    drawGallery(ctx, t, format);
  }, [t, format]);

  const { index, segment } = galleryAt(t, format);
  const set = getSet(segment.set);
  const total = getGallerySegments(format).length;
  const recOn = Math.floor(t * 2) % 2 === 0;

  return (
    <AbsoluteFill
      className={format === "landscape" ? "landscape" : undefined}
      style={{ backgroundColor: "#050814", width: outputW, height: outputH }}
    >
      <canvas ref={canvasRef} width={stageW} height={stageH} className="stage" />
      <div className="hud-scrim" />

      <div className="hud-top">
        <div>
          SET.LIBRARY <span className="hud-dim">// {String(index + 1).padStart(2, "0")}/{String(total).padStart(2, "0")}</span>
        </div>
        <div className="hud-rec">
          <span className="rec-dot" style={{ opacity: recOn ? 1 : 0.25 }} />
          REC
        </div>
      </div>
      <div className="hud-sub">
        {set.label.toUpperCase()}
        {setSupportsWeather(segment.set, segment.weather)
          ? ` // ${WEATHER_LABEL[segment.weather]}`
          : ""}{" "}
        // {segment.cameraLabel}
      </div>

      <div className="caption-wrap gallery-wrap">
        <div className="caption-plate">
          <div className="caption-notch" />
          <div className="caption-text">
            <span className="accent">{set.label.toUpperCase()}</span>
          </div>
          <div className="gallery-desc">{set.desc}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
}
