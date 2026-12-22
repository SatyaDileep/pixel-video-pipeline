import type { FC } from "react";
import { Composition } from "remotion";
import { Demo } from "./Demo";
import { Family } from "./Family";
import { FPS, OUTPUT_H, OUTPUT_W } from "./engine/constants";
import { DEMO_FRAMES } from "./engine/demoTimeline";
import { FAMILY_FRAMES } from "./engine/familyTimeline";

export const RemotionRoot: FC = () => {
  return (
    <>
      <Composition
        id="GeekDemo"
        component={Demo}
        durationInFrames={DEMO_FRAMES}
        fps={FPS}
        width={OUTPUT_W}
        height={OUTPUT_H}
      />
      <Composition
        id="GeekFamily"
        component={Family}
        durationInFrames={FAMILY_FRAMES}
        fps={FPS}
        width={OUTPUT_W}
        height={OUTPUT_H}
      />
    </>
  );
};
