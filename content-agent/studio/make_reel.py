#!/usr/bin/env python3
"""Turn a reel folder (reel.json) into reel.mp4 and cover.jpg.

  .venv/bin/python make_reel.py ../reels/<folder>                 full render
  .venv/bin/python make_reel.py ../reels/<folder> --stills        one still per beat, to check before rendering

To use your own voice, record one file per beat as voice/01.wav, voice/02.wav ... inside the reel folder.
Beats without a recording use the stock AI voice.
"""
import difflib, hashlib, json, pathlib, re, shutil, subprocess, sys
import numpy as np, soundfile as sf

HERE = pathlib.Path(__file__).resolve().parent
SR, GAP = 24000, 0.14


def load(path, sr):
    a, r = sf.read(path, dtype="float32", always_2d=True)
    a = a.mean(1)
    return a if r == sr else np.interp(np.arange(0, len(a) / r, 1 / sr), np.arange(len(a)) / r, a).astype("float32")


def trim(a):
    loud = np.where(np.abs(a) > 0.004)[0]
    return a[max(0, loud[0] - 1700): loud[-1] + 1800] if len(loud) else a


def norm(w):
    return re.sub(r"[^a-z0-9]", "", w.lower())


def word_times(asr, audio, words):
    """Start time of each script word: heard words anchor it, the rest are interpolated."""
    a16 = np.interp(np.arange(0, len(audio) / SR, 1 / 16000), np.arange(len(audio)) / SR, audio).astype("float32")
    heard = [w for s in asr.transcribe(a16, language="en", word_timestamps=True)[0] for w in s.words]
    known = {0: 0.0, len(words): len(audio) / SR}
    for i, j, n in difflib.SequenceMatcher(None, [norm(w) for w in words], [norm(w.word) for w in heard], False).get_matching_blocks():
        for k in range(n):
            if i + k:
                known[i + k] = float(heard[j + k].start)
    size = np.cumsum([0] + [len(w) + 2 for w in words])
    keys = sorted(known)
    return [float(np.interp(size[i], [size[k] for k in keys], np.maximum.accumulate([known[k] for k in keys]))) for i in range(len(words))]


def group(words, times, limit=19):
    out, cur = [], []
    for w, t in zip(words, times):
        if cur and (len(" ".join(x["w"] for x in cur)) + len(w) + 1 > limit or cur[-1]["w"][-1] in ".?!"):
            out.append(cur); cur = []
        cur.append({"w": w, "t": round(t, 3)})
    return out + [cur]


def voice_and_timing(d, reel, work, key):
    from faster_whisper import WhisperModel
    asr = WhisperModel("base.en", device="cpu", compute_type="int8")
    tts = None
    pos, parts, beats, caps, keyword = 0.25, [], [], [], None
    for n, b in enumerate(reel["beats"], 1):
        own = d / "voice" / f"{n:02d}.wav"
        if own.exists():
            a = load(own, SR)
        else:
            if tts is None:
                from kokoro_onnx import Kokoro
                tts = Kokoro(str(HERE / "models/kokoro-v1.0.int8.onnx"), str(HERE / "models/voices-v1.0.bin"))
            v = reel.get("voice", {})
            a, _ = tts.create(b.get("speak", b["say"]), voice=v.get("name", "af_heart"), speed=v.get("speed", 1.15), lang="en-us")
        a = trim(a)
        words = b["say"].split()
        ts = [pos + t for t in word_times(asr, a, words)]
        end = pos + len(a) / SR
        for g in group(words, ts):
            caps.append({"t0": g[0]["t"], "words": g})
        if b.get("view") == "cta":
            keyword = next((t for w, t in reversed(list(zip(words, ts))) if norm(w) == norm(reel["cta"]["word"])), None)
        parts.append((pos, a)); beats.append([round(pos, 3), round(end + GAP, 3)])
        pos = end + GAP
    for c, nx in zip(caps, caps[1:] + [None]):
        c["t1"] = nx["t0"] if nx else pos
    dur = pos + 1.6
    beats[-1][1] = dur

    # voice + a soft pad + a small tick whenever a beat starts
    mix = np.zeros(int(dur * SR) + SR, "float32")
    for p, a in parts:
        i = int(p * SR); mix[i:i + len(a)] += a / max(0.01, np.abs(a).max()) * 0.8
    t = np.arange(len(mix)) / SR
    for f in (110, 164.81, 220, 277.18):
        mix += (0.0065 * np.sin(2 * np.pi * f * t) * (0.65 + 0.35 * np.sin(2 * np.pi * t / 8 + f))).astype("float32")
    k = np.arange(int(0.09 * SR)) / SR
    for p, _ in beats:
        i = int(p * SR); mix[i:i + len(k)] += (0.055 * np.sin(2 * np.pi * 1250 * k) * np.exp(-k * 60)).astype("float32")
    sf.write(work / "audio.wav", np.clip(mix[: int(dur * SR)], -1, 1), SR)
    (work / "timing.json").write_text(json.dumps({"duration": dur, "beats": beats, "captions": caps, "keyword": keyword, "key": key}))


def main():
    d = pathlib.Path(sys.argv[1]).resolve()
    reel = json.loads((d / "reel.json").read_text())
    work = HERE / ".work" / d.name
    work.mkdir(parents=True, exist_ok=True)
    shutil.copy(d / "reel.json", work)

    # voice and timing are only redone when the words, the voice or a recording change
    rec = [(f.name, f.stat().st_mtime) for f in sorted((d / "voice").glob("*.wav"))]
    key = hashlib.sha1(json.dumps([[(b["say"], b.get("speak"), b.get("view")) for b in reel["beats"]], reel.get("voice"), reel["cta"]["word"], rec]).encode()).hexdigest()
    tj = work / "timing.json"
    if not (tj.exists() and json.loads(tj.read_text()).get("key") == key):
        voice_and_timing(d, reel, work, key)
    dur, beats = (lambda t: (t["duration"], t["beats"]))(json.loads(tj.read_text()))
    print(f"{dur:.1f}s, {len(beats)} beats")
    if not 10 < dur < 90:
        print("WARNING: keep reels between 10 and 90 seconds")

    # frame check: one still per beat, stops here if any text is cut off
    ts = ",".join(str(round(a + (b - a) * 0.8, 2)) for a, b in beats)
    if subprocess.run(["node", HERE / "render.mjs", work, "--still", ts]).returncode:
        sys.exit("Fix reel.json (shorter text, or a bigger h/w on that pop-up) and run again.")
    print("Stills:", work / "stills")
    if "--stills" in sys.argv:
        return
    subprocess.run(["node", HERE / "render.mjs", work], check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", work / "frames/%05d.jpg", "-i", work / "audio.wav",
                    "-c:v", "libx264", "-crf", "19", "-preset", "medium", "-pix_fmt", "yuv420p", "-af", "loudnorm=I=-14:TP=-1.5",
                    "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", d / "reel.mp4"], check=True)
    shutil.copy(work / "frames/00000.jpg", d / "cover.jpg")
    shutil.rmtree(work / "frames")
    print("Done:", d / "reel.mp4")


main()
