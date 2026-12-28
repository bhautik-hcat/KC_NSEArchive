"""Keeps each session's FII/DII cash figures, because NSE publishes only the latest one."""

import json
import os
import threading
from datetime import datetime

# Outside .cache/ on purpose: past figures cannot be downloaded again
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATH = os.path.join(ROOT_DIR, "data", "fiidii_history.json")
CATEGORIES = {"FII/FPI": "fii", "DII": "dii"}

_lock = threading.Lock()


def _read():
    # A damaged file raises instead of being replaced, so saved history is not overwritten
    try:
        with open(PATH, encoding="utf-8") as handle:
            return json.load(handle)
    except FileNotFoundError:
        return {}


def record(scope, rows):
    """Save the figures from one API response under their session date."""
    sessions = {}
    for row in rows:
        who = CATEGORIES.get(row.get("category"))
        if who:
            day = datetime.strptime(row["date"], "%d-%b-%Y").date().isoformat()
            sessions.setdefault(day, {})[who] = {
                field: float(row[f"{field}Value"].replace(",", ""))
                for field in ("buy", "sell", "net")
            }

    with _lock:
        history = _read()
        changed = False
        for day, figures in sessions.items():
            if history.get(day, {}).get(scope) != figures:
                history.setdefault(day, {})[scope] = figures
                changed = True
        if changed:
            os.makedirs(os.path.dirname(PATH), exist_ok=True)
            with open(PATH + ".tmp", "w", encoding="utf-8") as handle:
                json.dump(history, handle, indent=1, sort_keys=True)
            os.replace(PATH + ".tmp", PATH)


def points(scope):
    """Saved sessions for one scope, oldest first."""
    with _lock:
        history = _read()
    result = []
    for day in sorted(history):
        figures = history[day].get(scope)
        if not figures:
            continue
        point = {"date": day}
        for who in CATEGORIES.values():
            for field in ("buy", "sell", "net"):
                point[who + field.title()] = figures.get(who, {}).get(field)
        result.append(point)
    return result
