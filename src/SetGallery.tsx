import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { OUTPUT_H, OUTPUT_W, STAGE_H, STAGE_W } from "./engine/constants";
import type { WeatherPreset } from "./engine/weather";
import { drawGallery, galleryAt, GALLERY_SEGMENTS } from "./shots/gallery";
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
export function SetGallery() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const canvasRef = useRef<HTMLCanvasElement>(null);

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
    drawGallery(ctx, t);
  }, [t]);

  const { index, segment } = galleryAt(t);
  const set = getSet(segment.set);
  const total = GALLERY_SEGMENTS.length;
  const recOn = Math.floor(t * 2) % 2 === 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#050814", width: OUTPUT_W, height: OUTPUT_H }}>
      <canvas ref={canvasRef} width={STAGE_W} height={STAGE_H} className="stage" />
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

      <div className="caption-wrap">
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
