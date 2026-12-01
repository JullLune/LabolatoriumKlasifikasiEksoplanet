"""Shared helpers, serialization, progress state and safe value conversion."""
from __future__ import annotations

import json
import joblib
import math
import os
import re
import threading
import time
from datetime import datetime, timezone

import numpy as np
import pandas as pd
from flask import Response

from .config import *

def set_refresh_progress(stage=None, message=None, percent=None, *,
                         active=None, finished=False, error=None, ok=None):
    """Thread-safe update of REFRESH_PROGRESS. Also used as progress_cb."""
    with REFRESH_PROGRESS_LOCK:
        if stage is not None:
            REFRESH_PROGRESS["stage"] = stage
        if message is not None:
            REFRESH_PROGRESS["message"] = message
        if percent is not None:
            REFRESH_PROGRESS["percent"] = float(percent)
        if active is not None:
            REFRESH_PROGRESS["active"] = bool(active)
        if error is not None:
            REFRESH_PROGRESS["error"] = error
        if ok is not None:
            REFRESH_PROGRESS["ok"] = ok
        if finished:
            REFRESH_PROGRESS["finished_at"] = utc_now_iso()




# -----------------------------------------------------------------------------
# General utilities
# -----------------------------------------------------------------------------

def utc_now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def utc_stamp() -> str:
    return datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")


def ensure_dirs() -> None:
    for directory in (DATA_DIR, MODEL_DIR, REPORT_DIR):
        os.makedirs(directory, exist_ok=True)


def atomic_write_text(path: str, text: str) -> None:
    tmp_path = f"{path}.tmp"
    with open(tmp_path, "w", encoding="utf-8") as handle:
        handle.write(text)
        handle.flush()
        os.fsync(handle.fileno())
    os.replace(tmp_path, path)


def atomic_joblib_dump(obj, path: str) -> None:
    tmp_path = f"{path}.tmp"
    joblib.dump(obj, tmp_path)
    os.replace(tmp_path, path)


def read_json_file(path: str, default=None):
    try:
        with open(path, "r", encoding="utf-8") as handle:
            return json.load(handle)
    except Exception:
        return default


def sanitize_json(obj):
    if obj is None:
        return None
    if isinstance(obj, (str, bool)):
        return obj
    if isinstance(obj, np.bool_):
        return bool(obj)
    if isinstance(obj, (int, np.integer)):
        return int(obj)
    if isinstance(obj, (float, np.floating)):
        value = float(obj)
        return value if math.isfinite(value) else None
    if isinstance(obj, dict):
        return {str(key): sanitize_json(value) for key, value in obj.items()}
    if isinstance(obj, (list, tuple)):
        return [sanitize_json(value) for value in obj]
    if isinstance(obj, (pd.Timestamp, datetime)):
        return obj.isoformat()
    if isinstance(obj, np.ndarray):
        return [sanitize_json(value) for value in obj.tolist()]
    return str(obj)


def json_response(payload, status: int = 200):
    return Response(
        json.dumps(sanitize_json(payload), indent=2, allow_nan=False),
        status=status,
        mimetype="application/json",
    )


def json_error(message: str, status: int = 500, detail: str | None = None):
    payload = {"error": message}
    if detail:
        payload["detail"] = detail
    return json_response(payload, status=status)


def safe_float(value) -> float:
    if value is None:
        return np.nan
    if isinstance(value, str):
        value = value.strip()
        if value == "" or value.lower() in {"nan", "none", "null", "na"}:
            return np.nan
    try:
        result = float(value)
        return result if math.isfinite(result) else np.nan
    except (TypeError, ValueError):
        return np.nan


def parse_optional_float(value, field_name: str) -> float:
    if value is None:
        return np.nan
    if isinstance(value, str) and value.strip() == "":
        return np.nan
    try:
        result = float(value)
    except (TypeError, ValueError):
        raise ValueError(f"Nilai angka untuk {field_name} tidak valid: {value!r}")
    if not math.isfinite(result):
        raise ValueError(f"Nilai angka untuk {field_name} harus berupa angka yang terbatas: {value!r}")
    return result


def safe_int(value):
    try:
        number = float(value)
        return int(number) if math.isfinite(number) else None
    except (TypeError, ValueError):
        return None


def safe_str(value):
    if value is None:
        return None
    if isinstance(value, float) and math.isnan(value):
        return None
    text = str(value).strip()
    return None if text.lower() in {"", "nan", "none", "null"} else text


def clamp(value: float, low: float, high: float) -> float:
    return max(low, min(high, value))


# -----------------------------------------------------------------------------

def normalize_tic_id(value) -> str | None:
    """Normalize TIC identifiers without converting large IDs through float."""
    if value is None:
        return None
    text = str(value).strip().upper()
    text = re.sub(r"^TIC\s*", "", text)
    if text.endswith(".0"):
        text = text[:-2]
    if not text.isdigit():
        return None
    return text.lstrip("0") or "0"

