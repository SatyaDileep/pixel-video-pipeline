import type { CharacterKind, LipSyncData } from "../engine/types";
import type { SetId } from "../sets";

/**
 * Resolved episode manifest types.
 *
 * The authoring manifest lives in `episodes/<slug>.json`; the builder
 * (`pipeline/episode.py`) resolves voices, captions, reveals, footage checks
 * and frame timings into `src/data/episodes/<slug>.json`, which is what the
 * Remotion `Episode` composition consumes.
 */

export type SceneType = "title" | "monologue" | "diagram" | "clip" | "talkingHead" | "endcard";

export type DiagramColor = "cyan" | "pink" | "yellow" | "green";

export type VoiceMode = "draft" | "recorded" | "footage";

export interface EpisodeCaption {
  /** Scene-local seconds. */
  start: number;
  end: number;
  text: string;
  accent: string;
}

export interface EpisodeVoice {
  /** Path relative to `public/`. */
  src: string;
  duration: number;
  gain: number;
  mode: VoiceMode;
}

export interface EpisodeMusic {
  src: string;
  exists: boolean;
  gain: number;
}

export interface BaseResolvedScene {
  id: string;
  index: number;
  type: SceneType;
  fromFrame: number;
  durationInFrames: number;
  /** Scene duration in seconds. */
  duration: number;
  /** Seconds of silence before the voice starts (local to the scene). */
  voiceDelay: number;
  voice: EpisodeVoice | null;
  captions: EpisodeCaption[];
  lipsync?: LipSyncData | null;
}

export interface ResolvedTitleScene extends BaseResolvedScene {
  type: "title";
  /** On-screen character for the waving mascot. Defaults to "geek". */
  character?: CharacterKind;
  kicker: string;
  lines: string[];
  accent?: string;
  sub?: string;
}

export interface ResolvedMonologueScene extends BaseResolvedScene {
  type: "monologue";
  set: SetId;
  gesture: string;
  /** Presenter character. Defaults to "geek". */
  character?: CharacterKind;
}

export interface ResolvedDiagramCard {
  /** split template */
  label?: string;
  sub?: string;
  items?: string[];
  verdict?: string;
  /** three template */
  n?: string;
  title?: string;
  desc?: string;
  color: DiagramColor;
  /** Seconds (scene-local) when the card appears. */
  reveal: number;
}

export interface ResolvedDiagramScene extends BaseResolvedScene {
  type: "diagram";
  template: "split" | "three";
  title: string;
  subtitle?: string;
  cards: ResolvedDiagramCard[];
  verdict?: { text: string; reveal: number } | null;
}

export interface ResolvedClipNote {
  n: string;
  text: string;
  /** 0..1 anchor inside the video window. */
  x: number;
  y: number;
  color?: DiagramColor;
  /** Seconds (scene-local) when the note + marker appear. */
  reveal: number;
}

export interface ResolvedClipScene extends BaseResolvedScene {
  type: "clip";
  clip: {
    src: string;
    label?: string;
    url?: string;
    exists: boolean;
    duration: number | null;
  };
  notes: ResolvedClipNote[];
}

export interface ResolvedTalkingHeadScene extends BaseResolvedScene {
  type: "talkingHead";
  nameplate?: string;
  footage: {
    src: string;
    exists: boolean;
    duration: number | null;
  };
}

export interface ResolvedEndcardScene extends BaseResolvedScene {
  type: "endcard";
  set: SetId;
  gesture: string;
  /** Presenter character. Defaults to "geek". */
  character?: CharacterKind;
  headline: string[];
  next?: string;
  cta?: string;
}

export type ResolvedScene =
  | ResolvedTitleScene
  | ResolvedMonologueScene
  | ResolvedDiagramScene
  | ResolvedClipScene
  | ResolvedTalkingHeadScene
  | ResolvedEndcardScene;

export interface ResolvedEpisode {
  version: number;
  builder: string;
  slug: string;
  index: string;
  compositionBase: string;
  series: string;
  episode: string;
  title: string;
  shortTitle: string;
  channel: string;
  handle: string;
  fps: number;
  totalFrames: number;
  duration: number;
  music: EpisodeMusic | null;
  scenes: ResolvedScene[];
}
