#!/usr/bin/env python3
"""
Minimal zero-dependency local server & NSE Archives proxy for Kastbhanjan Capital.
Put this file in the same folder as index.html and run:
    py local_nse_archive_proxy_launcher.py
"""

from datetime import datetime
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, quote, urlparse
import gzip
import json
import os
import re
import threading
import time
import urllib.error
import urllib.request

from backend import fii_stats, fiidii_history, fo_bhavcopy, nse_history

HOST = os.environ.get("HOST", "127.0.0.1")
PORT = int(os.environ.get("PORT", 10000))
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
HTML_FILE = "index.html"
PUBLIC_FILES = {HTML_FILE, "pages/nse_report_viewer.html", "pages/glossary.html"}
PUBLIC_DIRS = ("assets/", "partials/")
PUBLIC_TYPES = (".html", ".js", ".css")

ALLOWED_HOSTS = {"archives.nseindia.com", "nsearchives.nseindia.com"}
# FII/DII cash figures come from a JSON API on the main NSE site, not from the archive hosts
FIIDII_URLS = {
    "all": "https://www.nseindia.com/api/fiidiiTradeReact",
    "nse": "https://www.nseindia.com/api/fiidiiTradeNse",
}
HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/126.0.0.0 Safari/537.36"
    ),
    "Accept": "text/csv,text/plain,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
    "Accept-Encoding": "gzip, identity",
    "Referer": "https://www.nseindia.com/",
}

# Simple in-memory cache so re-checking a date is instant
CSV_CACHE = {}


class NSEProxyHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def end_headers(self):
        # Without this, browsers can keep old scripts after an update and mix versions
        if not self.path.startswith("/api/"):
            self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def send_head(self):
        # An allow-list, so .git, the download cache and server code are never served
        relative = os.path.relpath(self.translate_path(self.path), BASE_DIR).replace(os.sep, "/")
        if relative not in PUBLIC_FILES and not (
            relative.startswith(PUBLIC_DIRS) and relative.endswith(PUBLIC_TYPES)
        ):
            self.send_error(404)
            return None
        return super().send_head()

    def send_json(self, status, data):
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(json.dumps(data).encode("utf-8"))

    def serve_history(self, view, params):
        def param(key):
            return params.get(key, [""])[0]

        try:
            end = datetime.strptime(param("date"), "%d%m%Y").date()
            count = int(param("sessions"))
            if count not in (10, 20, 30):
                raise ValueError
        except ValueError:
            return self.send_json(400, {"error": "Expected date=DDMMYYYY and sessions=10, 20 or 30."})

        try:
            if view == "stock":
                data = nse_history.stock(param("symbol"), end, count, HEADERS)
            elif view == "averages":
                data = nse_history.averages(end, count, HEADERS)
            else:
                data = nse_history.participants(end, count, HEADERS)
        except Exception as e:
            return self.send_json(502, {"error": f"Could not download history: {e}"})
        self.send_json(200, data)

    def serve_fii_stats(self, params):
        try:
            day = datetime.strptime(params.get("date", [""])[0], "%d%m%Y").date()
        except ValueError:
            return self.send_json(400, {"error": "date must be DDMMYYYY."})
        try:
            rows = fii_stats.load(day, HEADERS)
        except ImportError:
            return self.send_json(501, {"error": "Install xlrd first: py -m pip install -r requirements.txt"})
        except urllib.error.HTTPError as e:
            return self.send_json(e.code, {"error": f"NSE returned HTTP {e.code}"})
        except Exception as e:
            return self.send_json(502, {"error": f"Could not read the FII statistics: {e}"})
        self.send_json(200, rows)

    def serve_fo(self, view, params):
        def param(key):
            return params.get(key, [""])[0]

        status, data = 200, None
        try:
            day = datetime.strptime(param("date"), "%d%m%Y").date()
        except ValueError:
            status, data = 400, {"error": "date must be DDMMYYYY."}
        else:
            try:
                symbols = fo_bhavcopy.load(day, HEADERS)
                if view == "overview":
                    data = fo_bhavcopy.overview(symbols)
                else:
                    data = fo_bhavcopy.chain(symbols, param("symbol"), param("expiry"))
                    if data is None:
                        status, data = 404, {"error": "Symbol has no F&O contracts."}
            except urllib.error.HTTPError as e:
                status, data = e.code, {"error": f"NSE returned HTTP {e.code}"}
            except Exception as e:
                status, data = 502, {"error": f"Could not read the F&O bhavcopy: {e}"}

        self.send_json(status, data)

    def serve_fiidii(self, scope):
        status, content_type = 502, "text/plain; charset=utf-8"

        if scope not in FIIDII_URLS:
            status, body = 400, b"Unknown scope."
        else:
            try:
                body = fetch_fiidii(scope)
                status, content_type = 200, "application/json"
            except Exception as e:
                body = f"NSE request failed: {e}".encode("utf-8")

        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def serve_fiidii_history(self, scope):
        if scope not in FIIDII_URLS:
            return self.send_json(400, {"error": "Unknown scope."})
        try:
            points = fiidii_history.points(scope)
        except (OSError, ValueError) as e:
            return self.send_json(500, {"error": f"Could not read the saved history: {e}"})
        self.send_json(200, {"points": points})

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/":
            self.send_response(302)
            self.send_header("Location", "/" + quote(HTML_FILE))
            self.end_headers()
            return

        if parsed.path == "/api/health":
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(b'{"ok":true}')
            return

        if parsed.path in ("/api/fo/overview", "/api/fo/chain"):
            return self.serve_fo(parsed.path.rsplit("/", 1)[1], parse_qs(parsed.query))

        if parsed.path in ("/api/history/stock", "/api/history/participants", "/api/history/averages"):
            return self.serve_history(parsed.path.rsplit("/", 1)[1], parse_qs(parsed.query))

        if parsed.path == "/api/fii-stats":
            return self.serve_fii_stats(parse_qs(parsed.query))

        if parsed.path == "/api/fiidii/history":
            return self.serve_fiidii_history(parse_qs(parsed.query).get("scope", ["all"])[0])

        if parsed.path == "/api/fiidii":
            return self.serve_fiidii(parse_qs(parsed.query).get("scope", ["all"])[0])

        if parsed.path != "/api/nse":
            return super().do_GET()

        params = parse_qs(parsed.query)
        target_url = params.get("url", [""])[0].strip()
        target = urlparse(target_url)

        # Strict allow-list: only HTTPS .csv files from official NSE archive hosts
        if (
            target.scheme != "https"
            or target.hostname not in ALLOWED_HOSTS
            or not target.path.lower().endswith(".csv")
        ):
            self.send_response(400)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.end_headers()
            self.wfile.write(b"Invalid NSE archive CSV URL.")
            return

        # Serve from cache if already fetched during this session
        if target_url in CSV_CACHE:
            self.send_response(200)
            self.send_header("Content-Type", "text/csv; charset=utf-8")
            self.send_header("X-Cache", "HIT")
            self.end_headers()
            self.wfile.write(CSV_CACHE[target_url])
            return

        # Try requested NSE archive host first, then fallback to alternate mirror
        alt_host = (
            "nsearchives.nseindia.com"
            if target.hostname == "archives.nseindia.com"
            else "archives.nseindia.com"
        )
        candidates = [target_url, target._replace(netloc=alt_host).geturl()]

        last_status = 502
        last_err = b"Unable to reach NSE archives."

        for url in candidates:
            req = urllib.request.Request(url, headers=HEADERS)
            try:
                with urllib.request.urlopen(req, timeout=15) as resp:
                    raw = resp.read()
                    if resp.headers.get("Content-Encoding", "").lower() == "gzip":
                        raw = gzip.decompress(raw)

                    # Reject HTML error pages masquerading as 200 OK
                    preview = raw[:300].lstrip()
                    if preview.startswith(b"<"):
                        last_status = 404
                        last_err = b"NSE returned HTML instead of CSV."
                        continue

                    # Undated files such as bulk.csv are overwritten daily, so only dated ones are cached
                    if re.search(r"\d{8}\.csv$", target.path, re.IGNORECASE):
                        CSV_CACHE[target_url] = raw
                    self.send_response(200)
                    self.send_header("Content-Type", "text/csv; charset=utf-8")
                    self.send_header("Cache-Control", "no-store")
                    self.end_headers()
                    self.wfile.write(raw)
                    return
            except urllib.error.HTTPError as e:
                last_status = e.code
                last_err = f"NSE returned HTTP {e.code}".encode("utf-8")
            except Exception as e:
                last_status = 502
                last_err = str(e).encode("utf-8")

        self.send_response(last_status)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.end_headers()
        self.wfile.write(last_err)


def fetch_fiidii(scope):
    """Fetch the latest cash figures and add them to the saved history."""
    req = urllib.request.Request(FIIDII_URLS[scope], headers={**HEADERS, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=15) as resp:
        body = resp.read()
        if resp.headers.get("Content-Encoding", "").lower() == "gzip":
            body = gzip.decompress(body)
    rows = json.loads(body)
    try:
        fiidii_history.record(scope, rows)
    except Exception as e:
        print(f"FII/DII history not saved: {e}")
    return body


def record_fiidii_periodically():
    # Lets a running server capture each session even when nobody opens the page
    while True:
        for scope in FIIDII_URLS:
            try:
                fetch_fiidii(scope)
            except Exception as e:
                print(f"FII/DII {scope} fetch failed: {e}")
        time.sleep(3 * 60 * 60)


def main():
    url = f"http://{HOST}:{PORT}/"
    server = ThreadingHTTPServer((HOST, PORT), NSEProxyHandler)
    threading.Thread(target=record_fiidii_periodically, daemon=True).start()
    print(f"Kastbhanjan Capital NSE Terminal running at {url}")
    print("Press Ctrl+C to stop.")

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")
        server.server_close()


if __name__ == "__main__":
    main()