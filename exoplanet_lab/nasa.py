"""NASA Exoplanet Archive TAP access, TIC lookup and snapshot management."""
from __future__ import annotations

import json
import math
import os
import re
import time

import numpy as np
import pandas as pd
import requests

from .config import *
from .common import *

# TIC lookup from NASA TOI table
# -----------------------------------------------------------------------------


def _format_toi_record(record: dict, tic_id: str) -> dict:
    features = {}
    for column in BASE_FEATURES:
        features[column] = safe_float(record.get(column))
        if not math.isfinite(features[column]):
            features[column] = None

    toi = safe_str(record.get("toi"))
    available = [key for key, value in features.items() if value is not None]
    missing = [key for key, value in features.items() if value is None]
    return {
        "object_id": f"TOI {toi}" if toi else f"TIC {tic_id}",
        "toi": toi,
        "tic_id": tic_id,
        "disposition": safe_str(record.get("tfopwg_disp")) or "UNKNOWN",
        "features": features,
        **features,
        "available_feature_count": len(available),
        "missing_features": missing,
        "usable_for_prediction": bool(available),
        "source": "Tabel TOI dari Arsip Eksoplanet NASA",
    }


def lookup_tic_ids(tic_ids: list[str]) -> dict:
    """Resolve TIC IDs to one or more TOI records and expose model features flat."""
    clean_ids: list[str] = []
    invalid_ids: list[str] = []
    seen = set()
    for raw in tic_ids or []:
        original = str(raw).strip()
        if not original or original.lower() in {"nan", "none", "null"}:
            continue
        normalized = normalize_tic_id(original)
        if normalized is None:
            invalid_ids.append(original)
            continue
        if normalized not in seen:
            seen.add(normalized)
            clean_ids.append(normalized)

    results_by_tic: dict[str, list[dict]] = {tid: [] for tid in clean_ids}
    errors: dict[str, str] = {}

    cached = APP_STATE.get("toi_raw")
    if isinstance(cached, pd.DataFrame) and not cached.empty and "tid" in cached.columns:
        cached_ids = cached["tid"].map(normalize_tic_id)
        for tid in clean_ids:
            matches = cached.loc[cached_ids == tid]
            if not matches.empty:
                results_by_tic[tid].extend(matches.to_dict(orient="records"))

    unresolved = [tid for tid in clean_ids if not results_by_tic[tid]]
    batch_size = 50
    for i in range(0, len(unresolved), batch_size):
        batch = unresolved[i:i + batch_size]
        adql = (
            f"SELECT {', '.join(TOI_COLUMNS)} FROM toi "
            f"WHERE tid IN ({', '.join(batch)})"
        )
        try:
            df, _ = tap_query(adql, f"toi (TIC lookup, {len(batch)} IDs)", allow_empty=True)
        except Exception as exc:
            for tid in batch:
                errors[tid] = str(exc)
            continue
        if df.empty:
            continue
        for _, row in df.iterrows():
            tid = normalize_tic_id(row.get("tid"))
            if tid in results_by_tic:
                results_by_tic[tid].append(row.to_dict())

    results = []
    for tid in clean_ids:
        records = results_by_tic.get(tid, [])
        unique_records = {}
        for record in records:
            key = safe_str(record.get("toi")) or json.dumps(record, sort_keys=True, default=str)
            unique_records.setdefault(key, record)

        formatted = [_format_toi_record(rec, tid) for rec in unique_records.values()]
        formatted.sort(key=lambda item: item.get("toi") or "")

        if formatted:
            primary = formatted[0]
            results.append({
                **primary,
                "tic_id": tid,
                "found": True,
                "record_count": len(formatted),
                "tois": formatted,
            })
        elif tid in errors:
            results.append({
                "tic_id": tid,
                "found": False,
                "record_count": 0,
                "tois": [],
                "error": errors[tid],
            })
        else:
            results.append({
                "tic_id": tid,
                "found": False,
                "record_count": 0,
                "tois": [],
                "reason": (
                    "TIC ID valid, tetapi tidak memiliki kandidat pada tabel TOI. "
                    "Katalog TIC memuat bintang; klasifikasi transit memerlukan "
                    "parameter kandidat seperti periode, durasi, dan kedalaman transit."
                ),
            })

    for invalid in invalid_ids:
        results.append({
            "tic_id": invalid,
            "found": False,
            "record_count": 0,
            "tois": [],
            "error": "Format TIC ID tidak valid. Masukkan angka TIC, misalnya 261136712.",
        })

    return {
        "results": results,
        "summary": {
            "total": len(clean_ids) + len(invalid_ids),
            "found": sum(1 for item in results if item.get("found")),
            "not_found": sum(1 for item in results if not item.get("found")),
            "toi_records": sum(item.get("record_count", 0) for item in results),
        },
    }


# -----------------------------------------------------------------------------
# NASA Exoplanet Archive retrieval and snapshot persistence
# -----------------------------------------------------------------------------

def _is_cloudflare_transient(response: requests.Response) -> bool:
    if response is None or response.status_code not in CLOUDFLARE_TRANSIENT_CODES:
        return False
    content_type = (response.headers.get("Content-Type") or "").lower()
    if "application/json" in content_type:
        try:
            body = response.json()
            text = json.dumps(body).lower()
            return (
                "ssl" in text
                or "handshake" in text
                or "cloudflare" in text
                or "origin" in text
            )
        except Exception:
            pass
    text = (response.text or "").lower()
    return "cloudflare" in text or "ssl" in text or "handshake" in text


def tap_query(adql: str, table_name: str, *, allow_empty: bool = False) -> tuple[pd.DataFrame, str]:
    params = {"query": adql, "format": "json"}
    headers = {"User-Agent": USER_AGENT, "Accept": "application/json"}

    last_exception: Exception | None = None
    response: requests.Response | None = None

    for attempt in range(TAP_MAX_ATTEMPTS):
        try:
            response = requests.get(
                TAP_URL,
                params=params,
                headers=headers,
                timeout=REQUEST_TIMEOUT,
            )
        except requests.RequestException as exc:
            last_exception = exc
            if attempt < TAP_MAX_ATTEMPTS - 1:
                time.sleep(TAP_BACKOFF_BASE * (2 ** attempt))
                continue
            raise RuntimeError(
                f"Permintaan ke NASA TAP untuk tabel {table_name} gagal setelah "
                f"{TAP_MAX_ATTEMPTS} percobaan: {exc}"
            ) from exc

        if response.status_code == 200:
            break

        if _is_cloudflare_transient(response) or response.status_code >= 500:
            last_exception = RuntimeError(
                f"NASA TAP mengembalikan kode HTTP {response.status_code}: {response.text[:200]!r}"
            )
            if attempt < TAP_MAX_ATTEMPTS - 1:
                time.sleep(TAP_BACKOFF_BASE * (2 ** attempt))
                continue
            if response.status_code in CLOUDFLARE_TRANSIENT_CODES:
                raise RuntimeError(
                    f"NASA TAP mengembalikan kode HTTP {response.status_code} "
                    f"(gangguan sementara pada layanan Cloudflare, sering berkaitan dengan proses sambungan SSL) "
                    f"untuk '{table_name}' setelah {TAP_MAX_ATTEMPTS} percobaan. "
                    f"Gangguan ini biasanya berasal dari layanan NASA/Cloudflare, bukan "
                    f"kesalahan pada permintaan atau kunci API Anda. Model yang sebelumnya sudah dilatih "
                    f"dan salinan data yang sudah tersimpan tetap dipertahankan. Silakan coba lagi beberapa saat kemudian."
                ) from last_exception
            raise RuntimeError(
                f"NASA TAP mengembalikan kode HTTP {response.status_code} untuk tabel '{table_name}' "
                f"setelah {TAP_MAX_ATTEMPTS} percobaan. Cuplikan jawaban server: "
                f"{response.text[:300]!r}"
            ) from last_exception

        raise RuntimeError(
            f"NASA TAP mengembalikan kode HTTP {response.status_code} untuk tabel '{table_name}'. "
            f"Cuplikan jawaban server: {response.text[:300]!r}"
        )

    if response is None:
        raise RuntimeError(
            f"NASA TAP tidak memberikan jawaban untuk '{table_name}'."
        ) from last_exception

    text = response.text.strip()
    if not text:
        raise RuntimeError(f"NASA TAP memberikan jawaban kosong untuk {table_name}.")

    content_type = (response.headers.get("Content-Type") or "").lower()
    preview = text[:300].lower()
    if "text/html" in content_type or preview.startswith("<!doctype") or preview.startswith("<html"):
        raise RuntimeError(
            f"NASA TAP mengirim halaman HTML, bukan data JSON, untuk {table_name}. "
            f"Cuplikan jawaban: {text[:300]!r}"
        )

    try:
        payload = response.json()
    except ValueError as exc:
        raise RuntimeError(
            f"Format JSON dari NASA TAP tidak dapat dibaca untuk {table_name}. Cuplikan jawaban: {text[:300]!r}"
        ) from exc

    if isinstance(payload, list):
        frame = pd.DataFrame(payload)
    elif (
        isinstance(payload, dict)
        and isinstance(payload.get("metadata"), list)
        and isinstance(payload.get("data"), list)
    ):
        names = [item.get("name") for item in payload["metadata"]]
        frame = pd.DataFrame(payload["data"], columns=names)
    elif isinstance(payload, dict):
        try:
            frame = pd.DataFrame(payload)
        except Exception as exc:
            raise RuntimeError(
                f"Susunan data JSON dari NASA TAP tidak sesuai untuk {table_name}."
            ) from exc
    else:
        raise RuntimeError(
            f"Jenis data JSON dari NASA TAP tidak dikenali untuk tabel {table_name}: {type(payload).__name__}"
        )

    if frame.empty and not allow_empty:
        raise RuntimeError(f"NASA TAP tidak menemukan data untuk {table_name}.")

    frame.columns = [str(column).strip() for column in frame.columns]
    return frame, text


def fetch_toi() -> tuple[pd.DataFrame, str]:
    columns = ", ".join(TOI_COLUMNS)
    adql = f"SELECT {columns} FROM {TOI_TABLE}"
    return tap_query(adql, TOI_TABLE)


def fetch_reference() -> tuple[pd.DataFrame, str]:
    columns = ", ".join(REFERENCE_COLUMNS)
    adql = f"SELECT {columns} FROM {REFERENCE_TABLE}"
    return tap_query(adql, REFERENCE_TABLE)


def diagnose_nasa_connectivity() -> dict:
    probe_adql = "SELECT TOP 1 toi FROM toi"
    started = utc_now_iso()
    t0 = time.time()
    try:
        frame, _ = tap_query(probe_adql, "toi (uji koneksi)")
        elapsed = round(time.time() - t0, 3)
        return {
            "ok": True,
            "started_at": started,
            "elapsed_seconds": elapsed,
            "probe_records": int(len(frame)),
            "message": "Layanan data NASA Exoplanet Archive dapat dihubungi.",
        }
    except Exception as exc:
        elapsed = round(time.time() - t0, 3)
        return {
            "ok": False,
            "started_at": started,
            "elapsed_seconds": elapsed,
            "error": str(exc),
            "message": (
                "Layanan data NASA Exoplanet Archive belum dapat dihubungi saat ini. "
                "Gangguan ini biasanya bersifat sementara pada layanan NASA/Cloudflare. "
                "Model yang telah dilatih sebelumnya tetap dapat digunakan."
            ),
        }


def load_manifest() -> dict:
    manifest = read_json_file(MANIFEST_PATH, default=None)
    if not isinstance(manifest, dict) and IS_VERCEL:
        manifest = read_json_file(BUNDLED_MANIFEST_PATH, default={})
    return manifest if isinstance(manifest, dict) else {}


def save_manifest(manifest: dict) -> None:
    atomic_write_text(MANIFEST_PATH, json.dumps(sanitize_json(manifest), indent=2))


def snapshot_prefix(kind: str) -> str:
    return f"{kind}_snapshot_"


def raw_prefix(kind: str) -> str:
    return f"{kind}_raw_"


def save_snapshot(df: pd.DataFrame, kind: str, raw_text: str) -> dict:
    ensure_dirs()
    timestamp = utc_stamp()
    snapshot_name = f"{snapshot_prefix(kind)}{timestamp}.json"
    raw_name = f"{raw_prefix(kind)}{timestamp}.json"
    snapshot_path = os.path.join(DATA_DIR, snapshot_name)
    raw_path = os.path.join(DATA_DIR, raw_name)

    records = df.to_dict(orient="records")
    atomic_write_text(snapshot_path, json.dumps(sanitize_json(records), indent=2))
    atomic_write_text(raw_path, raw_text)

    manifest = load_manifest()
    manifest[kind] = {
        "timestamp": utc_now_iso(),
        "path": snapshot_path,
        "raw_path": raw_path,
        "records": int(len(df)),
    }
    save_manifest(manifest)
    APP_STATE["manifest"] = manifest

    return manifest[kind]


def find_latest_snapshot_path(kind: str) -> str | None:
    prefix = snapshot_prefix(kind)
    roots = [DATA_DIR]
    if IS_VERCEL:
        roots.append(BUNDLED_DATA_DIR)
    candidates = []
    for root in roots:
        if os.path.isdir(root):
            candidates.extend(
                os.path.join(root, filename)
                for filename in os.listdir(root)
                if filename.startswith(prefix) and filename.endswith(".json")
            )
    return sorted(candidates)[-1] if candidates else None


def load_snapshot(kind: str) -> pd.DataFrame | None:
    manifest = load_manifest()
    entry = manifest.get(kind) if isinstance(manifest, dict) else None
    path = entry.get("path") if isinstance(entry, dict) else None
    if path and not os.path.exists(path) and IS_VERCEL:
        bundled_candidate = os.path.join(BUNDLED_DATA_DIR, os.path.basename(path))
        if os.path.exists(bundled_candidate):
            path = bundled_candidate
    if not path or not os.path.exists(path):
        path = find_latest_snapshot_path(kind)
    if not path or not os.path.exists(path):
        return None
    records = read_json_file(path, default=None)
    if not isinstance(records, list) or not records:
        return None
    return pd.DataFrame(records)


# -----------------------------------------------------------------------------

