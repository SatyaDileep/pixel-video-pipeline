import type { FC } from "react";
import { Composition } from "remotion";
import { Demo } from "./Demo";
import { DoorDemo } from "./DoorDemo";
import { Family } from "./Family";
import { SetGallery } from "./SetGallery";
import { FPS, OUTPUT_H, OUTPUT_W } from "./engine/constants";
import { DEMO_FRAMES } from "./engine/demoTimeline";
import { FAMILY_FRAMES } from "./engine/familyTimeline";
import { GALLERY_FRAMES } from "./shots/gallery";
import { DOOR_TOTAL_FRAMES } from "./shots/door";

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
      <Composition
        id="GeekDoor"
        component={DoorDemo}
        durationInFrames={DOOR_TOTAL_FRAMES}
        fps={FPS}
        width={OUTPUT_W}
        height={OUTPUT_H}
        defaultProps={{ weather: "snowy" as const }}
      />
      <Composition
        id="GeekDoorAutumn"
        component={DoorDemo}
        durationInFrames={DOOR_TOTAL_FRAMES}
        fps={FPS}
        width={OUTPUT_W}
        height={OUTPUT_H}
        defaultProps={{ weather: "autumn" as const }}
      />
      <Composition
        id="GeekDoorWindy"
        component={DoorDemo}
        durationInFrames={DOOR_TOTAL_FRAMES}
        fps={FPS}
        width={OUTPUT_W}
        height={OUTPUT_H}
        defaultProps={{ weather: "windy" as const }}
      />
      <Composition
        id="GeekDoorClear"
        component={DoorDemo}
        durationInFrames={DOOR_TOTAL_FRAMES}
        fps={FPS}
        width={OUTPUT_W}
        height={OUTPUT_H}
        defaultProps={{ weather: "clear-night" as const }}
      />
      <Composition
        id="SetGallery"
        component={SetGallery}
        durationInFrames={GALLERY_FRAMES}
        fps={FPS}
        width={OUTPUT_W}
        height={OUTPUT_H}
      />
    </>
  );
};
