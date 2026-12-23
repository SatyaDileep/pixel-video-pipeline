import { OUTPUT_H, OUTPUT_W, STAGE_H, STAGE_W } from "./constants";

/**
 * Stage formats. Every composition renders a stage-sized canvas (920k pixels
 * total) and upscales 2x nearest-neighbour to the output size.
 *
 * - portrait:  540x960 stage -> 1080x1920 output (9:16)
 * - landscape: 960x540 stage -> 1920x1080 output (16:9)
 *
 * Sets, shot templates and overlays read stage size from here (or from the
 * `format` argument) instead of hardcoding portrait dimensions.
 */
export type StageFormat = "portrait" | "landscape";

export interface FormatSpec {
  id: StageFormat;
  label: string;
  aspect: string;
  stageW: number;
  stageH: number;
  outputW: number;
  outputH: number;
  /** Output pixels per stage pixel. */
  scale: number;
}

export const FORMATS: Record<StageFormat, FormatSpec> = {
  portrait: {
    id: "portrait",
    label: "Vertical 9:16",
    aspect: "9:16",
    stageW: STAGE_W,
    stageH: STAGE_H,
    outputW: OUTPUT_W,
    outputH: OUTPUT_H,
    scale: OUTPUT_W / STAGE_W,
  },
  landscape: {
    id: "landscape",
    label: "Landscape 16:9",
    aspect: "16:9",
    stageW: 960,
    stageH: 540,
    outputW: 1920,
    outputH: 1080,
    scale: 1920 / 960,
  },
};

export const FORMAT_IDS: StageFormat[] = ["portrait", "landscape"];

export const DEFAULT_FORMAT: StageFormat = "portrait";

export function getFormat(format: StageFormat = DEFAULT_FORMAT): FormatSpec {
  return FORMATS[format] ?? FORMATS.portrait;
}
