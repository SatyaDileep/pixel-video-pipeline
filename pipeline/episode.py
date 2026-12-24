#!/usr/bin/env python3
"""Episode builder for geek-explainer.

Takes an authoring manifest from ``episodes/<slug>.json`` and produces:

  public/episodes/<slug>/draft/<scene>.wav       draft (Piper) or extracted VO
  public/episodes/<slug>/draft/<scene>.json      Rhubarb lip-sync cues (embedded too)
  src/data/episodes/<slug>.json                  RESOLVED timing manifest consumed by Remotion
  out/episodes/<slug>/<slug>.srt                 captions (silent-viewing subtitle file)
  out/episodes/<slug>/script.md                  readable VO script + shot list

Voice resolution order per scene (first hit wins):
  1. explicit ``scene.voice`` path (relative to public/) if the file exists
  2. recorded WAV at ``public/episodes/<slug>/<sceneId>.wav``
  3. talkingHead only: audio extracted from the footage file, if footage exists
  4. draft Piper TTS, one clip per caption line, concatenated with a short gap

Draft TTS clips are cached by (voice, length-scale, text) under draft/_tts/.
Once you drop real recordings in place this script silently switches the
timing to them -- no manifest edits required.
"""
from __future__ import annotations

import argparse
import copy
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EPISODES_DIR = ROOT / "episodes"
PUBLIC_DIR = ROOT / "public"
RESOLVED_DIR = ROOT / "src" / "data" / "episodes"
OUT_DIR = ROOT / "out" / "episodes"

FPS = 30

DEFAULT_PIPER_VOICE = r"C:\Users\Dillugadu\Downloads\en_US-hfc_male-medium.onnx"
DEFAULT_RHUBARB = r"F:\Coding\tools\rhubarb\Rhubarb-Lip-Sync-1.14.0-Windows\rhubarb.exe"


def find_exe(name: str, env: str | None = None, fallback: str | None = None) -> str:
    if env and os.environ.get(env):
        return os.environ[env]
    found = shutil.which(name)
    if found:
        return found
    if fallback and Path(fallback).exists():
        return fallback
    raise SystemExit(f"[episode] Could not find '{name}'. Install it or set ${env or name.upper()}.")


PIPER_EXE = find_exe("piper")
FFMPEG = find_exe("ffmpeg")
FFPROBE = find_exe("ffprobe")
RHUBARB_EXE = find_exe("rhubarb", "RHUBARB", DEFAULT_RHUBARB)
PIPER_VOICE = os.environ.get("PIPER_VOICE", DEFAULT_PIPER_VOICE)
# Telugu draft voice (male). Its .onnx.json config must sit next to the model;
# voices live in the piper-voices repo under te/te_IN/<name>/medium/.
DEFAULT_PIPER_TE_VOICE = r"C:\Users\Dillugadu\Downloads\te_IN-venkatesh-medium.onnx"
PIPER_TE_VOICE = os.environ.get("PIPER_TE_VOICE", DEFAULT_PIPER_TE_VOICE)


def run(cmd: list[str], **kwargs) -> subprocess.CompletedProcess:
    proc = subprocess.run(cmd, capture_output=True, **kwargs)
    if proc.returncode != 0:
        err = proc.stderr
        if isinstance(err, bytes):
            err = err.decode("utf-8", "replace")
        raise RuntimeError(f"Command failed ({proc.returncode}): {' '.join(map(str, cmd))}\n{err[-1200:]}")
    return proc


def probe_duration(path: Path) -> float:
    proc = run(
        [
            FFPROBE,
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=nw=1:nk=1",
            str(path),
        ]
    )
    return float(proc.stdout.decode("utf-8", "replace").strip())


def read_wav_params(path: Path) -> tuple[int, int, int, int]:
    with wave.open(str(path), "rb") as w:
        return w.getnchannels(), w.getsampwidth(), w.getframerate(), w.getnframes()


def trim_wav_silence(path: Path, threshold: float = 0.008, lead_pad: float = 0.03, tail_pad: float = 0.07) -> None:
    """Trim leading/trailing silence from a 16-bit PCM WAV in place (pure Python)."""
    import array

    with wave.open(str(path), "rb") as w:
        params = w.getparams()
        frames = w.readframes(w.getnframes())
    if params.sampwidth != 2 or params.nchannels < 1:
        return
    samples = array.array("h")
    samples.frombytes(frames)
    if sys.byteorder == "big":
        samples.byteswap()
    ch = params.nchannels
    n = len(samples) // ch
    thr = int(threshold * 32767)
    first: int | None = None
    last: int | None = None
    for i in range(n):
        base = i * ch
        amp = 0
        for c in range(ch):
            v = samples[base + c]
            a = v if v >= 0 else -v
            if a > amp:
                amp = a
        if amp > thr:
            if first is None:
                first = i
            last = i
    if first is None or last is None:
        return
    sr = params.framerate
    a = max(0, first - int(lead_pad * sr))
    b = min(n, last + int(tail_pad * sr))
    out = samples[a * ch : b * ch]
    if sys.byteorder == "big":
        out.byteswap()
    tmp = path.with_suffix(".trim.wav")
    with wave.open(str(tmp), "wb") as w:
        w.setnchannels(ch)
        w.setsampwidth(params.sampwidth)
        w.setframerate(sr)
        w.writeframes(out.tobytes())
    tmp.replace(path)


def concat_wavs(parts: list[tuple[Path, float]], out_path: Path, gap: float) -> None:
    """Concatenate 16-bit PCM wavs with silent gaps, preserving the first file's format."""
    if not parts:
        raise RuntimeError("concat_wavs: no parts")
    ch, sw, sr, _ = read_wav_params(parts[0][0])
    silence = b"\x00" * int(round(gap * sr)) * ch * sw
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out_path), "wb") as out:
        out.setnchannels(ch)
        out.setsampwidth(sw)
        out.setframerate(sr)
        for i, (path, _dur) in enumerate(parts):
            c2, s2, r2, _ = read_wav_params(path)
            if (c2, s2, r2) != (ch, sw, sr):
                raise RuntimeError(f"WAV format mismatch in {path}: {(c2, s2, r2)} vs {(ch, sw, sr)}")
            with wave.open(str(path), "rb") as src:
                out.writeframes(src.readframes(src.getnframes()))
            if i < len(parts) - 1 and gap > 0:
                out.writeframes(silence)


def tts_line(text: str, out_path: Path, length_scale: float, voice: str = PIPER_VOICE) -> None:
    """Synthesize one caption line with Piper (writes 22050 Hz mono 16-bit WAV)."""
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile("w", suffix=".txt", encoding="utf-8", delete=False) as tmp:
        tmp.write(text)
        txt_path = Path(tmp.name)
    try:
        run(
            [
                PIPER_EXE,
                "-m",
                voice,
                "-i",
                str(txt_path),
                "-f",
                str(out_path),
                "--length-scale",
                str(length_scale),
            ]
        )
    finally:
        try:
            txt_path.unlink()
        except OSError:
            pass


def normalize_captions(scene: dict) -> list[dict]:
    raw = scene.get("captions")
    if raw is None and scene.get("narration"):
        raw = [s.strip() for s in re.split(r"(?<=[.!?])\s+", scene["narration"]) if s.strip()]
    out: list[dict] = []
    for item in raw or []:
        if isinstance(item, str):
            out.append({"text": item, "accent": "", "te": ""})
        else:
            # "te" = optional Telugu-script rendering of the line, spoken by
            # the Telugu draft voice (on-screen captions stay romanized).
            out.append({"text": item["text"], "accent": item.get("accent", ""), "te": item.get("te", "")})
    return out


def proportional_timing(captions: list[dict], duration: float) -> list[dict]:
    """Split a single recorded WAV across caption lines by character weight."""
    weights = [max(1, len(re.sub(r"\s+", "", c["text"]))) for c in captions]
    total = float(sum(weights))
    timed: list[dict] = []
    acc = 0.0
    for cap, w in zip(captions, weights):
        start = duration * acc / total
        acc += w
        end = duration * acc / total
        timed.append({**cap, "start": round(start, 3), "end": round(end, 3)})
    return timed


def build_draft_scene(
    slug: str,
    scene_id: str,
    captions: list[dict],
    gap: float,
    length_scale: float,
    force: bool,
    tts_engine: str = "en",
) -> tuple[Path, list[dict], float]:
    """Per-line Piper TTS with exact caption timings; returns (scene wav, timed captions, duration)."""
    pub_ep = PUBLIC_DIR / "episodes" / slug
    draft_dir = pub_ep / "draft"
    cache_dir = draft_dir / "_tts"
    cache_dir.mkdir(parents=True, exist_ok=True)
    lines: list[tuple[Path, float]] = []
    timed: list[dict] = []
    cursor = 0.0
    voice = PIPER_TE_VOICE if tts_engine == "te" else PIPER_VOICE
    if tts_engine == "te" and any(not c.get("te") for c in captions):
        print(f"[episode] WARN {scene_id}: Telugu TTS without a 'te' script line; "
              "falling back to the romanized caption text (pronunciation will suffer). "
              "Add \"te\": \"<telugu script>\" per caption.")
    for i, cap in enumerate(captions):
        spoken = cap.get("te") or cap["text"] if tts_engine == "te" else cap["text"]
        key = f"{voice}|{length_scale:.2f}|trim2|{spoken}"
        digest = hashlib.sha1(key.encode("utf-8")).hexdigest()[:10]
        wav = cache_dir / f"{scene_id}-{i:02d}-{digest}.wav"
        if force or not wav.exists():
            tts_line(spoken, wav, length_scale, voice)
            trim_wav_silence(wav)
        dur = round(probe_duration(wav), 3)
        lines.append((wav, dur))
        timed.append({**cap, "start": round(cursor, 3), "end": round(cursor + dur, 3)})
        cursor += dur + (gap if i < len(captions) - 1 else 0.0)
    out_wav = draft_dir / f"{scene_id}.wav"
    concat_wavs(lines, out_wav, gap)
    return out_wav, timed, round(probe_duration(out_wav), 3)


def rhubarb_cues(wav_path: Path, json_path: Path) -> dict:
    json_path.parent.mkdir(parents=True, exist_ok=True)
    run([RHUBARB_EXE, "-o", str(json_path), "--exportFormat", "json", str(wav_path)])
    data = json.loads(json_path.read_text(encoding="utf-8"))
    return {
        "metadata": {"duration": round(max((c["end"] for c in data.get("mouthCues", [])), default=0.0), 3)},
        "mouthCues": [
            {"start": round(c["start"], 3), "end": round(c["end"], 3), "value": c["value"]}
            for c in data.get("mouthCues", [])
        ],
    }


def extract_audio(src: Path, dst: Path) -> bool:
    """Extract the first audio stream of a video to mono 48 kHz 16-bit WAV."""
    dst.parent.mkdir(parents=True, exist_ok=True)
    proc = subprocess.run(
        [
            FFMPEG,
            "-y",
            "-v",
            "error",
            "-i",
            str(src),
            "-vn",
            "-ac",
            "1",
            "-ar",
            "48000",
            "-c:a",
            "pcm_s16le",
            str(dst),
        ],
        capture_output=True,
    )
    return proc.returncode == 0 and dst.exists() and dst.stat().st_size > 44


def media_info(rel_path: str) -> dict:
    path = PUBLIC_DIR / rel_path
    if path.exists() and path.is_file():
        dur = round(probe_duration(path), 3)
        return {"exists": True, "duration": dur}
    return {"exists": False, "duration": None}


def srt_time(seconds: float) -> str:
    ms = int(round(seconds * 1000))
    h, ms = divmod(ms, 3600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


CHARACTER_KINDS = {"geek", "female", "baby", "godavari"}


def validate_character(value: object, scene_id: str) -> str:
    """Resolve a scene's optional `character` field (default: geek)."""
    kind = value if isinstance(value, str) and value else "geek"
    if kind not in CHARACTER_KINDS:
        raise SystemExit(
            f"[episode] Scene '{scene_id}': unknown character '{kind}'. "
            f"Expected one of {sorted(CHARACTER_KINDS)}."
        )
    return kind


def build_episode(
    slug: str, force_tts: bool = False, length_scale: float = 1.0, tts_override: str | None = None
) -> dict:
    manifest_path = EPISODES_DIR / f"{slug}.json"
    if not manifest_path.exists():
        raise SystemExit(f"[episode] Missing authoring manifest: {manifest_path}")
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    # Draft TTS engine: CLI --tts wins, else the manifest's "tts" ("en"|"te").
    tts_engine = tts_override if tts_override and tts_override != "auto" else manifest.get("tts", "en")
    if tts_engine not in ("en", "te"):
        raise SystemExit(f"[episode] Unknown tts engine '{tts_engine}'. Expected 'en' or 'te'.")
    pub_ep = PUBLIC_DIR / "episodes" / slug
    draft_dir = pub_ep / "draft"
    draft_dir.mkdir(parents=True, exist_ok=True)

    resolved_scenes: list[dict] = []
    srt_rows: list[tuple[float, float, str]] = []
    script_lines: list[str] = [
        f"# {manifest['series']} // {manifest['episode']} — {manifest['title']}",
        "",
        f"_{manifest.get('shortTitle', '')}_",
        "",
    ]
    cursor_frame = 0

    for idx, scene in enumerate(manifest["scenes"]):
        sid = scene["id"]
        stype = scene["type"]
        out_scene = copy.deepcopy(scene)
        out_scene.pop("captions", None)
        out_scene.pop("voice", None)
        out_scene.pop("voiceLines", None)
        out_scene["index"] = idx
        out_scene["fromFrame"] = cursor_frame

        if stype == "title":
            dur = float(scene.get("duration", 2.8))
            frames = max(1, round(dur * FPS))
            out_scene["durationInFrames"] = frames
            out_scene["duration"] = round(frames / FPS, 3)
            out_scene["voice"] = None
            out_scene["voiceDelay"] = 0.0
            out_scene["character"] = validate_character(scene.get("character"), sid)
            out_scene["captions"] = []
            out_scene["lipsync"] = None
            resolved_scenes.append(out_scene)
            script_lines += [f"## {idx + 1}. title `{sid}` — {frames / FPS:.2f}s", "", "_Title card (no VO)._", ""]
            cursor_frame += frames
            continue

        raw_caps = normalize_captions(scene)
        voice_delay = float(scene.get("voiceDelay", 0.3))
        tail = float(scene.get("tail", 0.4))
        gap = float(scene.get("lineGap", 0.18))

        voice_src: str | None = None
        voice_mode = "draft"
        voice_wav: Path | None = None
        timed_caps: list[dict] = []
        voice_dur = 0.0
        effective_delay = voice_delay

        # --- 1. explicit recorded path -------------------------------------
        explicit = scene.get("voice")
        if explicit and (PUBLIC_DIR / explicit).exists():
            voice_wav = PUBLIC_DIR / explicit
            voice_src = explicit
            voice_mode = "recorded"
        elif explicit:
            print(f"[episode] WARN {sid}: voice '{explicit}' not found, falling back")

        # --- 2. convention recorded WAV ------------------------------------
        if voice_wav is None:
            conv = pub_ep / f"{sid}.wav"
            if conv.exists():
                voice_wav = conv
                voice_src = conv.relative_to(PUBLIC_DIR).as_posix()
                voice_mode = "recorded"

        # --- 3. talkingHead footage audio ----------------------------------
        if voice_wav is None and stype == "talkingHead" and scene.get("useFootageAudio", True):
            footage = scene.get("footage") or {}
            src = footage.get("src")
            if src and (PUBLIC_DIR / src).exists():
                extracted = draft_dir / f"{sid}-footage.wav"
                if extract_audio(PUBLIC_DIR / src, extracted):
                    voice_wav = extracted
                    voice_src = extracted.relative_to(PUBLIC_DIR).as_posix()
                    voice_mode = "footage"
                    effective_delay = float(scene.get("footageVoiceDelay", 0.0))

        # --- 4. draft TTS --------------------------------------------------
        if voice_wav is None:
            if not raw_caps:
                raise RuntimeError(f"Scene '{sid}' has neither voice nor captions")
            voice_wav, timed_caps, voice_dur = build_draft_scene(
                slug, sid, raw_caps, gap, length_scale, force_tts, tts_engine
            )
            voice_src = voice_wav.relative_to(PUBLIC_DIR).as_posix()
            voice_mode = "draft"
        else:
            voice_dur = round(probe_duration(voice_wav), 3)
            if not raw_caps:
                raise RuntimeError(f"Scene '{sid}' has voice but no captions")
            timed_caps = proportional_timing(raw_caps, voice_dur)

        # Captions shifted into scene-local time.
        captions = [
            {
                "start": round(c["start"] + effective_delay, 3),
                "end": round(c["end"] + effective_delay, 3),
                "text": c["text"],
                "accent": c.get("accent", ""),
            }
            for c in timed_caps
        ]

        # Lip sync for scenes that show the cast.
        lipsync = None
        if stype in ("monologue", "endcard"):
            try:
                lipsync = rhubarb_cues(voice_wav, draft_dir / f"{sid}.json")
            except Exception as exc:  # noqa: BLE001 - lipsync is best-effort
                print(f"[episode] WARN {sid}: Rhubarb failed ({exc}); character will use fallback mouth")

        # Scene timing.
        scene_dur = effective_delay + voice_dur + tail
        frames = max(1, round(scene_dur * FPS))
        out_scene["durationInFrames"] = frames
        out_scene["duration"] = round(frames / FPS, 3)
        out_scene["voiceDelay"] = effective_delay
        out_scene["voice"] = {
            "src": voice_src,
            "duration": voice_dur,
            "gain": float(scene.get("voiceGain", 1)),
            "mode": voice_mode,
        }
        out_scene["captions"] = captions
        out_scene["lipsync"] = lipsync

        def reveal_seconds(value, default: float = 0.0) -> float:
            if isinstance(value, str):
                if value == "start":
                    return 0.0
                if value == "end":
                    return round(max(0.0, voice_dur - 0.15), 3)
            if isinstance(value, (int, float)) and not isinstance(value, bool):
                if 0 <= int(value) < len(captions):
                    return captions[int(value)]["start"]
                if value <= len(captions):
                    return round(value, 3)
            return round(default, 3)

        # Scene-type specific resolution.
        if stype == "diagram":
            cards = []
            for card in out_scene.get("cards", []):
                card = copy.deepcopy(card)
                card["reveal"] = reveal_seconds(card.pop("revealAt", None), 0.1)
                cards.append(card)
            out_scene["cards"] = cards
            verdict = out_scene.get("verdict")
            if isinstance(verdict, dict):
                verdict = copy.deepcopy(verdict)
                verdict["reveal"] = reveal_seconds(verdict.pop("revealAt", None), 0.1)
                out_scene["verdict"] = verdict
        elif stype == "clip":
            clip = copy.deepcopy(out_scene.get("clip") or {})
            info = media_info(clip.get("src", ""))
            clip.update(info)
            out_scene["clip"] = clip
            notes = []
            for note in out_scene.get("notes", []):
                note = copy.deepcopy(note)
                note["reveal"] = reveal_seconds(note.pop("revealAt", None), 1.0)
                notes.append(note)
            out_scene["notes"] = notes
        elif stype == "talkingHead":
            footage = copy.deepcopy(out_scene.get("footage") or {})
            info = media_info(footage.get("src", ""))
            footage.update(info)
            out_scene["footage"] = footage
        elif stype == "monologue":
            out_scene["set"] = scene.get("set", "whiteboard-room")
            out_scene["gesture"] = scene.get("gesture", "explain")
            out_scene["character"] = validate_character(scene.get("character"), sid)
        elif stype == "endcard":
            out_scene["set"] = scene.get("set", "whiteboard-room")
            out_scene["gesture"] = scene.get("gesture", "wave")
            out_scene["character"] = validate_character(scene.get("character"), sid)

        # SRT rows use global time.
        scene_start_s = cursor_frame / FPS
        for cap in captions:
            srt_rows.append((scene_start_s + cap["start"], scene_start_s + cap["end"], cap["text"]))

        # Script markdown.
        script_lines += [f"## {idx + 1}. {stype} `{sid}` — {frames / FPS:.2f}s ({voice_mode} VO)", ""]
        badges = []
        if stype == "talkingHead":
            badges.append("footage " + ("FOUND" if out_scene["footage"]["exists"] else "PENDING " + str(out_scene["footage"].get("src"))))
        if stype == "clip":
            badges.append("clip " + ("FOUND" if out_scene["clip"]["exists"] else "PENDING " + str(out_scene["clip"].get("src"))))
        if badges:
            script_lines += ["> " + " · ".join(badges), ""]
        for cap in captions:
            script_lines.append(f"- `{cap['start']:05.2f}–{cap['end']:05.2f}` {cap['text']}")
        script_lines.append("")

        resolved_scenes.append(out_scene)
        cursor_frame += frames

    total_frames = cursor_frame
    music = manifest.get("music")
    if music and (PUBLIC_DIR / music).exists():
        music = {"src": music, "exists": True, "gain": 0.16}
    else:
        music = None

    index = str(manifest.get("index", "00"))
    resolved = {
        "version": 1,
        "builder": "pipeline/episode.py",
        "slug": slug,
        "index": index,
        "compositionBase": f"Episode{index}",
        "series": manifest["series"],
        "episode": manifest["episode"],
        "title": manifest["title"],
        "shortTitle": manifest.get("shortTitle", manifest["title"]),
        "channel": manifest.get("channel", ""),
        "handle": manifest.get("handle", ""),
        "fps": FPS,
        "tts": tts_engine,
        "totalFrames": total_frames,
        "duration": round(total_frames / FPS, 3),
        "music": music,
        "scenes": resolved_scenes,
    }

    RESOLVED_DIR.mkdir(parents=True, exist_ok=True)
    out_json = RESOLVED_DIR / f"{slug}.json"
    out_json.write_text(json.dumps(resolved, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    out_ep = OUT_DIR / slug
    out_ep.mkdir(parents=True, exist_ok=True)
    srt = []
    for i, (start, end, text) in enumerate(srt_rows, start=1):
        srt.append(f"{i}\n{srt_time(start)} --> {srt_time(end)}\n{text}\n")
    (out_ep / f"{slug}.srt").write_text("\n".join(srt), encoding="utf-8")
    (out_ep / "script.md").write_text("\n".join(script_lines) + "\n", encoding="utf-8")

    # Console summary.
    print(f"\n[episode] {manifest['episode']} — {manifest['title']}")
    print(f"[episode] resolved -> {out_json.relative_to(ROOT).as_posix()}")
    print(f"[episode] duration  {resolved['duration']:.2f}s / {total_frames} frames @ {FPS} fps\n")
    print(f"  {'#':<2} {'scene':<8} {'type':<11} {'start':>7} {'dur':>6}  {'voice':<9} assets")
    for sc in resolved_scenes:
        assets = []
        if sc["type"] == "talkingHead":
            assets.append("footage=" + ("ok" if sc["footage"]["exists"] else "PENDING"))
        if sc["type"] == "clip":
            assets.append("clip=" + ("ok" if sc["clip"]["exists"] else "PENDING"))
        mode = sc["voice"]["mode"] if sc.get("voice") else "-"
        print(
            f"  {sc['index'] + 1:<2} {sc['id']:<8} {sc['type']:<11} "
            f"{sc['fromFrame'] / FPS:>6.2f}s {sc['duration']:>5.2f}s  {mode:<9} {' '.join(assets)}"
        )
    print(f"\n[episode] srt    -> {(out_ep / f'{slug}.srt').relative_to(ROOT).as_posix()}")
    print(f"[episode] script -> {(out_ep / 'script.md').relative_to(ROOT).as_posix()}\n")
    return resolved


def main() -> None:
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass
    parser = argparse.ArgumentParser(description="Build a geek-explainer episode from episodes/<slug>.json")
    parser.add_argument("slug", nargs="?", help="Episode slug (file under episodes/ without .json). Omit with --list.")
    parser.add_argument("--list", action="store_true", help="List episode manifests")
    parser.add_argument("--all", action="store_true", help="Build every manifest in episodes/")
    parser.add_argument("--force-tts", action="store_true", help="Ignore the draft TTS cache")
    parser.add_argument("--length-scale", type=float, default=1.0, help="Piper speed (1.0 = normal, >1 slower)")
    parser.add_argument(
        "--tts",
        choices=["auto", "en", "te"],
        default="auto",
        help="Draft TTS engine: auto = manifest 'tts' field (default en); te = Piper Telugu voice reading captions' 'te' script lines",
    )
    args = parser.parse_args()

    if args.list:
        for p in sorted(EPISODES_DIR.glob("*.json")):
            print(p.stem)
        return
    if args.all:
        slugs = [p.stem for p in sorted(EPISODES_DIR.glob("*.json"))]
        if not slugs:
            raise SystemExit("[episode] No manifests in episodes/")
        for slug in slugs:
            build_episode(slug, args.force_tts, args.length_scale, args.tts)
        return
    if not args.slug:
        parser.error("slug required (or pass --list / --all)")
    build_episode(args.slug, args.force_tts, args.length_scale, args.tts)


if __name__ == "__main__":
    main()
