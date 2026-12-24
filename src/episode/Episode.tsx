import { useEffect, useLayoutEffect, useRef, useState, type FC } from "react";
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
import { getFormat, type StageFormat } from "../engine/format";
import { EPISODES, getEpisode } from "../episodes";
import { SceneCaptions } from "./Captions";
import { ClipOverlay, TalkingHeadOverlay } from "./Overlays";
import {
  drawClipBackdrop,
  drawDiagram,
  drawEndcard,
  drawMonologue,
  drawTalkBackdrop,
  drawTitleCard,
} from "./scenePainters";
import type { ResolvedEpisode, ResolvedScene } from "./types";

export interface EpisodeProps {
  slug?: string;
  format?: StageFormat;
}

/** Draws one scene onto a stage-sized canvas and mounts its DOM overlays + VO. */
const SceneView: FC<{
  scene: ResolvedScene;
  format: StageFormat;
  episode: ResolvedEpisode;
}> = ({ scene, format, episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { stageW, stageH } = getFormat(format);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, stageW, stageH);
    switch (scene.type) {
      case "title":
        drawTitleCard(ctx, t, format, scene);
        break;
      case "monologue":
        drawMonologue(ctx, t, format, scene);
        break;
      case "diagram":
        drawDiagram(ctx, t, format, scene);
        break;
      case "talkingHead":
        drawTalkBackdrop(ctx, t, format, scene);
        break;
      case "clip":
        drawClipBackdrop(ctx, t, format, scene);
        break;
      case "endcard":
        drawEndcard(
          ctx,
          t,
          format,
          scene,
          `${episode.series} // ${episode.episode}`,
          episode.handle,
        );
        break;
    }
  }, [t, format, scene, stageW, stageH, episode.series, episode.episode, episode.handle]);

  return (
    <>
      <canvas ref={canvasRef} width={stageW} height={stageH} className="stage" />

      {scene.type === "talkingHead" ? (
        <TalkingHeadOverlay t={t} scene={scene} format={format} />
      ) : null}

      {scene.type === "clip" ? <ClipOverlay t={t} scene={scene} format={format} /> : null}

      <SceneCaptions captions={scene.captions} t={t} />

      {scene.voice ? (
        <Sequence from={Math.round(scene.voiceDelay * fps)} name={`${scene.id} voice`}>
          <Audio src={staticFile(scene.voice.src)} volume={scene.voice.gain} />
        </Sequence>
      ) : null}
    </>
  );
};

export const Episode: FC<EpisodeProps> = ({ slug, format = "portrait" }) => {
  const episode = slug ? getEpisode(slug) : EPISODES[0];
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { outputW, outputH } = getFormat(format);

  const [fontReady, setFontReady] = useState(false);
  const [fontHandle] = useState(() => delayRender("Loading Press Start 2P"));

  // Load Press Start 2P before mounting scene canvases so every fillText uses it.
  useEffect(() => {
    let cancelled = false;
    const face = new FontFace(
      "Press Start 2P",
      `url('${staticFile("fonts/PressStart2P-Regular.ttf")}') format('truetype')`,
      { weight: "400", style: "normal" },
    );
    face
      .load()
      .then((loaded) => {
        document.fonts.add(loaded);
      })
      .catch((err) => {
        console.error("Pixel font failed to load", err);
      })
      .finally(() => {
        if (!cancelled) setFontReady(true);
      });
    const timer = setTimeout(() => {
      if (!cancelled) setFontReady(true);
    }, 8000);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  // Release Remotion only after the font is ready, scenes mounted, and canvas layout effects ran.
  useEffect(() => {
    if (!fontReady) return;
    const raf = requestAnimationFrame(() => continueRender(fontHandle));
    return () => cancelAnimationFrame(raf);
  }, [fontReady, fontHandle]);

  const recOn = Math.floor(t * 2) % 2 === 0;

  return (
    <AbsoluteFill
      className={format === "landscape" ? "landscape" : undefined}
      style={{ backgroundColor: "#06030e", width: outputW, height: outputH }}
    >
      {fontReady ? (
        <>
          {episode.scenes.map((scene) => (
            <Sequence
              key={scene.id}
              from={scene.fromFrame}
              durationInFrames={scene.durationInFrames}
              name={`${scene.index + 1}. ${scene.type} '${scene.id}'`}
            >
              <SceneView scene={scene} format={format} episode={episode} />
            </Sequence>
          ))}

          {episode.music ? (
            <Audio src={staticFile(episode.music.src)} volume={episode.music.gain} loop />
          ) : null}

          <div className="hud-scrim" />
          <div className="hud-top ep-hud">
            <div>
              {episode.series} <span className="hud-dim">// {episode.episode}</span>
            </div>
            <div className="hud-rec">
              <span className="rec-dot" style={{ opacity: recOn ? 1 : 0.25 }} />
              REC
            </div>
          </div>
        </>
      ) : null}
    </AbsoluteFill>
  );
};
