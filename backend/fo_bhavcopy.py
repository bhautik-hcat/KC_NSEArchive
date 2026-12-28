"""Download the zipped NSE F&O bhavcopy and reshape it for the terminal."""

import csv
import io
import threading
import urllib.request
import zipfile

URL = "https://nsearchives.nseindia.com/content/fo/BhavCopy_NSE_FO_0_0_0_{:%Y%m%d}_F_0000.csv.zip"
MAX_ZIP_BYTES = 20 * 1024 * 1024
MAX_CSV_BYTES = 100 * 1024 * 1024
MAX_CACHED_DAYS = 3

_cache = {}
_lock = threading.Lock()


def _num(value):
    try:
        return float(value)
    except ValueError:
        return 0.0


def _leg(row):
    lot = _num(row["NewBrdLotQty"]) or 1
    return {
        "close": _num(row["ClsPric"]),
        "prevClose": _num(row["PrvsClsgPric"]),
        # The file reports open interest in units but volume in contracts
        "oi": round(_num(row["OpnIntrst"]) / lot),
        "oiChange": round(_num(row["ChngInOpnIntrst"]) / lot),
        "volume": int(_num(row["TtlTradgVol"])),
    }


def _parse(text):
    symbols = {}
    for row in csv.DictReader(io.StringIO(text)):
        entry = symbols.setdefault(
            row["TckrSymb"],
            {"underlying": _num(row["UndrlygPric"]), "futures": {}, "options": {}, "lots": {}},
        )
        expiry = row["XpryDt"]
        entry["lots"][expiry] = int(_num(row["NewBrdLotQty"]))
        if row["OptnTp"] in ("CE", "PE"):
            strikes = entry["options"].setdefault(expiry, {})
            strikes.setdefault(_num(row["StrkPric"]), {})[row["OptnTp"]] = _leg(row)
        else:
            entry["futures"][expiry] = _leg(row)
    return symbols


def load(day, headers):
    with _lock:
        if day not in _cache:
            request = urllib.request.Request(
                URL.format(day), headers={**headers, "Accept-Encoding": "identity"}
            )
            with urllib.request.urlopen(request, timeout=30) as response:
                raw = response.read(MAX_ZIP_BYTES + 1)
            if len(raw) > MAX_ZIP_BYTES:
                raise ValueError("F&O archive is larger than expected.")
            with zipfile.ZipFile(io.BytesIO(raw)) as archive:
                member = archive.infolist()[0]
                if member.file_size > MAX_CSV_BYTES:
                    raise ValueError("F&O CSV is larger than expected.")
                text = archive.read(member).decode("utf-8-sig")
            if len(_cache) >= MAX_CACHED_DAYS:
                _cache.pop(next(iter(_cache)))
            _cache[day] = _parse(text)
        return _cache[day]


def _signal(price_change, oi_change):
    if price_change == 0 or oi_change == 0:
        return "Unchanged"
    if oi_change > 0:
        return "Long build-up" if price_change > 0 else "Short build-up"
    return "Short covering" if price_change > 0 else "Long unwinding"


def overview(symbols):
    rows = []
    for name, entry in symbols.items():
        futures = entry["futures"]
        if not futures:
            continue
        near = futures[min(futures)]
        # Summed over all expiries so that rollover does not look like unwinding
        oi = sum(f["oi"] for f in futures.values())
        oi_change = sum(f["oiChange"] for f in futures.values())
        price_pct = (near["close"] / near["prevClose"] - 1) * 100 if near["prevClose"] else 0
        legs = [s for strikes in entry["options"].values() for s in strikes.values()]
        calls = sum(s["CE"]["oi"] for s in legs if "CE" in s)
        puts = sum(s["PE"]["oi"] for s in legs if "PE" in s)
        rows.append({
            "symbol": name,
            "close": near["close"],
            "priceChangePct": price_pct,
            "oi": oi,
            "oiChange": oi_change,
            "oiChangePct": oi_change / (oi - oi_change) * 100 if oi != oi_change else None,
            "pcr": puts / calls if calls else None,
            "signal": _signal(price_pct, oi_change),
        })
    return rows


def chain(symbols, name, expiry):
    entry = symbols.get(name)
    if entry is None:
        return None
    expiries = sorted(entry["options"])
    if expiry not in entry["options"]:
        expiry = expiries[0] if expiries else ""
    near = min(entry["futures"], default=None)
    return {
        "symbol": name,
        "underlying": entry["underlying"],
        "expiry": expiry,
        "expiries": expiries,
        "lotSize": entry["lots"].get(expiry),
        "future": {"expiry": near, **entry["futures"][near]} if near else None,
        "strikes": [
            {"strike": strike, "ce": legs.get("CE"), "pe": legs.get("PE")}
            for strike, legs in sorted(entry["options"].get(expiry, {}).items())
        ],
    }
