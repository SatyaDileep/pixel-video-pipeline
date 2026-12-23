# geek-explainer

Code-driven **hi-bit pixel-art explainer videos**: a small geeky cast that walks, talks (Rhubarb lip sync), points, thinks, turns around and steps through a set chosen to fit the script.

**Locked direction**

| Choice | Decision |
|---|---|
| Look | Hi-bit pixel art drawn at stage size (portrait 540×960 / landscape 960×540), upscaled 2× nearest-neighbour |
| Output | Dual format, 30 fps, H.264 + AAC: **9:16 vertical** 1080×1920 and **16:9 landscape** 1920×1080 |
| Voice | Your own recorded voice (demo uses a local Piper placeholder to test sync) |
| Scripts | I write the script/storyboard per idea as your agent; an LLM API hook comes later |

## Status

| Milestone | Composition(s) | Render | Length |
|---|---|---|---|
| Character + lip-sync demo | `GeekDemo` | `out/demo.mp4` | 8.7 s |
| Geek family draft | `GeekFamily` | `out/family-draft.mp4` | 9.9 s |
| **Dynamic door intro/outro + seasons + set library** | `GeekDoor`, `GeekDoorAutumn`, `GeekDoorWindy`, `GeekDoorClear`, `SetGallery` | `out/door-*.mp4`, `out/set-gallery.mp4` | 12.75 s / 11.0 s |
| **Landscape 16:9 native worlds** | `GeekDemoLandscape`, `GeekFamilyLandscape`, `GeekDoorLandscape`, `GeekDoorLandscapeAutumn`, `GeekDoorLandscapeWindy`, `GeekDoorLandscapeClear`, `SetGalleryLandscape` | `out/landscape/*.mp4` | same lengths |

> All voice lines so far are draft Piper TTS so lip-sync and timing can be tested. The production path is your recorded WAV.

### Original demo (`GeekDemo`, 8.7 s)

- **Geek character rig** (`src/engine/character.ts`): messy hair, big glasses, orange hoodie, sneakers. Procedural idle breathing, blinks, eye look, brows, head tilt, walk cycle, squash-and-stretch jump with leg tuck, and gestures (`idle`, `explain`, `point`, `shrug`, `think`, `adjust`, `wave`, `shock`, `cheer`).
- **Lip sync**: 9 mouth shapes driven by real Rhubarb cues in `src/data/demo-lipsync.json`.
- **Set**: `void-grid` synthwave room with striped sun, deterministic stars, city skyline, rolling neon floor grid, floating code, scanlines, vignette, grain.
- **pixelfx integration**: `ui/confetti` rendered through the real `patch-gg/pixelfx` engine and upscaled 2× to match the world.
- **Captions + HUD** in Press Start 2P with accent words and safe margins.
- **Audio**: demo VO at 1.2 s in the Remotion timeline.

### Geek family draft (`GeekFamily`, 9.9 s)

Draft script: “Hey guys, we have the geek family. We will start entertaining you based on the concepts that we have.”

- **Character registry** (`CHARACTERS` in `src/engine/character.ts`): adults share one parameterized rig (palette, outfit, hair, glasses, build); `kind` on `CharacterState` selects the rig.
  - `geek` — orange-hoodie geek (glasses, short spiky hair).
  - `female` — business-professional look: long hair with a gold hair clip, **no glasses**, cute/cool heart face with glossy amber eyes, tailored teal blazer with gold buttons + pink accents, blouse, pencil skirt, low heels.
  - `baby` — big head, small onesie body, **no glasses**, modes `crawl` / `sit` / `wave` only (never stands), same Rhubarb mouth shapes scaled down.
- **Home-office set** (`src/engine/houseSet.ts`): cool night workspace — moonlit window with skyline, LED ceiling strip, poster, shelf of books + pixel robot, centre desk with a scrolling code monitor, drawers, keyboard, steaming mug, plant, rug and drifting dust.
- **Choreography** (`src/engine/familyTimeline.ts`): geek walks in left, female walks in right, geek greets (`wave → explain → point`), female explains/points, baby crawls in, sits, waves and delivers the punchline while the parents turn/listen.
- **Mouth safety net**: `mouthFrom()` uses Rhubarb cues and falls back to a deterministic mouth cycle if a cue gap exists.

### Dynamic door shots, seasons and set library (new)

**Camera rig** — `src/engine/camera.ts`

- `Camera { x, y, zoom }` looks at a 540×960 offscreen **world** canvas rendered each frame, then `blitWorld` draws it through the camera with nearest-neighbour scaling and a pixel-snapped centre. Zoomed art stays chunky, and a steady shot never shimmers.
- `CameraKey { t, x, y, zoom, ease? }` + `sampleCamera(keys, t)` drive push-ins, pans, pull-backs and punch-ins. `withShake(cam, t, amp, freq)` adds deterministic impact shake (used on the door slam).
- `renderWorld(poolKey, drawFn)` reuses one scratch canvas per concurrent shot.

**Back view + turn-around** — `src/engine/character.ts`

- `CharacterState.turn`: `0` = facing camera, `1` = back to camera; values in between squash horizontally (`cos`) for a spin. Both adults (`geek`, `female`) have back-view torso/hair/head drawing.
- New `"type"` gesture for the geek working at the monitor with his back turned. A pixel swoosh effect (arc + sparkles) plays during the spin.

**Seasonal weather** — `src/engine/weather.ts`

- `WeatherPreset = "clear-night" | "snowy" | "windy" | "autumn"`.
- Discrete pixel-step effects (no blurry fades): `drawSnowfall` (wind drift + settle), `drawWindStreaks`, `drawLeaves`, `drawLeafLitter`, composed by `drawWeather(ctx, preset, t, rect, scale)`.
- The same preset animates both the exterior and the interior windows for continuity (`drawHouseSet(ctx, t, energy, weather)`).

**House exterior set** — `src/sets/houseExterior.ts`

- `drawHouseExterior(ctx, t, { weather, door?, lightsOn?, beforeDoor? })`.
- Full facade: roof + shingles, chimney with drifting smoke, attic + warm windows, porch windows, awning, posts, deck, steps, path, fence, mailbox, big trees, bushes, lamp/sconce, hanging flag, weathervane.
- Seasonal dressing: snow caps/icicles/snowman/footprints (snowy), wind-bent trees + leaves + gust streaks + whipping vane (windy), pumpkins + warm foliage + leaf drifts + setting sun (autumn), fireflies + dense stars (clear-night).
- **Animated door**: outward-swinging leaf anchored on the left whose width shrinks as it opens; `beforeDoor(ctx)` is drawn inside the lit doorway *before* the leaf, so a waving character is naturally covered as the door shuts. Door rect exported as `HOUSE_DOOR`.

**Reusable shot templates** — `src/shots/door.ts`

| Shot | Timing | Beats |
|---|---|---|
| `drawDoorIntro(ctx, t, weather, kind?)` | 6.25 s | Exterior wide → push in while the door opens (1.48–2.14 s) → warm flood (2.29–2.65 s) → interior reveal: geek typing with his back to us, spins around (3.05–3.55 s), waves/explains “Hey there! Come on in!” (3.6–5.07 s), camera drifts in |
| `drawDoorOutro(ctx, t, weather)` | 6.5 s | Presenter waves/explains “Thanks for watching! See you next time!” (0.2–2.49 s) → pull back + warm flood → exterior zoomed on the door with a mini presenter waving inside the open doorway → door shuts (3.0–3.68 s) with camera shake → zoom out to wide seasonal exterior |

- Both accept any `WeatherPreset`; captions, line times, cut times, and durations are exported (`DOOR_INTRO_*`, `DOOR_OUTRO_*`, `getDoor*Caption`).
- `DoorDemo.tsx` plays intro then outro (12.75 s, 383 frames) and is registered four ways: `GeekDoor` (snowy), `GeekDoorAutumn`, `GeekDoorWindy`, `GeekDoorClear`.

**Set library + manifest**

- `src/data/library.json` is the compact, single-source manifest for future sessions: stage/output settings, characters + gestures, weather presets, sets (id, label, description, supported weather, floor line, suggested char position, module), camera moves with keys, shot templates with timings/audio/captions, composition list, and an `api` cheat-sheet of function signatures.
- `src/sets/index.ts` loads `library.json`, attaches draw functions and exposes:
  - `SETS`, `SET_IDS`, `getSet(id)`, `drawSet(ctx, id, t, { energy?, weather?, door?, lightsOn?, beforeDoor? })`, `setSupportsWeather(id, weather)`.
- Registered sets:

| id | Look | Weather-reactive |
|---|---|---|
| `house-office` | Cool night study with desk, code monitor, window, shelf, robot, plant | yes (window) |
| `house-exterior` | Front porch, animated door, seasonal yard | yes (full scene) |
| `whiteboard-room` | Bright studio: animated explainer whiteboard (flow boxes, sticky notes, growing bar chart, live line graph), daylight window, bookshelf, bunting, pendant lamps, rug, big plant | no (daylight) |
| `server-room` | Data-centre aisle: two racks with blinking LEDs, glowing core portal behind the presenter position, cable trays, grid floor, foreground cables | no |
| `cozy-kitchen` | Warm night kitchen: gingham-curtained weather window, steaming kettle + pot on the range, farmhouse sink, open shelves, checkered floor, braided rug | yes (window + light) |

- `SetGallery` (`src/shots/gallery.ts` + `src/SetGallery.tsx`, 11 s) cycles all five sets with a camera move and cast moment each, rendering set labels/descriptions from the manifest.

### Dual format: portrait 9:16 + landscape 16:9 (new)

Every shot and set is available in both orientations. The 16:9 versions are **native 960×540 worlds composed for the wide frame** — not crops, not letterboxed, not stretched portraits.

- **Format API** — `src/engine/format.ts`: `StageFormat = "portrait" | "landscape"`, `FORMATS` / `getFormat(format)` → `{ stageW, stageH, outputW, outputH, aspect, label, scale }`. Portrait = 540×960 → 1080×1920, landscape = 960×540 → 1920×1080.
- **Camera/blit** — `renderWorld(id, draw, w?, h?)`, `blitWorld(ctx, world, cam, bg?, stageW?, stageH?)` and `drawScreenOverlay(ctx, t, W?, H?)` take the stage size; camera keys supply their own `x, y, zoom` per format.
- **Sets** — `drawSet(ctx, id, t, { ..., format })` dispatches to native landscape drawers; `getSetLayout(id, "landscape")` returns the landscape floor line, presenter spot and doorway rect from the manifest. `x, y` in camera keys are world points on the 960×540 stage:
  - `src/engine/houseSetLandscape.ts` — window left, poster + shelf right, centred desk, rug + plant.
  - `src/sets/houseExteriorLandscape.ts` — wide yard, flanking trees, centre house, animated door. Exports `HOUSE_DOOR_LANDSCAPE` and `EXTERIOR_LANDSCAPE_LAYOUT.doorway` (`{ x: 480, y: 451, scale: 0.28 }`).
  - `src/sets/whiteboardRoomLandscape.ts` — daylight window left, wide explainer board centre, bookshelf + plant right.
  - `src/sets/serverRoomLandscape.ts` — two racks flanking the glowing core portal.
  - `src/sets/cozyKitchenLandscape.ts` — range/hood left, shelves centre, weather window + sink right, long braided rug.
- **Door shots** — `drawDoorIntro(ctx, t, weather, kind?, format?)` and `drawDoorOutro(ctx, t, weather, format?)` pick per-format camera paths and presenter blocking (`DOOR_LAYOUTS`): landscape pushes straight into `HOUSE_DOOR_LANDSCAPE` and the mini doorway geek is clipped to that rect.
- **Family / demo** — `getFamilyState(t, format?)` + `drawFamily(ctx, t, format?)`: landscape spreads geek (x≈246), baby (centre) and female (x≈718) across the floor line. `getDemoState(t, format?)` + `drawDemo(ctx, t, format?)` reposition the synthwave host, confetti and spotlight on the wider stage.
- **Gallery** — `getGallerySegments(format)`, `galleryAt(t, format?)`, `drawGallery(ctx, t, format?)`: portrait and landscape each have their own five camera moves + cast blocking.
- **Components** — `Demo.tsx`, `Family.tsx`, `DoorDemo.tsx`, `SetGallery.tsx` each take `format?: "portrait" | "landscape"` (default portrait); canvas = stage size, `AbsoluteFill` = output size, root gets class `landscape` in 16:9 so `styles.css` shrinks/re-anchors the HUD and caption plates. Landscape gallery uses a left-anchored info card so it never covers the cast.
- **Manifest** — `src/data/library.json` now carries `formats`, `landscape` layout + weather for every set, landscape camera keys (`*-landscape`), `formats` on shots, and the full 14-composition list.

## Run it

Requirements already installed on this machine: Node ≥ 18, npm, ffmpeg, Python 3.13, Rhubarb Lip Sync 1.14.0 at `F:\Coding\tools\rhubarb\Rhubarb-Lip-Sync-1.14.0-Windows\rhubarb.exe`.

```bash
cd F:\Coding\geek-explainer

npm run studio         # interactive preview in Remotion Studio
npm run typecheck      # tsc --noEmit
npm run render:demo    # out/demo.mp4
npm run render:family  # out/family-draft.mp4
npm run render:door    # out/door-snowy.mp4   (also :autumn, :windy, :clear)
npm run render:gallery # out/set-gallery.mp4
npm run still -- out/still.png --frame=75

# landscape 16:9 (1920x1080) native worlds -> out/landscape/*.mp4
npm run render:landscape             # GeekDemoLandscape
npm run render:family:landscape      # GeekFamilyLandscape
npm run render:door:landscape        # GeekDoorLandscape (snowy)
npm run render:door:autumn:landscape # GeekDoorLandscapeAutumn
npm run render:door:windy:landscape  # GeekDoorLandscapeWindy
npm run render:door:clear:landscape  # GeekDoorLandscapeClear
npm run render:gallery:landscape     # SetGalleryLandscape
```

Stills for any composition/props:

```bash
npx remotion still src/index.ts GeekDoor out/still.png --frame=132
npx remotion still src/index.ts GeekDoorAutumn out/still.png --frame=12
npx remotion still src/index.ts SetGallery out/still.png --frame=168
npx remotion still src/index.ts GeekDoorLandscape out/still-landscape.png --frame=132
npx remotion still src/index.ts SetGalleryLandscape out/still-landscape.png --frame=168
```

`pixelfx` is installed from the local clone at `F:\Coding\pixelfx` via `"pixelfx": "file:../pixelfx"`.

## Where things live

```
geek-explainer/
├─ public/
│  ├─ fonts/PressStart2P-Regular.ttf
│  ├─ demo/               # demo audio.wav, dialog.txt, lipsync.json
│  ├─ family/             # family draft clips: geek / female / baby wav + Rhubarb json
│  └─ door/               # intro.wav, outro.wav + dialog + Rhubarb json
├─ src/
│  ├─ Demo.tsx            # demo composition
│  ├─ Family.tsx          # geek-family composition
│  ├─ DoorDemo.tsx        # door intro+outro composition (weather prop)
│  ├─ SetGallery.tsx      # background library gallery
│  ├─ Root.tsx            # all registered compositions
│  ├─ styles.css
│  ├─ data/
│  │  ├─ library.json     # ★ compact asset/shot/camera manifest
│  │  └─ *-lipsync.json   # Rhubarb mouth cues
│  ├─ engine/
│  │  ├─ constants.ts     # portrait stage/output sizes, fps
│  │  ├─ format.ts        # StageFormat, FORMATS, getFormat (portrait 9:16 / landscape 16:9)
│  │  ├─ types.ts         # MouthShape, Gesture, CharacterState (turn, kind…), captions
│  │  ├─ draw.ts          # math/easing, rounded shapes, capsules, IK, hash
│  │  ├─ character.ts     # cast rigs: geek, female (front/back/turn), baby
│  │  ├─ camera.ts        # CameraKey, sampleCamera, withShake, renderWorld/blitWorld (stage-sized)
│  │  ├─ weather.ts       # snow / wind / leaves / weather presets
│  │  ├─ houseSet.ts      # home office set (weather-aware window), portrait
│  │  ├─ houseSetLandscape.ts # home office recomposed for 960x540
│  │  ├─ set.ts           # synthwave void set (format-aware), screen overlay
│  │  ├─ pixelfx.ts       # pixelfx effects bridge (stage-sized confetti)
│  │  ├─ demoTimeline.ts / demo.ts
│  │  └─ familyTimeline.ts / family.ts
│  ├─ shots/
│  │  ├─ door.ts          # drawDoorIntro / drawDoorOutro (+ timings, captions, per-format layouts)
│  │  └─ gallery.ts       # gallery timeline + drawGallery (portrait + landscape segments)
│  └─ sets/
│     ├─ index.ts         # registry: SETS, getSet, getSetLayout, drawSet (format dispatch)
│     ├─ houseExterior.ts # porch + seasonal exterior + animated door, portrait
│     ├─ houseExteriorLandscape.ts # wide-yard exterior + HOUSE_DOOR_LANDSCAPE
│     ├─ whiteboardRoom.ts / whiteboardRoomLandscape.ts
│     ├─ serverRoom.ts / serverRoomLandscape.ts
│     └─ cozyKitchen.ts / cozyKitchenLandscape.ts
└─ out/                   # renders (gitignored)
```

## Using the library (for future sessions)

1. Read `src/data/library.json` first — ids, timings, captions and signatures are all there.
2. Compose a scene with `drawSet(ctx, id, t, { ..., format })` + `drawCharacter(ctx, state)` (+ `sampleCamera` / `blitWorld` for camera moves), or reuse `drawDoorIntro` / `drawDoorOutro` directly.
3. Copy the `DoorDemo.tsx` / `SetGallery.tsx` pattern for a new composition: `delayRender` + `FontFace` for Press Start 2P, a stage-sized `<canvas className="stage">` drawn per frame inside an output-sized `AbsoluteFill` (use `getFormat(format)` for both sizes and add the `landscape` root class for 16:9 HUD/caption overrides), `Sequence` for audio.
4. Register new sets by adding a manifest entry (portrait + `landscape` layout) and a drawer in `src/sets/index.ts` (`DRAWERS` and `LANDSCAPE_DRAWERS`).

## Next

1. **Storyboard schema + script generator** — `idea.txt` or `script.md` → beats `{vo, onScreenText, set, weather, palette, props, characters, actions, camera, fx}`.
2. **Your voice path** — record `public/<slug>/audio.wav` → Rhubarb mouth cues + word timestamps → timeline JSON.
3. **More shots** — reusable `walk-in`, `point-at-board`, `desk-talking`, `weather-transition` templates built on the camera rig and set registry.
4. **Storyboard-driven `Explainer` composition** that renders any storyboard from the manifest.
5. **Packaging** — `out/<slug>/video.mp4`, `captions.srt`, `thumbnail.png`, `script.md`, `storyboard.json`.
6. **QA gates** — hook length, duration, caption overflow, off-stage characters, loudness, contact sheets per scene.

## Recording your own voice (for the production pass)

- One WAV per video: **48 kHz mono 16-bit** (44.1 kHz stereo also works).
- Read naturally; leave ~0.5 s of silence at the start and end. Pause briefly between sentences so captions split cleanly.
- Put it under `public/<slug>/audio.wav`. Rhubarb generates the mouth cues; Whisper generates word timestamps for captions and action beats.

## Credits / licenses

- pixelfx by Patch — MIT (`F:\Coding\pixelfx`)
- Rhubarb Lip Sync 1.14.0 by Daniel Wolf — MIT
- Press Start 2P — SIL Open Font License
- Remotion — free for individuals and companies up to 3 employees; see its license before commercial use by a larger company
- Technique references for the camera/weather phase: `danieljan-design/noxe-pixel-engine` (pixel diorama weather/lighting) and `rhinoc/xprite-phase` (discrete phase-field weathering) — techniques reimplemented locally, no dependencies added
