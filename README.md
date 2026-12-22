# geek-explainer

Code-driven **hi-bit pixel-art explainer videos**: a small geeky character who walks, talks (Rhubarb lip sync), points, thinks and jumps around a set chosen to fit the script.

**Locked direction**

| Choice | Decision |
|---|---|
| Look | Hi-bit pixel art, drawn on a 540×960 canvas, upscaled 2× nearest-neighbour |
| Output | 9:16 vertical, 1080×1920, 30 fps, H.264 + AAC |
| Voice | Your own recorded voice (demo uses a local Piper placeholder to test sync) |
| Scripts | I write the script/storyboard per idea as your agent; an LLM API hook comes later |

## Status: Phase 0 + 1 done, family draft added

`out/demo.mp4` (8.7 s) is the character proof-of-concept:

- **Geek character rig** (`src/engine/character.ts`): messy hair, big glasses, orange hoodie, sneakers. Procedural idle breathing, blinks, eye look, brows, head tilt, walk cycle, squash-and-stretch jump with leg tuck, and 9 gestures (`idle`, `explain`, `point`, `shrug`, `think`, `adjust`, `wave`, `shock`, `cheer`).
- **Lip sync**: 9 mouth shapes driven by real Rhubarb cues in `src/data/demo-lipsync.json`.
- **Set**: `void-grid` synthwave room with striped sun, deterministic stars, city skyline, rolling neon floor grid, floating code, scanlines, vignette, grain.
- **pixelfx integration**: `ui/confetti` rendered through the real `patch-gg/pixelfx` engine and upscaled 2× to match the world.
- **Captions + HUD** in Press Start 2P with accent words and safe margins.
- **Audio**: demo VO at 1.2 s in the Remotion timeline.

> The demo voice is `en_US-hfc_male-medium` from Piper, used only so lip-sync, captions and timing could be tested. The production path is your recorded WAV.

### Draft: “geek family” (`out/family-draft.mp4`, 9.9 s)

Draft script: “Hey guys, we have the geek family. We will start entertaining you based on the concepts that we have.”

- **Character registry** (`CHARACTERS` in `src/engine/character.ts`): adults share one parameterized rig (palette, outfit, hair, glasses, build); `kind` on `CharacterState` selects the rig.
  - `geek` — existing orange-hoodie geek (glasses, short spiky hair).
  - `female` — business-professional look: long side-swept hair, **no glasses**, tailored navy blazer with lapels/buttons, blouse, pencil skirt, low heels.
  - `baby` — big head, small onesie body, **no glasses**, modes `crawl` / `sit` / `wave` only (never stands), same Rhubarb mouth shapes scaled down.
- **Home-office set** (`src/engine/houseSet.ts`): replaces `void-grid` with a cool night living room / workspace — moonlit window with skyline, LED ceiling strip, poster, shelf of books + pixel robot, centre desk with a scrolling code monitor (visible in the gap between the parents), drawers, keyboard, mug with steam, plant, rug and drifting dust.
- **Choreography** (`src/engine/familyTimeline.ts`): geek walks in left (0.15–1.35 s), female walks in right (1.15–2.55 s), geek greets `wave → explain → point` (line at 1.55 s), female `explain → point → explain` (line at 3.95 s), baby crawls in right→left (4.9–6.4 s), sits, waves and delivers the punchline (line at 6.55 s), then the whole family holds a final pose and the video stops. Listeners blink, look at the speaker and tilt toward the baby.
- **Mouth safety net**: `mouthFrom()` uses Rhubarb cues and falls back to a deterministic mouth cycle if any cue gap exists, so lip movement always plays while a clip is active.
- **Draft audio**: three Piper clips in `public/family/` (`geek` male, `female` Amy, `baby` Amy pitch-shifted 1.28×) with matching `src/data/family-*-lipsync.json` cues. Swap in your recorded WAVs + re-run Rhubarb for production.

```bash
npm run render:family  # writes out/family-draft.mp4
```

## Run it

Requirements already installed on this machine: Node ≥ 18, npm, ffmpeg, Python 3.13, Rhubarb Lip Sync 1.14.0 at `F:\Coding\tools\rhubarb\Rhubarb-Lip-Sync-1.14.0-Windows\rhubarb.exe`.

```bash
cd F:\Coding\geek-explainer

npm run studio        # interactive preview in Remotion Studio
npm run typecheck     # tsc --noEmit
npm run render:demo   # writes out/demo.mp4 (1080x1920, with audio)
npm run render:family # writes out/family-draft.mp4 (geek family draft)
npm run still -- out/still.png --frame=75
```

Preview the family draft in Studio by picking the `GeekFamily` composition, or render stills with:

```bash
npx remotion still src/index.ts GeekFamily out/still.png --frame=204
```

`pixelfx` is installed from the local clone at `F:\Coding\pixelfx` via `"pixelfx": "file:../pixelfx"`.

## Where things live

```
geek-explainer/
├─ public/
│  ├─ fonts/PressStart2P-Regular.ttf
│  ├─ demo/               # demo audio.wav, dialog.txt, lipsync.json
│  └─ family/             # draft clips: geek.wav, female.wav, baby.wav + Rhubarb json
├─ src/
│  ├─ Demo.tsx            # demo composition: canvas + captions + HUD + audio
│  ├─ Family.tsx          # geek-family composition: 3 voice clips + captions
│  ├─ Root.tsx            # GeekDemo + GeekFamily compositions
│  ├─ styles.css
│  ├─ data/               # demo + family-{geek,female,baby} lipsync cues
│  └─ engine/
│     ├─ constants.ts     # stage/output sizes, fps
│     ├─ types.ts         # MouthShape, Gesture, CharacterState, FamilyState, storyboard types
│     ├─ draw.ts          # clamped math, rounded rects, capsules, IK solver, hash
│     ├─ character.ts     # CHARACTERS registry: geek + female adult rig, baby rig
│     ├─ set.ts           # drawVoidSet, screen overlay, spotlight, floor glow
│     ├─ houseSet.ts      # drawHouseSet: cool home-office desk set
│     ├─ pixelfx.ts       # draws pixelfx effects into the stage
│     ├─ demoTimeline.ts  # time -> demo character state, captions, energy
│     ├─ familyTimeline.ts# 3-character entrance/speech choreography
│     ├─ demo.ts          # demo compositing order
│     └─ family.ts        # family compositing order
└─ out/                   # renders (gitignored)
```

## Next: Phase 2

1. **Storyboard schema + script generator**
   `idea.txt` or `script.md` → `script.md` + `storyboard.json` beats `{vo, onScreenText, set, palette, props, characters, actions, fx, sfx}`.
2. **Your voice path**
   Record `public/<slug>/audio.wav` → Rhubarb mouth cues + `faster-whisper` word timestamps → `timeline.json` (real durations, word-timed captions, action cue points). Then the same `GeekDemo` timeline logic reads that JSON instead of hardcoded demo times.
3. **Set library**: `void-grid` and `house-desk` exist; add `desk`, `whiteboard`, `server-room`, `city-night`, `space`, `terminal`, `brain` as curated code-drawn sets with props.
4. **Storyboard-driven `Explainer` composition** that renders any storyboard.
5. **Packaging**: `out/<slug>/video.mp4`, `captions.srt`, `thumbnail.png`, `script.md`, `storyboard.json`.
6. **QA gates**: hook length, duration, caption overflow, character off-stage, audio loudness, contact sheet per scene.

## Recording your own voice (for Phase 2)

- One WAV per video: **48 kHz mono 16-bit** (44.1 kHz stereo also works).
- Read naturally; leave ~0.5 s of silence at the start and end. Pause briefly between sentences so captions split cleanly.
- Put it under `public/<slug>/audio.wav`. Rhubarb generates the mouth cues; Whisper generates word timestamps for captions and action beats.

## Credits / licenses

- pixelfx by Patch — MIT (`F:\Coding\pixelfx`)
- Rhubarb Lip Sync 1.14.0 by Daniel Wolf — MIT
- Press Start 2P — SIL Open Font License
- Remotion — free for individuals and companies up to 3 employees; see its license before commercial use by a larger company
