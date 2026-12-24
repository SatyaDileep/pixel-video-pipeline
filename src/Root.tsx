import { Fragment, type FC } from "react";
import { Composition } from "remotion";
import { Demo } from "./Demo";
import { DoorDemo } from "./DoorDemo";
import { Family } from "./Family";
import { SetGallery } from "./SetGallery";
import { Episode } from "./episode/Episode";
import { EPISODES } from "./episodes";
import { FPS, OUTPUT_H, OUTPUT_W } from "./engine/constants";
import { DEMO_FRAMES } from "./engine/demoTimeline";
import { FAMILY_FRAMES } from "./engine/familyTimeline";
import { getFormat } from "./engine/format";
import { GALLERY_FRAMES } from "./shots/gallery";
import { DOOR_TOTAL_FRAMES } from "./shots/door";

const LANDSCAPE = getFormat("landscape");

export const RemotionRoot: FC = () => {
  return (
    <>
      {/* Portrait 9:16 masters (540x960 stage -> 1080x1920) */}
      <Composition
        id="GeekDemo"
        component={Demo}
        durationInFrames={DEMO_FRAMES}
        fps={FPS}
        width={OUTPUT_W}
        height={OUTPUT_H}
        defaultProps={{ format: "portrait" as const }}
      />
      <Composition
        id="GeekFamily"
        component={Family}
        durationInFrames={FAMILY_FRAMES}
        fps={FPS}
        width={OUTPUT_W}
        height={OUTPUT_H}
        defaultProps={{ format: "portrait" as const }}
      />
      <Composition
        id="GeekDoor"
        component={DoorDemo}
        durationInFrames={DOOR_TOTAL_FRAMES}
        fps={FPS}
        width={OUTPUT_W}
        height={OUTPUT_H}
        defaultProps={{ weather: "snowy" as const, format: "portrait" as const }}
      />
      <Composition
        id="GeekDoorAutumn"
        component={DoorDemo}
        durationInFrames={DOOR_TOTAL_FRAMES}
        fps={FPS}
        width={OUTPUT_W}
        height={OUTPUT_H}
        defaultProps={{ weather: "autumn" as const, format: "portrait" as const }}
      />
      <Composition
        id="GeekDoorWindy"
        component={DoorDemo}
        durationInFrames={DOOR_TOTAL_FRAMES}
        fps={FPS}
        width={OUTPUT_W}
        height={OUTPUT_H}
        defaultProps={{ weather: "windy" as const, format: "portrait" as const }}
      />
      <Composition
        id="GeekDoorClear"
        component={DoorDemo}
        durationInFrames={DOOR_TOTAL_FRAMES}
        fps={FPS}
        width={OUTPUT_W}
        height={OUTPUT_H}
        defaultProps={{ weather: "clear-night" as const, format: "portrait" as const }}
      />
      <Composition
        id="SetGallery"
        component={SetGallery}
        durationInFrames={GALLERY_FRAMES}
        fps={FPS}
        width={OUTPUT_W}
        height={OUTPUT_H}
        defaultProps={{ format: "portrait" as const }}
      />

      {/* Landscape 16:9 native worlds (960x540 stage -> 1920x1080) */}
      <Composition
        id="GeekDemoLandscape"
        component={Demo}
        durationInFrames={DEMO_FRAMES}
        fps={FPS}
        width={LANDSCAPE.outputW}
        height={LANDSCAPE.outputH}
        defaultProps={{ format: "landscape" as const }}
      />
      <Composition
        id="GeekFamilyLandscape"
        component={Family}
        durationInFrames={FAMILY_FRAMES}
        fps={FPS}
        width={LANDSCAPE.outputW}
        height={LANDSCAPE.outputH}
        defaultProps={{ format: "landscape" as const }}
      />
      <Composition
        id="GeekDoorLandscape"
        component={DoorDemo}
        durationInFrames={DOOR_TOTAL_FRAMES}
        fps={FPS}
        width={LANDSCAPE.outputW}
        height={LANDSCAPE.outputH}
        defaultProps={{ weather: "snowy" as const, format: "landscape" as const }}
      />
      <Composition
        id="GeekDoorLandscapeAutumn"
        component={DoorDemo}
        durationInFrames={DOOR_TOTAL_FRAMES}
        fps={FPS}
        width={LANDSCAPE.outputW}
        height={LANDSCAPE.outputH}
        defaultProps={{ weather: "autumn" as const, format: "landscape" as const }}
      />
      <Composition
        id="GeekDoorLandscapeWindy"
        component={DoorDemo}
        durationInFrames={DOOR_TOTAL_FRAMES}
        fps={FPS}
        width={LANDSCAPE.outputW}
        height={LANDSCAPE.outputH}
        defaultProps={{ weather: "windy" as const, format: "landscape" as const }}
      />
      <Composition
        id="GeekDoorLandscapeClear"
        component={DoorDemo}
        durationInFrames={DOOR_TOTAL_FRAMES}
        fps={FPS}
        width={LANDSCAPE.outputW}
        height={LANDSCAPE.outputH}
        defaultProps={{ weather: "clear-night" as const, format: "landscape" as const }}
      />
      <Composition
        id="SetGalleryLandscape"
        component={SetGallery}
        durationInFrames={GALLERY_FRAMES}
        fps={FPS}
        width={LANDSCAPE.outputW}
        height={LANDSCAPE.outputH}
        defaultProps={{ format: "landscape" as const }}
      />

      {/* Episodes: one portrait + one landscape composition per resolved manifest. */}
      {EPISODES.map((ep) => (
        <Fragment key={ep.slug}>
          <Composition
            id={`${ep.compositionBase}Portrait`}
            component={Episode}
            durationInFrames={ep.totalFrames}
            fps={ep.fps}
            width={OUTPUT_W}
            height={OUTPUT_H}
            defaultProps={{ slug: ep.slug, format: "portrait" as const }}
          />
          <Composition
            id={`${ep.compositionBase}Landscape`}
            component={Episode}
            durationInFrames={ep.totalFrames}
            fps={ep.fps}
            width={LANDSCAPE.outputW}
            height={LANDSCAPE.outputH}
            defaultProps={{ slug: ep.slug, format: "landscape" as const }}
          />
        </Fragment>
      ))}
    </>
  );
};
