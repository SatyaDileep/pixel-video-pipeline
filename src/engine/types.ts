export type MouthShape = "X" | "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H";

export type CharacterKind = "geek" | "female" | "baby";

export type BabyMode = "crawl" | "sit" | "wave";

export type Gesture =
  | "idle"
  | "explain"
  | "point"
  | "shrug"
  | "think"
  | "adjust"
  | "wave"
  | "shock"
  | "cheer";

export interface CharacterState {
  x: number;
  y: number;
  scale: number;
  flip: 1 | -1;
  t: number;
  walkPhase: number;
  walkAmount: number;
  jumpT: number | null;
  gesture: Gesture;
  mouth: MouthShape;
  blink: number;
  lookX: number;
  lookY: number;
  browRaise: number;
  browTilt: number;
  headTilt: number;
  lean: number;
  kind?: CharacterKind;
  babyMode?: BabyMode;
}

export interface LipCue {
  start: number;
  end: number;
  value: MouthShape;
}

export interface LipSyncData {
  metadata: { duration: number };
  mouthCues: LipCue[];
}

export interface CaptionLine {
  start: number;
  end: number;
  text: string;
  accent: string;
}

export interface DemoState {
  character: CharacterState;
  caption: CaptionLine | null;
  energy: number;
}

export interface FamilyState {
  characters: CharacterState[];
  caption: CaptionLine | null;
  energy: number;
}
