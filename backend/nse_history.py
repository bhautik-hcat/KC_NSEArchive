"""Multi-session history built from NSE's dated files, cached on disk in .cache/."""

import csv
import gzip
import io
import json
import os
import threading
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE_DIR = os.path.join(ROOT_DIR, ".cache")
BHAVCOPY_URL = "https://nsearchives.nseindia.com/products/content/sec_bhavdata_full_{:%d%m%Y}.csv"
PARTICIPANT_URL = "https://nsearchives.nseindia.com/content/nsccl/fao_participant_oi_{:%d%m%Y}.csv"
WORKERS = 6

_memory = {}
_lock = threading.Lock()


def _download(url, headers):
    """Return the file text, or None when NSE has no file at this address."""
    for attempt in (1, 2):
        try:
            request = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(request, timeout=20) as response:
                raw = response.read()
                if response.headers.get("Content-Encoding", "").lower() == "gzip":
                    raw = gzip.decompress(raw)
            return None if raw[:300].lstrip().startswith(b"<") else raw.decode("utf-8-sig")
        except urllib.error.HTTPError as error:
            if error.code == 404:
                return None
            if attempt == 2:
                raise
        except OSError:
            if attempt == 2:
                raise


def _rows(text):
    return [[cell.strip() for cell in row] for row in csv.reader(io.StringIO(text)) if row]


def _num(value):
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def _cached(name, day, build):
    key = f"{name}_{day:%Y%m%d}"
    if key in _memory:
        return _memory[key]
    path = os.path.join(CACHE_DIR, key + ".json")
    try:
        with open(path, encoding="utf-8") as handle:
            data = json.load(handle)
    except (OSError, ValueError):
        data = build()
        # A recent "no data" answer may only mean the file is not published yet
        if not data and (date.today() - day).days <= 7:
            return data
        os.makedirs(CACHE_DIR, exist_ok=True)
        with open(path + ".tmp", "w", encoding="utf-8") as handle:
            json.dump(data, handle)
        os.replace(path + ".tmp", path)
    _memory[key] = data
    return data


def _prices(day, headers):
    """Map symbol to [close, delivery %, volume]; empty when the day was not a trading session."""
    def build():
        text = _download(BHAVCOPY_URL.format(day), headers)
        if text is None:
            return {}
        header, *body = _rows(text)
        records = [dict(zip(header, row)) for row in body]
        # Holiday-dated files repeat the previous session
        if not records or datetime.strptime(records[0]["DATE1"], "%d-%b-%Y").date() != day:
            return {}
        prices, series_of = {}, {}
        for record in records:
            symbol, series = record["SYMBOL"], record["SERIES"]
            if symbol not in prices or (series_of[symbol] != "EQ" and series in ("EQ", "RR", "IV")):
                prices[symbol] = [
                    _num(record["CLOSE_PRICE"]),
                    _num(record.get("DELIV_PER")),
                    _num(record.get("TTL_TRD_QNTY")),
                ]
                series_of[symbol] = series
        return prices

    return _cached("sessions", day, build)


def _participants(day, headers):
    """Net futures contracts (long minus short) for FII and DII."""
    def build():
        text = _download(PARTICIPANT_URL.format(day), headers)
        if text is None:
            return {}
        rows = _rows(text)
        start = next(i for i, row in enumerate(rows) if row[0] == "Client Type")
        table = {row[0]: dict(zip(rows[start], row)) for row in rows[start + 1:]}
        result = {}
        for who in ("FII", "DII"):
            for kind, label in (("Index", "Index"), ("Stock", "Stock")):
                long = _num(table[who][f"Future {kind} Long"])
                short = _num(table[who][f"Future {kind} Short"])
                result[who.lower() + label] = long - short
        return result

    return _cached("participants", day, build)


def _sessions(end, count, headers):
    """The last `count` trading days up to `end`, newest first, with their prices."""
    found = []
    day = end
    earliest = end - timedelta(days=count * 2 + 20)
    with ThreadPoolExecutor(WORKERS) as pool:
        while len(found) < count and day >= earliest:
            batch = []
            while len(batch) < WORKERS:
                if day.weekday() < 5:
                    batch.append(day)
                day -= timedelta(days=1)
            results = pool.map(lambda d: _prices(d, headers), batch)
            found.extend((d, prices) for d, prices in zip(batch, results) if prices)
    return found[:count]


def stock(symbol, end, count, headers):
    with _lock:
        sessions = _sessions(end, count, headers)
    points = []
    for day, prices in reversed(sessions):
        close, delivery, _ = prices.get(symbol, [None, None, None])
        points.append({"date": day.isoformat(), "close": close, "delivery": delivery})
    return {"symbol": symbol, "points": points}


def averages(end, count, headers):
    """Average volume and delivery % per symbol over the `count` sessions before `end`."""
    with _lock:
        sessions = _sessions(end - timedelta(days=1), count, headers)
    volumes, deliveries = {}, {}
    for _, prices in sessions:
        for symbol, (_, delivery, volume) in prices.items():
            if volume is not None:
                volumes.setdefault(symbol, []).append(volume)
            if delivery is not None:
                deliveries.setdefault(symbol, []).append(delivery)

    def mean(values):
        return sum(values) / len(values) if values else None

    return {
        "sessions": len(sessions),
        # Symbols that traded in under half the sessions have no meaningful average
        "symbols": {
            symbol: [mean(values), mean(deliveries.get(symbol))]
            for symbol, values in volumes.items()
            if len(values) * 2 >= count
        },
    }


def participants(end, count, headers):
    with _lock:
        days = [day for day, _ in reversed(_sessions(end, count, headers))]
        with ThreadPoolExecutor(WORKERS) as pool:
            results = list(pool.map(lambda d: _participants(d, headers), days))
    return {"points": [{"date": day.isoformat(), **values} for day, values in zip(days, results)]}
