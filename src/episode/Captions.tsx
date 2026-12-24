import type { EpisodeCaption } from "./types";

function CaptionText({ text, accent }: { text: string; accent?: string }) {
  if (!accent) return <>{text}</>;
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

/** Renders the active scene-local caption line. */
export function SceneCaptions({ captions, t }: { captions: EpisodeCaption[]; t: number }) {
  const active = captions.find((c) => t >= c.start && t < c.end);
  if (!active) return null;
  return (
    <div className="caption-wrap ep-caption">
      <div className="caption-plate">
        <div className="caption-notch" />
        <div className="caption-text">
          <CaptionText text={active.text} accent={active.accent} />
        </div>
      </div>
    </div>
  );
}
