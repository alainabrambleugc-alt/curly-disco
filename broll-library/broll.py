#!/usr/bin/env python3
"""B-roll library: cut Inbox footage into short clips, file them, catalog them.

Only the Python standard library plus ffmpeg/ffprobe. Files in Inbox are only
ever read: everything this tool writes goes in the Library folder beside it.
"""
import argparse, contextlib, csv, datetime, hashlib, json, os, re, shutil
import subprocess, sys, tempfile
from pathlib import Path

FOLDERS = ["home", "yard-lanai", "off-grid", "travel", "tech-desk", "pets",
           "beauty", "outfits", "family", "product-closeups", "me-talking",
           "hawaii-scenery", "needs-review"]
USED = ["never", "montage", "reel"]
IN_IT = ["yes", "no", "unsure"]
VIDEO = {".mp4", ".mov", ".m4v", ".avi", ".mkv", ".webm", ".3gp", ".mts"}
PHOTO = {".jpg", ".jpeg", ".png", ".heic", ".heif", ".webp", ".tif", ".tiff"}

MIN_CLIP, MAX_CLIP, TARGET = 2.0, 6.0, 4.0
FPS = 10             # frames per second used for analysis only
PROFILE = 160        # resolution of the camera-movement measurement
SCENE_CUT = 10.0     # scene-change score that counts as a cut
SHAKY = 2.0          # average jitter, as % of the frame, that counts as shaky
BLURRY = 9.0         # ffmpeg blurdetect score that counts as blurry
SAME = 5.0           # average brightness difference (0-255) that counts as a repeat

COLUMNS = ["file", "folder", "description", "type", "length_seconds",
           "orientation", "in_it", "brand_product", "source", "source_start",
           "used_in", "added", "id"]


def die(message):
    sys.exit("Error: " + message)


def run(args, **kw):
    done = subprocess.run([str(a) for a in args], stdin=subprocess.DEVNULL,
                          stdout=subprocess.PIPE, stderr=subprocess.PIPE, **kw)
    if done.returncode:
        raise RuntimeError(done.stderr.decode("utf8", "replace").strip()[-600:]
                           or "%s failed" % args[0])
    return done.stdout


# ---------- storage ----------

class Library:
    def __init__(self, root):
        self.root = Path(root).expanduser().resolve()
        self.inbox = self.root / "Inbox"
        self.lib = self.root / "Library"
        self.work = self.lib / ".work"
        self.catalog_path = self.lib / "catalog.json"

    def prepare(self):
        if not self.inbox.is_dir():
            die("no Inbox folder in %s. Make one and put copies of your footage in it."
                % self.root)
        for name in FOLDERS:
            (self.lib / name).mkdir(parents=True, exist_ok=True)
        for name in ("pending", "sheets", "thumbs"):
            (self.work / name).mkdir(parents=True, exist_ok=True)

    @contextlib.contextmanager
    def open(self):
        """Lock, load, and save the state, so the dashboard and scans can't collide."""
        import fcntl
        self.work.mkdir(parents=True, exist_ok=True)
        with open(self.work / "lock", "w") as lock:
            fcntl.flock(lock, fcntl.LOCK_EX)
            state = self.read()
            yield state
            write_atomic(self.catalog_path, json.dumps(state, indent=1, ensure_ascii=False))
            self.write_csv(state)

    def read(self):
        if self.catalog_path.exists():
            return json.loads(self.catalog_path.read_text("utf8"))
        return {"clips": [], "pending": [], "sources": {}, "skipped": []}

    def write_csv(self, state):
        fd, tmp = tempfile.mkstemp(dir=str(self.lib), suffix=".tmp")
        with os.fdopen(fd, "w", newline="", encoding="utf-8-sig") as f:
            out = csv.DictWriter(f, COLUMNS, extrasaction="ignore")
            out.writeheader()
            for clip in state["clips"]:
                # A leading = + - @ would run as a formula in Excel or Sheets.
                out.writerow({k: "'" + v if isinstance(v, str) and v[:1] in "=+-@" and v else v
                              for k, v in clip.items()})
        os.replace(tmp, self.lib / "catalog.csv")


def write_atomic(path, text):
    fd, tmp = tempfile.mkstemp(dir=str(path.parent), suffix=".tmp")
    with os.fdopen(fd, "w", encoding="utf8") as f:
        f.write(text)
    os.replace(tmp, path)


# ---------- looking at footage ----------

def probe(path):
    data = json.loads(run(["ffprobe", "-v", "error", "-show_streams", "-show_format",
                           "-of", "json", path]))
    videos = [s for s in data["streams"] if s["codec_type"] == "video"
              and not s.get("disposition", {}).get("attached_pic")]
    if not videos:
        raise RuntimeError("no video track")
    v = videos[0]
    w, h = v["width"], v["height"]
    turn = 0
    for side in v.get("side_data_list", []):
        turn = side.get("rotation", turn)
    if abs(int(float(turn))) % 180 == 90:
        w, h = h, w
    return {"w": w, "h": h, "duration": float(data["format"].get("duration") or 0),
            "stream": v["index"],
            "hdr": v.get("color_transfer") in ("arib-std-b67", "smpte2084"),
            "color": [v.get(k) for k in ("color_primaries", "color_transfer", "color_space")]}


def shape(w, h):
    return "vertical" if h > w else "horizontal" if w > h else "square"


def shift(a, b, reach=20):
    """How far profile b moved relative to a, in pixels."""
    best, where = None, 0
    n = len(a)
    ma, mb = sum(a) / n, sum(b) / n
    a, b = [x - ma for x in a], [x - mb for x in b]
    for d in sorted(range(-reach, reach + 1), key=abs):
        lo, hi = max(0, d), min(n, n + d)
        cost = sum(abs(b[i] - a[i - d]) for i in range(lo, hi)) / (hi - lo)
        if best is None or cost < best - 1e-9:
            best, where = cost, d
    return where


def analyse(path, info):
    """Per-frame scene score, movement, blur, camera shift and a tiny picture."""
    with tempfile.TemporaryDirectory() as tmp:
        t = Path(tmp)
        chain = (
            "[0:%d]fps=%d,scale=480:480:force_original_aspect_ratio=decrease,"
            "format=yuv420p,split=2[m][p];"
            "[m]scdet=threshold=100,blurdetect,metadata=print:file=meta.txt[mm];"
            "[p]format=gray,split=3[a][b][c];"
            "[a]scale=%d:1:flags=area[x];[b]scale=1:%d:flags=area[y];"
            "[c]scale=8:8:flags=area[z]" % (info["stream"], FPS, PROFILE, PROFILE))
        cmd = ["ffmpeg", "-v", "error", "-y", "-i", path, "-filter_complex", chain,
               "-map", "[mm]", "-f", "null", "-"]
        for tag, name in (("[x]", "x.raw"), ("[y]", "y.raw"), ("[z]", "z.raw")):
            cmd += ["-map", tag, "-f", "rawvideo", "-pix_fmt", "gray", name]
        run(cmd, cwd=tmp)
        frames = []
        for line in (t / "meta.txt").read_text().splitlines():
            if line.startswith("frame:"):
                frames.append({"t": len(frames) / FPS, "score": 0.0, "move": 0.0, "blur": 0.0})
            elif "=" in line and frames:
                key, value = line.split("=", 1)
                name = {"lavfi.scd.score": "score", "lavfi.scd.mafd": "move",
                        "lavfi.blur": "blur"}.get(key)
                if name:
                    with contextlib.suppress(ValueError):
                        number = float(value)
                        frames[-1][name] = number if number == number else 0.0
        xs, ys, zs = [(t / n).read_bytes() for n in ("x.raw", "y.raw", "z.raw")]
    count = min(len(frames), len(xs) // PROFILE, len(ys) // PROFILE, len(zs) // 64)
    frames = frames[:count]
    for i, f in enumerate(frames):
        f["pic"] = zs[i * 64:(i + 1) * 64]
        f["dx"] = f["dy"] = 0
        if i:
            for key, raw in (("dx", xs), ("dy", ys)):
                f[key] = shift(raw[(i - 1) * PROFILE:i * PROFILE],
                               raw[i * PROFILE:(i + 1) * PROFILE])
    return frames


def measure(frames):
    """Judge one stretch of frames. A smooth pan is fine; jittering back and forth isn't."""
    n = len(frames)
    inner = frames[1:]          # the first frame is compared with the previous scene
    jitter = [abs(b["dx"] - a["dx"]) + abs(b["dy"] - a["dy"])
              for a, b in zip(inner, inner[1:])]
    blur = sorted(f["blur"] for f in frames)[n // 2]
    light = sum(sum(f["pic"]) for f in frames) / (64.0 * n)
    return {"shake": 100.0 * sum(jitter) / max(1, len(jitter)) / PROFILE, "blur": blur,
            "move": sum(f["move"] for f in inner) / max(1, len(inner)), "light": light}


def fault(m):
    if m["shake"] >= SHAKY:
        return "shaky"
    if m["blur"] >= BLURRY:
        return "blurry"
    if m["light"] < 22:
        return "too dark"
    return None


def signature(frames):
    n = len(frames)
    return b"".join(frames[min(n - 1, int(n * p))]["pic"] for p in (0.1, 0.5, 0.9))


def alike(a, b):
    return len(a) == len(b) and sum(abs(x - y) for x, y in zip(a, b)) / len(a) < SAME


def choose(frames, seen):
    """Pick the 2-6 second stretches worth keeping, and say why the rest were not."""
    cuts = [0] + [i for i in range(1, len(frames)) if frames[i]["score"] >= SCENE_CUT]
    keep, skip = [], []
    for start, end in zip(cuts, cuts[1:] + [len(frames)]):
        if end - start < MIN_CLIP * FPS:
            skip.append((start, end, "shorter than 2 seconds"))
            continue
        if end - start <= MAX_CLIP * FPS:
            windows = [(start, end)]
        else:
            size = int(TARGET * FPS)
            windows = [(s, s + size) for s in range(start, end - size + 1, FPS // 2)]
        ranked = []
        for s, e in windows:
            m = measure(frames[s:e])
            # Prefer some action and a steady, sharp picture.
            rank = min(m["move"], 6.0) - 2.0 * m["shake"] - 0.4 * m["blur"]
            ranked.append((rank, s, e, fault(m)))
        ranked.sort(key=lambda r: (-r[0], r[1]))
        taken = []
        for _, s, e, bad in ranked:
            if any(s < b and a < e for a, b in taken):
                continue
            sig = signature(frames[s:e])
            why = bad or ("repeat of another clip" if any(alike(sig, o) for o in seen) else None)
            taken.append((s, e))
            if why:
                skip.append((s, e, why))
            else:
                seen.append(sig)
                keep.append((s, e, sig))
    return sorted(keep), sorted(skip)


# ---------- making files ----------

def cut(source, info, start, length, dest):
    if info["hdr"]:             # iPhone HDR: keep 10-bit colour instead of washing it out
        p, t, s = info["color"]
        codec = ["-c:v", "libx265", "-crf", "20", "-preset", "fast", "-tag:v", "hvc1",
                 "-pix_fmt", "yuv420p10le", "-x265-params", "log-level=error"]
        for flag, value in (("-color_primaries", p), ("-color_trc", t), ("-colorspace", s)):
            codec += [flag, value] if value else []
    else:
        codec = ["-c:v", "libx264", "-crf", "18", "-preset", "fast", "-pix_fmt", "yuv420p"]
    # -map_metadata -1 drops the GPS location phones store in every video.
    run(["ffmpeg", "-v", "error", "-y", "-ss", "%.3f" % start, "-i", source,
         "-t", "%.3f" % length, "-map", "0:%d" % info["stream"], "-map", "0:a:0?",
         "-vf", "crop=trunc(iw/2)*2:trunc(ih/2)*2"] + codec +
        ["-c:a", "aac", "-b:a", "192k", "-map_metadata", "-1", "-movflags", "+faststart", dest])


def sheet(clip, length, dest):
    run(["ffmpeg", "-v", "error", "-y", "-i", clip, "-vf",
         "fps=%.4f,scale=420:420:force_original_aspect_ratio=decrease,tile=3x2:padding=6"
         % (6.0 / length), "-frames:v", "1", "-q:v", "4", dest])


def thumb(source, dest, at=0.0):
    run(["ffmpeg", "-v", "error", "-y", "-ss", "%.2f" % at, "-i", source, "-frames:v", "1",
         "-vf", "scale=640:640:force_original_aspect_ratio=decrease", "-q:v", "3", dest])


def photo_picture(source, dest):
    """Thumbnail for a photo. Macs read HEIC with sips; ffmpeg handles the rest."""
    if source.suffix.lower() in (".heic", ".heif") and shutil.which("sips"):
        with tempfile.TemporaryDirectory() as tmp:
            jpg = Path(tmp) / "p.jpg"
            run(["sips", "-s", "format", "jpeg", source, "--out", jpg])
            thumb(jpg, dest)
    else:
        thumb(source, dest)
    return probe(dest)


# ---------- commands ----------

def need_ffmpeg():
    for tool in ("ffmpeg", "ffprobe"):
        if not shutil.which(tool):
            die("%s is missing. On a Mac, run: brew install ffmpeg" % tool)


def fingerprint(path):
    s = path.stat()
    return "%d-%d" % (s.st_size, int(s.st_mtime))


def scan(lib, args):
    need_ffmpeg()
    lib.prepare()
    state = lib.read()
    every = [p for p in sorted(lib.inbox.rglob("*")) if p.is_file()
             and not p.name.startswith(".") and p.suffix.lower() in VIDEO | PHOTO]
    rel = lambda p: p.relative_to(lib.inbox).as_posix()
    fresh = [p for p in every if state["sources"].get(rel(p), {}).get("mark") != fingerprint(p)]
    videos = [p for p in fresh if p.suffix.lower() in VIDEO]
    photos = [p for p in fresh if p.suffix.lower() in PHOTO]
    if args.only:
        todo = [p for p in fresh if rel(p) in args.only]
        missing = set(args.only) - {rel(p) for p in todo}
        if missing:
            die("not in Inbox, or already done: " + ", ".join(sorted(missing)))
    elif args.all:
        todo = videos + photos
    else:
        todo = videos       # stops after --limit videos that worked
    seen = [bytes.fromhex(c["signature"]) for c in state["clips"] + state["pending"]
            if c.get("signature")]
    finished = 0
    for path in todo:
        if not (args.all or args.only) and finished >= args.limit:
            break
        name, mark = rel(path), fingerprint(path)
        code = hashlib.sha1((name + mark).encode()).hexdigest()[:8]
        made, skipped, error = [], [], None
        try:
            if path.suffix.lower() in VIDEO:
                info = probe(path)
                frames = analyse(path, info)
                if not frames:
                    raise RuntimeError("could not read any frames")
                keep, skip = choose(frames, seen)
                skipped = [{"source": name, "start": s / FPS, "end": e / FPS, "why": why}
                           for s, e, why in skip]
                for s, e, sig in keep:
                    start, length = s / FPS, (e - s) / FPS
                    # Step just inside the cut so no frame of the next shot sneaks in.
                    if length > MIN_CLIP + 0.2:
                        start, length = start + 0.1, length - 0.2
                    made.append(make_clip(lib, path, name, info, code, start, length, sig))
            else:
                cid = code + "-photo"
                small = lib.work / "sheets" / (cid + ".jpg")
                size = photo_picture(path, small)
                shutil.copyfile(small, lib.work / "thumbs" / (cid + ".jpg"))
                pic = run(["ffmpeg", "-v", "error", "-i", small, "-vf",
                           "scale=8:8:flags=area", "-pix_fmt", "gray", "-f", "rawvideo", "-"])
                if any(alike(pic, o) for o in seen):
                    skipped = [{"source": name, "start": 0, "end": 0,
                                "why": "repeat of another photo"}]
                else:
                    seen.append(pic)
                    copy = lib.work / "pending" / (cid + path.suffix.lower())
                    shutil.copyfile(path, copy)
                    made.append({"id": cid, "type": "photo", "temp": copy.name,
                                 "length_seconds": 0, "orientation": shape(size["w"], size["h"]),
                                 "source": name, "source_start": 0, "signature": pic.hex()})
        except (RuntimeError, OSError, KeyError, ValueError) as problem:
            error = str(problem)
        with lib.open() as state:
            state["pending"] = [c for c in state["pending"] if c["id"] not in
                                {m["id"] for m in made}] + made
            state["skipped"] = [s for s in state["skipped"] if s["source"] != name] + skipped
            if not error:
                state["sources"][name] = {"mark": mark, "clips": len(made)}
        if error:
            print("FAILED   %s: %s" % (name, error))
        else:
            finished += 1
            reasons = {}
            for s in skipped:
                reasons[s["why"]] = reasons.get(s["why"], 0) + 1
            print("DONE     %s: %d kept%s" % (name, len(made), "".join(
                ", %d skipped (%s)" % (n, w) for w, n in sorted(reasons.items()))))
    print("\n%d waiting for a folder. Run: broll.py pending" % len(lib.read()["pending"]))
    left = len(fresh) - finished
    if left:
        print("%d files in Inbox not done yet. Show the results before running: broll.py scan --all" % left)


def make_clip(lib, path, name, info, code, start, length, sig=None):
    cid = "%s-%06d" % (code, round(start * 100))
    temp = lib.work / "pending" / (cid + ".mp4")
    cut(path, info, start, length, temp)
    sheet(temp, length, lib.work / "sheets" / (cid + ".jpg"))
    thumb(temp, lib.work / "thumbs" / (cid + ".jpg"), length / 2)
    return {"id": cid, "type": "video", "temp": temp.name, "length_seconds": round(length, 1),
            "orientation": shape(info["w"], info["h"]), "source": name,
            "source_start": round(start, 1), "signature": sig.hex() if sig else ""}


def rescue(lib, args):
    need_ffmpeg()
    lib.prepare()
    path = (lib.inbox / args.source).resolve()
    if lib.inbox not in path.parents or not path.is_file():
        die("no such file in Inbox: " + args.source)
    length = args.end - args.start
    if not MIN_CLIP <= length <= MAX_CLIP:
        die("a clip must be 2 to 6 seconds long")
    info = probe(path)
    if args.start < 0 or args.end > info["duration"] + 0.05:
        die("the video is only %.1f seconds long" % info["duration"])
    code = hashlib.sha1((args.source + fingerprint(path)).encode()).hexdigest()[:8]
    clip = make_clip(lib, path, args.source, info, code, args.start, length)
    with lib.open() as state:
        if any(c["id"] == clip["id"] for c in state["clips"]):
            die("that clip is already in the library")
        state["pending"] = [c for c in state["pending"] if c["id"] != clip["id"]] + [clip]
    print("Waiting for a folder:", clip["id"])


def pending(lib, args):
    for c in lib.read()["pending"]:
        print(json.dumps({"id": c["id"], "look_at": str(lib.work / "sheets" / (c["id"] + ".jpg")),
                          "source": c["source"], "start": c["source_start"],
                          "seconds": c["length_seconds"], "orientation": c["orientation"]}))


def slug(text):
    return re.sub(r"[^a-z0-9]+", "-", str(text).lower().replace("'", "")).strip("-")[:48].strip("-")


def place(lib, state, clip, current, folder):
    """Move one of our own clips into a folder under the next free name."""
    stem = "_".join([folder] + [p for p in (clip["subject"], clip["detail"]) if p])
    n = 1
    while True:
        target = lib.lib / folder / ("%s_%03d%s" % (stem, n, current.suffix.lower()))
        if not target.exists():
            break
        n += 1
    os.rename(current, target)
    clip["folder"], clip["file"] = folder, target.relative_to(lib.lib).as_posix()


def file_clips(lib, args):
    lib.prepare()
    labels = json.loads(Path(args.labels).read_text("utf8"))
    with lib.open() as state:
        waiting = {c["id"]: c for c in state["pending"]}
        problems = []
        for i, lab in enumerate(labels):
            where = lab.get("id", "item %d" % (i + 1))
            if where not in waiting:
                problems.append("%s: not waiting for a folder" % where)
            if lab.get("folder") not in FOLDERS:
                problems.append("%s: unknown folder %r" % (where, lab.get("folder")))
            if not slug(lab.get("subject", "")) or not lab.get("description"):
                problems.append("%s: needs a subject and a description" % where)
            if lab.get("in_it", "unsure") not in IN_IT:
                problems.append("%s: in_it must be yes, no or unsure" % where)
        if len({l.get("id") for l in labels}) != len(labels):
            problems.append("the same id appears twice")
        if problems:
            die("nothing was filed.\n  " + "\n  ".join(problems))
        for lab in labels:
            clip = waiting[lab["id"]]
            temp = lib.work / "pending" / clip.pop("temp")
            clip.update(subject=slug(lab["subject"]), detail=slug(lab.get("detail", "")),
                        description=lab["description"].strip(), in_it=lab.get("in_it", "unsure"),
                        brand_product=lab.get("brand_product", "").strip(), used_in="never",
                        added=datetime.date.today().isoformat())
            place(lib, state, clip, temp, lab["folder"])
            state["clips"].append(clip)
            state["pending"].remove(clip)
            print(clip["file"])


def change(lib, state, clip, edits):
    """Apply edits from the dashboard or `set`. Raises ValueError on a bad value."""
    allowed = {"used_in": USED, "in_it": IN_IT, "folder": FOLDERS}
    for key, value in edits.items():
        if key in allowed and value not in allowed[key]:
            raise ValueError("%s must be one of: %s" % (key, ", ".join(allowed[key])))
        if key not in allowed and key not in ("brand_product", "description"):
            raise ValueError("cannot change " + key)
        if not isinstance(value, str) or len(value) > 500:
            raise ValueError("%s must be text under 500 characters" % key)
    for key, value in edits.items():
        if key == "folder":
            if value != clip["folder"]:
                place(lib, state, clip, lib.lib / clip["file"], value)
        else:
            clip[key] = value.strip()


def set_values(lib, args):
    edits = {k: getattr(args, k) for k in ("used_in", "in_it", "brand_product", "folder")
             if getattr(args, k) is not None}
    if not edits or not (args.id or args.source):
        die("say which clips (--id or --source) and what to change")
    with lib.open() as state:
        hits = [c for c in state["clips"] if c["id"] in (args.id or []) or
                (args.source and c["source"] == args.source)]
        for clip in hits:
            change(lib, state, clip, edits)
    print("Changed %d clips" % len(hits))


def status(lib, args):
    state = lib.read()
    for name in FOLDERS:
        clips = [c for c in state["clips"] if c["folder"] == name]
        if clips:
            print("%-18s %d" % (name, len(clips)))
    print("%d filed, %d waiting for a folder" % (len(state["clips"]), len(state["pending"])))
    for s in state["skipped"]:
        print("skipped  %s  %.1f-%.1fs  %s" % (s["source"], s["start"], s["end"], s["why"]))


def main():
    here = Path(__file__).resolve().parent
    p = argparse.ArgumentParser(description="Build and browse a B-roll library.")
    p.add_argument("--root", default=os.environ.get("BROLL_ROOT", str(here)),
                   help="folder that holds Inbox (default: this folder)")
    sub = p.add_subparsers(dest="command")
    sub.required = True
    s = sub.add_parser("scan", help="cut new footage (first 3 videos unless --all)")
    s.add_argument("--limit", type=int, default=3)
    s.add_argument("--all", action="store_true", help="everything left, photos included")
    s.add_argument("--only", nargs="+", metavar="FILE", help="just these files in Inbox")
    s.set_defaults(go=scan)
    s = sub.add_parser("pending", help="list clips that still need a folder")
    s.set_defaults(go=pending)
    s = sub.add_parser("file", help="file clips using a JSON list of labels")
    s.add_argument("labels")
    s.set_defaults(go=file_clips)
    s = sub.add_parser("rescue", help="cut a stretch that was skipped")
    s.add_argument("source")
    s.add_argument("start", type=float)
    s.add_argument("end", type=float)
    s.set_defaults(go=rescue)
    s = sub.add_parser("set", help="change catalog values for some clips")
    s.add_argument("--id", nargs="+")
    s.add_argument("--source")
    s.add_argument("--used-in", dest="used_in", choices=USED)
    s.add_argument("--in-it", dest="in_it", choices=IN_IT)
    s.add_argument("--brand", dest="brand_product")
    s.add_argument("--folder", choices=FOLDERS)
    s.set_defaults(go=set_values)
    s = sub.add_parser("status", help="counts, and what was skipped and why")
    s.set_defaults(go=status)
    s = sub.add_parser("dashboard", help="open the library in a browser")
    s.add_argument("--port", type=int, default=8765)
    s.add_argument("--no-browser", action="store_true")
    s.set_defaults(go=lambda lib, a: __import__("dashboard").serve(lib, a.port, not a.no_browser))
    args = p.parse_args()
    args.go(Library(args.root), args)


if __name__ == "__main__":
    main()
