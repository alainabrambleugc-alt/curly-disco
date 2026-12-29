"""Local web server for the B-roll dashboard. Reachable from this computer only."""
import json, mimetypes, re, threading, webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

import broll

PAGE = Path(__file__).resolve().parent / "dashboard.html"
HIDE = ("signature", "subject", "detail")


def handler(lib, port):
    hosts = {"127.0.0.1:%d" % port, "localhost:%d" % port}

    class Handler(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"

        def log_message(self, *a):
            pass

        def send(self, code, body, kind="application/json"):
            if not isinstance(body, bytes):
                body = json.dumps(body).encode()
            self.send_response(code)
            self.send_header("Content-Type", kind)
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(body)

        def local(self):
            """Refuse other websites that try to reach the library through the browser."""
            origin = self.headers.get("Origin")
            return self.headers.get("Host") in hosts and (
                not origin or urlsplit(origin).netloc in hosts)

        def do_GET(self):
            if not self.local():
                return self.send(403, {"error": "not allowed"})
            path = unquote(urlsplit(self.path).path)
            if path == "/":
                return self.send(200, PAGE.read_bytes(), "text/html; charset=utf-8")
            if path == "/api/library":
                state = lib.read()
                clips = [{k: v for k, v in c.items() if k not in HIDE} for c in state["clips"]]
                return self.send(200, {"clips": clips, "folders": broll.FOLDERS,
                                       "pending": len(state["pending"])})
            if path.startswith("/thumb/"):
                return self.media(lib.work / "thumbs", path[7:])
            if path.startswith("/media/"):
                return self.media(lib.lib, path[7:])
            self.send(404, {"error": "not found"})

        def media(self, base, name):
            target = (base / name).resolve()
            if base.resolve() not in target.parents or not target.is_file():
                return self.send(404, {"error": "not found"})
            size = target.stat().st_size
            start, end, code = 0, size - 1, 200
            # Safari refuses to play video unless byte ranges work.
            wanted = re.match(r"bytes=(\d*)-(\d*)$", self.headers.get("Range", ""))
            if wanted and (wanted.group(1) or wanted.group(2)):
                a, b = wanted.groups()
                if a:
                    start, end = int(a), min(int(b), size - 1) if b else size - 1
                else:
                    start = max(0, size - int(b))
                if start > end:
                    self.send_response(416)
                    self.send_header("Content-Range", "bytes */%d" % size)
                    self.send_header("Content-Length", "0")
                    return self.end_headers()
                code = 206
            self.send_response(code)
            self.send_header("Content-Type", mimetypes.guess_type(target.name)[0]
                             or "application/octet-stream")
            self.send_header("Accept-Ranges", "bytes")
            self.send_header("Content-Length", str(end - start + 1))
            if code == 206:
                self.send_header("Content-Range", "bytes %d-%d/%d" % (start, end, size))
            self.end_headers()
            with open(target, "rb") as f:
                f.seek(start)
                left = end - start + 1
                try:
                    while left > 0:
                        chunk = f.read(min(1 << 18, left))
                        if not chunk:
                            break
                        self.wfile.write(chunk)
                        left -= len(chunk)
                except (BrokenPipeError, ConnectionResetError):
                    self.close_connection = True

        def do_POST(self):
            length = int(self.headers.get("Content-Length") or 0)
            if (not self.local() or length > 20000 or
                    self.headers.get("Content-Type") != "application/json"):
                self.close_connection = True
                return self.send(403, {"error": "not allowed"})
            body = self.rfile.read(length)
            if urlsplit(self.path).path != "/api/clip":
                return self.send(404, {"error": "not found"})
            try:
                edits = json.loads(body)
                cid = edits.pop("id")
                with lib.open() as state:
                    clip = next(c for c in state["clips"] if c["id"] == cid)
                    broll.change(lib, state, clip, edits)
                self.send(200, {k: v for k, v in clip.items() if k not in HIDE})
            except StopIteration:
                self.send(404, {"error": "That clip is no longer in the catalog."})
            except (ValueError, KeyError, AttributeError, OSError) as problem:
                self.send(400, {"error": str(problem)})

    return Handler


def serve(lib, port, browser=True):
    lib.prepare()
    try:
        server = ThreadingHTTPServer(("127.0.0.1", port), handler(lib, port))
    except OSError:
        broll.die("port %d is busy. The dashboard may already be open at "
                  "http://127.0.0.1:%d - or try: dashboard --port %d" % (port, port, port + 1))
    url = "http://127.0.0.1:%d" % port
    print("Your B-roll library is open at %s\nLeave this window open. Press Control-C to stop." % url)
    if browser:
        threading.Timer(0.5, webbrowser.open, [url]).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
