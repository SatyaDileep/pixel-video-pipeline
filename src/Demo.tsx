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
import { AUDIO_START, getDemoState } from "./engine/demoTimeline";
import { drawDemo } from "./engine/demo";
import { getFormat, type StageFormat } from "./engine/format";
import "./styles.css";

export interface DemoProps {
  format?: StageFormat;
}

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

export function Demo({ format = "portrait" }: DemoProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { stageW, stageH, outputW, outputH } = getFormat(format);

  // Make sure the pixel font is ready before Remotion takes the frame.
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
    drawDemo(ctx, t, format);
  }, [t, format]);

  const state = getDemoState(t, format);
  const recOn = Math.floor(t * 2) % 2 === 0;

  return (
    <AbsoluteFill
      className={format === "landscape" ? "landscape" : undefined}
      style={{ backgroundColor: "#06030e", width: outputW, height: outputH }}
    >
      <canvas ref={canvasRef} width={stageW} height={stageH} className="stage" />

      <div className="hud-top">
        <div>
          GEEK.EXE <span className="hud-dim">// 001</span>
        </div>
        <div className="hud-rec">
          <span className="rec-dot" style={{ opacity: recOn ? 1 : 0.25 }} />
          REC
        </div>
      </div>

      {state.caption ? (
        <div className="caption-wrap">
          <div className="caption-plate">
            <div className="caption-notch" />
            <div className="caption-text">
              <CaptionText text={state.caption.text} accent={state.caption.accent} />
            </div>
          </div>
        </div>
      ) : null}

      <Sequence from={Math.round(AUDIO_START * fps)} name="Demo voiceover">
        <Audio src={staticFile("demo/audio.wav")} />
      </Sequence>
    </AbsoluteFill>
  );
}
