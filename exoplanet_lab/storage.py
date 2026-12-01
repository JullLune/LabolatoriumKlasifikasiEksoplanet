"""History, report, and shared-planet persistence."""
from __future__ import annotations

import html
import json
import math
import os
import re
import uuid

import numpy as np
import pandas as pd

from .config import *
from .common import *

def safe_report_path(report_id: str) -> str | None:
    if not re.fullmatch(r"[0-9a-f]{32}", report_id or ""):
        return None
    path = os.path.join(REPORT_DIR, f"{report_id}.json")
    return path if os.path.exists(path) else None


def safe_csv_path(csv_id: str) -> str | None:
    if not re.fullmatch(r"[0-9a-f]{32}", csv_id or ""):
        return None
    path = os.path.join(REPORT_DIR, f"{csv_id}.csv")
    return path if os.path.exists(path) else None


# Persistent history
# -----------------------------------------------------------------------------

def load_history() -> pd.DataFrame:
    if not os.path.exists(HISTORY_PATH) or os.path.getsize(HISTORY_PATH) == 0:
        return pd.DataFrame(columns=HISTORY_COLUMNS)
    try:
        df = pd.read_csv(HISTORY_PATH)
    except Exception:
        return pd.DataFrame(columns=HISTORY_COLUMNS)
    for col in HISTORY_COLUMNS:
        if col not in df.columns:
            df[col] = np.nan
    return df[HISTORY_COLUMNS]


def history_row_count() -> int:
    try:
        if not os.path.exists(HISTORY_PATH) or os.path.getsize(HISTORY_PATH) == 0:
            return 0
        with open(HISTORY_PATH, "r", encoding="utf-8") as f:
            return max(0, sum(1 for _ in f) - 1)
    except Exception:
        return 0


def append_history_rows(rows: list[dict]) -> None:
    if not rows:
        return
    with HISTORY_LOCK:
        file_exists = os.path.exists(HISTORY_PATH) and os.path.getsize(HISTORY_PATH) > 0
        df = pd.DataFrame(rows, columns=HISTORY_COLUMNS)
        csv_str = df.to_csv(index=False, header=not file_exists)
        with open(HISTORY_PATH, "a", encoding="utf-8", newline="") as f:
            f.write(csv_str)
            f.flush()
            os.fsync(f.fileno())


def build_history_row(report: dict, source: str, actual_disposition: str | None = None) -> dict:
    obj = report.get("object", {}) or {}
    model = report.get("model", {}) or {}
    inputs = report.get("input_measurements", {}) or {}
    hier = report.get("hierarchical_analysis", {}) or {}

    row = {
        "timestamp": obj.get("analysis_timestamp") or utc_now_iso(),
        "report_id": report.get("report_id"),
        "identifier": obj.get("identifier"),
        "tic_id": obj.get("tic_id"),
        "source": source,
        "prediction": model.get("prediction"),
        "prob_planet_like": model.get("probability_estimates", {}).get("planet_like"),
        "prob_false_positive_like": model.get("probability_estimates", {}).get("false_positive_like"),
        "tree_votes_planet": model.get("tree_votes", {}).get("planet_like"),
        "tree_votes_false": model.get("tree_votes", {}).get("false_positive_like"),
        "nearest_cluster": hier.get("nearest_cluster"),
        "actual_disposition": actual_disposition,
        "notes": None,
    }
    for col in BASE_FEATURES:
        entry = inputs.get(col, {})
        row[col] = entry.get("value") if isinstance(entry, dict) else None
    return row


def save_report_file(report: dict) -> str:
    report_id = report.get("report_id") or uuid.uuid4().hex
    report["report_id"] = report_id
    report_path = os.path.join(REPORT_DIR, f"{report_id}.json")
    atomic_write_text(
        report_path,
        json.dumps(sanitize_json(report), indent=2, allow_nan=False),
    )
    return f"/api/download-report?report_id={report_id}"


# -----------------------------------------------------------------------------
# Shared planets persistence
# -----------------------------------------------------------------------------

def sanitize_share_id(share_id: str) -> str | None:
    if not re.fullmatch(r"[0-9a-zA-Z_-]{6,40}", share_id or ""):
        return None
    return share_id


def load_shares() -> dict:
    data = read_json_file(SHARES_PATH, default={})
    return data if isinstance(data, dict) else {}


def save_shares(shares: dict) -> None:
    ensure_dirs()
    atomic_write_text(
        SHARES_PATH,
        json.dumps(sanitize_json(shares), indent=2, allow_nan=False),
    )


def _prediction_label_id(prediction: str | None) -> str:
    s = str(prediction or "").lower()
    if "planet_like" in s or s in {"planet", "confirmed"} or "mirip planet" in s:
        return "Kandidat Mirip Planet"
    if "false" in s or "positif palsu" in s or s == "fp":
        return "Mirip Positif Palsu"
    if "review" in s or "tinjau" in s or s == "uncertain":
        return "Perlu Ditinjau"
    return safe_str(prediction) or "Kandidat Eksoplanet"


def build_share_record(payload: dict) -> dict:
    source_data = dict(payload or {})
    report_id = safe_str(source_data.get("report_id"))

    # Enrich from saved report file if report_id is present
    if report_id:
        rpath = safe_report_path(report_id)
        if rpath:
            rep = read_json_file(rpath, default=None)
            if isinstance(rep, dict):
                obj = rep.get("object") or {}
                mdl = rep.get("model") or {}
                probs = mdl.get("probability_estimates") or {}
                votes = mdl.get("tree_votes") or {}
                hier = rep.get("hierarchical_analysis") or {}
                inputs = rep.get("input_measurements") or {}
                source_data.setdefault("identifier", obj.get("identifier"))
                source_data.setdefault("tic_id", obj.get("tic_id"))
                source_data.setdefault("timestamp", obj.get("analysis_timestamp"))
                source_data.setdefault("prediction", mdl.get("prediction"))
                source_data.setdefault("prob_planet_like", probs.get("planet_like"))
                source_data.setdefault("prob_false_positive_like", probs.get("false_positive_like"))
                source_data.setdefault("tree_votes_planet", votes.get("planet_like"))
                source_data.setdefault("tree_votes_false", votes.get("false_positive_like"))
                source_data.setdefault("nearest_cluster", hier.get("nearest_cluster"))
                for col in BASE_FEATURES:
                    if source_data.get(col) is None and isinstance(inputs.get(col), dict):
                        source_data[col] = inputs[col].get("value")

    identifier = (
        safe_str(source_data.get("identifier"))
        or safe_str(source_data.get("object_id"))
        or safe_str(source_data.get("name"))
        or (f"TIC {safe_str(source_data.get('tic_id'))}" if safe_str(source_data.get("tic_id")) else None)
        or "Kandidat Eksoplanet"
    )
    tic_raw = safe_str(source_data.get("tic_id")) or safe_str(source_data.get("tid"))
    tic_norm = normalize_tic_id(tic_raw) if tic_raw else None

    record = {
        "identifier": identifier,
        "name": identifier,
        "object_id": identifier,
        "tic_id": tic_norm or tic_raw,
        "prediction": safe_str(source_data.get("prediction")),
        "prob_planet_like": safe_float(source_data.get("prob_planet_like")),
        "prob_false_positive_like": safe_float(source_data.get("prob_false_positive_like")),
        "tree_votes_planet": safe_int(source_data.get("tree_votes_planet")),
        "tree_votes_false": safe_int(source_data.get("tree_votes_false")),
        "nearest_cluster": safe_int(source_data.get("nearest_cluster")),
        "actual_disposition": safe_str(source_data.get("actual_disposition")),
        "source": safe_str(source_data.get("source")) or "history",
        "timestamp": safe_str(source_data.get("timestamp")) or utc_now_iso(),
        "report_id": report_id,
        "note": (safe_str(source_data.get("note")) or "")[:280] or None,
        "shared_by": (safe_str(source_data.get("shared_by")) or "")[:80] or None,
        "shared_at": utc_now_iso(),
    }

    for col in BASE_FEATURES:
        val = safe_float(source_data.get(col))
        record[col] = val if math.isfinite(val) else None

    for pcol in ("prob_planet_like", "prob_false_positive_like"):
        if not math.isfinite(record[pcol]):
            record[pcol] = None

    return sanitize_json(record)


def find_share_record(share_id: str) -> dict | None:
    clean_id = sanitize_share_id(share_id)
    if not clean_id:
        return None
    with SHARES_LOCK:
        shares = load_shares()
        found = shares.get(clean_id)
    if isinstance(found, dict):
        return sanitize_json(found)

    # Fallback: check if share_id corresponds to a saved report_id
    rpath = safe_report_path(clean_id)
    if rpath:
        rec = build_share_record({"report_id": clean_id})
        rec["share_id"] = clean_id
        return rec

    # Fallback: check history.csv by report_id
    df = load_history()
    if not df.empty and "report_id" in df.columns:
        matches = df[df["report_id"].astype(str) == clean_id]
        if not matches.empty:
            row_dict = matches.iloc[-1].replace({np.nan: None}).to_dict()
            rec = build_share_record(row_dict)
            rec["share_id"] = clean_id
            return rec
    return None


def build_og_tags(share_record: dict | None) -> str:
    if not isinstance(share_record, dict):
        return ""
    name = share_record.get("identifier") or "Kandidat Eksoplanet"
    pred_label = _prediction_label_id(share_record.get("prediction"))
    parts = [pred_label]
    prob = share_record.get("prob_planet_like")
    if isinstance(prob, (int, float)) and math.isfinite(prob):
        parts.append(f"Probabilitas Planet {prob * 100:.1f}%")
    if share_record.get("pl_rade") is not None:
        parts.append(f"Radius {share_record['pl_rade']:.2f} R⊕")
    if share_record.get("pl_eqt") is not None:
        parts.append(f"Suhu {share_record['pl_eqt']:.0f} K")
    if share_record.get("tic_id"):
        parts.append(f"TIC {share_record['tic_id']}")
    title = html.escape(f"{name} · Laboratorium Klasifikasi Eksoplanet · NASA TESS", quote=True)
    desc = html.escape(" · ".join(parts), quote=True)
    return "\n".join([
        '<meta property="og:type" content="website" />',
        f'<meta property="og:title" content="{title}" />',
        f'<meta property="og:description" content="{desc}" />',
        '<meta name="twitter:card" content="summary" />',
        f'<meta name="twitter:title" content="{title}" />',
        f'<meta name="twitter:description" content="{desc}" />',
    ])


def safe_embed_json(obj) -> str:
    return json.dumps(sanitize_json(obj), ensure_ascii=False).replace("</", r"<\/")


# -----------------------------------------------------------------------------

