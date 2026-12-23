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
import { drawFamily } from "./engine/family";
import { getFormat, type StageFormat } from "./engine/format";
import {
  BABY_LINE_START,
  FEMALE_LINE_START,
  GEEK_LINE_START,
  getFamilyState,
} from "./engine/familyTimeline";
import "./styles.css";

export interface FamilyProps {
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

export function Family({ format = "portrait" }: FamilyProps) {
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
    drawFamily(ctx, t, format);
  }, [t, format]);

  const state = getFamilyState(t, format);
  const recOn = Math.floor(t * 2) % 2 === 0;

  return (
    <AbsoluteFill
      className={format === "landscape" ? "landscape" : undefined}
      style={{ backgroundColor: "#06030e", width: outputW, height: outputH }}
    >
      <canvas ref={canvasRef} width={stageW} height={stageH} className="stage" />

      <div className="hud-top">
        <div>
          GEEK.FAMILY <span className="hud-dim">// 002</span>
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

      <Sequence from={Math.round(GEEK_LINE_START * fps)} name="Geek line">
        <Audio src={staticFile("family/geek.wav")} />
      </Sequence>
      <Sequence from={Math.round(FEMALE_LINE_START * fps)} name="Female line">
        <Audio src={staticFile("family/female.wav")} />
      </Sequence>
      <Sequence from={Math.round(BABY_LINE_START * fps)} name="Baby line">
        <Audio src={staticFile("family/baby.wav")} />
      </Sequence>
    </AbsoluteFill>
  );
}
