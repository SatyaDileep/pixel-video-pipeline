import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { StageFormat } from "./engine/format";
import { getFormat } from "./engine/format";
import type { WeatherPreset } from "./engine/weather";
import {
  DOOR_INTRO_DURATION,
  DOOR_INTRO_LINE_START,
  DOOR_OUTRO_LINE_START,
  drawDoorIntro,
  drawDoorOutro,
  getDoorCombinedCaption,
} from "./shots/door";
import "./styles.css";

export interface DoorDemoProps {
  weather?: WeatherPreset;
  format?: StageFormat;
}

const WEATHER_LABEL: Record<WeatherPreset, string> = {
  "clear-night": "CLEAR NIGHT",
  snowy: "SNOWY NIGHT",
  windy: "WINDY NIGHT",
  autumn: "AUTUMN DUSK",
};

function CaptionText({ text, accent }: { text: string; accent: string }) {
  const i = text.indexOf(accent);
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <span className="accent">{accent}</span>
      {text.slice(i + accent.length)}
    </>
  );
}

/**
 * Plays the reusable door intro (camera pushes into the house, geek spins
 * around from his desk and says "Hey there! Come on in!") followed by the door
 * outro (wave goodbye, pull out through the door, door shuts on the wide
 * seasonal exterior). `weather` swaps the season/weather preset.
 */
export function DoorDemo({ weather: weatherProp, format = "portrait" }: DoorDemoProps) {
  const weather: WeatherPreset = weatherProp ?? "snowy";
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
    if (t < DOOR_INTRO_DURATION) drawDoorIntro(ctx, t, weather, "geek", format);
    else drawDoorOutro(ctx, t - DOOR_INTRO_DURATION, weather, format);
  }, [t, weather, format]);

  const caption = getDoorCombinedCaption(t);
  const recOn = Math.floor(t * 2) % 2 === 0;

  return (
    <AbsoluteFill
      className={format === "landscape" ? "landscape" : undefined}
      style={{ backgroundColor: "#050814", width: outputW, height: outputH }}
    >
      <canvas ref={canvasRef} width={stageW} height={stageH} className="stage" />

      <div className="hud-top">
        <div>
          GEEK.DOOR <span className="hud-dim">// 003</span>
        </div>
        <div className="hud-rec">
          <span className="rec-dot" style={{ opacity: recOn ? 1 : 0.25 }} />
          REC
        </div>
      </div>
      <div className="hud-sub">{WEATHER_LABEL[weather]} // DOOR SHOT</div>

      {caption ? (
        <div className="caption-wrap">
          <div className="caption-plate">
            <div className="caption-notch" />
            <div className="caption-text">
              <CaptionText text={caption.text} accent={caption.accent} />
            </div>
          </div>
        </div>
      ) : null}

      <Sequence from={Math.round(DOOR_INTRO_LINE_START * fps)} name="Door intro line">
        <Audio src={staticFile("door/intro.wav")} />
      </Sequence>
      <Sequence
        from={Math.round((DOOR_INTRO_DURATION + DOOR_OUTRO_LINE_START) * fps)}
        name="Door outro line"
      >
        <Audio src={staticFile("door/outro.wav")} />
      </Sequence>
    </AbsoluteFill>
  );
}
