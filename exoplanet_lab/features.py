"""Catalog cleaning, derived features and physics-based diagnostics."""
from __future__ import annotations

import math

import numpy as np
import pandas as pd

from .config import *
from .common import *

# Data cleaning and physics-based feature engineering
# -----------------------------------------------------------------------------

def build_features(df: pd.DataFrame) -> pd.DataFrame:
    frame = df.copy()

    for column in BASE_FEATURES:
        if column not in frame.columns:
            frame[column] = np.nan
        frame[column] = pd.to_numeric(frame[column], errors="coerce")

    valid_duration = frame["pl_orbper"].gt(0) & frame["pl_trandurh"].notna()
    frame["duration_fraction"] = np.nan
    frame.loc[valid_duration, "duration_fraction"] = (
        frame.loc[valid_duration, "pl_trandurh"]
        / (frame.loc[valid_duration, "pl_orbper"] * 24.0)
    )

    valid_radius = frame["pl_rade"].gt(0) & frame["st_rad"].gt(0)
    frame["radius_ratio_catalog"] = np.nan
    frame.loc[valid_radius, "radius_ratio_catalog"] = (
        (frame.loc[valid_radius, "pl_rade"] * R_EARTH_KM)
        / (frame.loc[valid_radius, "st_rad"] * R_SUN_KM)
    )

    valid_ratio = frame["radius_ratio_catalog"].notna()
    frame["expected_transit_depth_ppm"] = np.nan
    frame.loc[valid_ratio, "expected_transit_depth_ppm"] = (
        frame.loc[valid_ratio, "radius_ratio_catalog"] ** 2 * 1e6
    )

    valid_depth = (
        frame["expected_transit_depth_ppm"].gt(0)
        & frame["pl_trandep"].notna()
    )
    frame["relative_depth_discrepancy"] = np.nan
    frame.loc[valid_depth, "relative_depth_discrepancy"] = (
        (frame.loc[valid_depth, "pl_trandep"] - frame.loc[valid_depth, "expected_transit_depth_ppm"])
        / frame.loc[valid_depth, "expected_transit_depth_ppm"]
    )

    frame = frame.replace([np.inf, -np.inf], np.nan)

    for column in FEATURE_COLUMNS:
        if column not in frame.columns:
            frame[column] = np.nan
        frame[column] = pd.to_numeric(frame[column], errors="coerce")

    return frame


def clean_toi(df: pd.DataFrame) -> pd.DataFrame:
    frame = df.copy()
    frame.columns = [str(column).strip() for column in frame.columns]

    for column in TOI_COLUMNS:
        if column not in frame.columns:
            frame[column] = np.nan

    numeric_columns = [
        column for column in TOI_COLUMNS
        if column not in {"toi", "tid", "tfopwg_disp", "toi_created", "rowupdate"}
    ]
    for column in numeric_columns:
        frame[column] = pd.to_numeric(frame[column], errors="coerce")

    frame["_row_key"] = frame["toi"].astype(str).str.strip()
    missing_toi = frame["toi"].isna() | frame["_row_key"].str.lower().isin({"", "nan", "none", "null"})
    frame.loc[missing_toi, "_row_key"] = "row_" + frame.index[missing_toi].astype(str)
    frame = frame.drop_duplicates(subset=["_row_key"], keep="first").copy()

    for column in ("pl_orbper", "pl_trandurh", "pl_trandep", "pl_rade", "st_rad"):
        if column in frame.columns:
            frame.loc[frame[column] <= 0, column] = np.nan

    disposition = frame["tfopwg_disp"].astype(str).str.strip().str.upper()
    disposition = disposition.replace({"": "UNKNOWN", "NAN": "UNKNOWN", "NONE": "UNKNOWN", "NULL": "UNKNOWN"})
    frame["tfopwg_disp"] = disposition

    frame["target"] = frame["tfopwg_disp"].map(LABEL_MAP)

    tid_string = frame["tid"].astype(str).str.strip()
    missing_tid = frame["tid"].isna() | tid_string.str.lower().isin({"", "nan", "none", "null"})
    frame["group_id"] = tid_string
    frame.loc[missing_tid, "group_id"] = "toi_" + frame.loc[missing_tid, "_row_key"].astype(str)

    frame = build_features(frame)
    return frame


def clean_reference(df: pd.DataFrame) -> pd.DataFrame:
    frame = df.copy()
    frame.columns = [str(column).strip() for column in frame.columns]

    for column in REFERENCE_COLUMNS:
        if column not in frame.columns:
            frame[column] = np.nan

    numeric_columns = [
        "pl_orbper", "pl_orbsmax", "pl_rade", "pl_bmasse",
        "st_teff", "st_rad", "st_mass", "disc_year", "pl_controv_flag",
    ]
    for column in numeric_columns:
        if column in frame.columns:
            frame[column] = pd.to_numeric(frame[column], errors="coerce")

    if "pl_name" in frame.columns:
        frame = frame.drop_duplicates(subset=["pl_name"], keep="first").copy()

    return frame


# -----------------------------------------------------------------------------
# Physics calculations for explainability
# -----------------------------------------------------------------------------

def compute_physics(raw_measurements: dict) -> dict:
    assumptions = [
        "Kedalaman transit dianggap menggunakan satuan ppm, sesuai kolom pl_trandep pada tabel TOI NASA.",
        "Perbandingan jari-jari dari katalog menganggap planet dan bintang berbentuk bola. Perhitungan sederhana ini belum memperhitungkan perbedaan terang pada tepi bintang (limb darkening), lintasan transit yang hanya menyentuh tepi, cahaya dari sumber lain, atau ketidakpastian pengukuran yang saling berkaitan.",
        "Selisih kedalaman transit hanya menjadi petunjuk awal. Nilai ini tidak bisa digunakan sendirian untuk memastikan apakah suatu objek planet atau sinyal positif palsu.",
    ]

    result = {
        "transit_depth_fraction": None,
        "radius_ratio_from_depth": None,
        "radius_ratio_from_catalog": None,
        "expected_depth_ppm": None,
        "relative_depth_discrepancy": None,
        "duration_fraction": None,
        "kepler_calculation": None,
        "planetary_density": None,
        "assumptions": assumptions,
    }

    depth_ppm = safe_float(raw_measurements.get("pl_trandep"))
    if math.isfinite(depth_ppm) and depth_ppm > 0:
        delta = depth_ppm * 1e-6
        result["transit_depth_fraction"] = delta
        result["radius_ratio_from_depth"] = math.sqrt(delta)

    pl_rade = safe_float(raw_measurements.get("pl_rade"))
    st_rad = safe_float(raw_measurements.get("st_rad"))
    if math.isfinite(pl_rade) and pl_rade > 0 and math.isfinite(st_rad) and st_rad > 0:
        ratio = (pl_rade * R_EARTH_KM) / (st_rad * R_SUN_KM)
        result["radius_ratio_from_catalog"] = ratio
        expected_ppm = ratio ** 2 * 1e6
        result["expected_depth_ppm"] = expected_ppm
        if math.isfinite(depth_ppm) and expected_ppm > 0:
            result["relative_depth_discrepancy"] = (depth_ppm - expected_ppm) / expected_ppm

    period_days = safe_float(raw_measurements.get("pl_orbper"))
    duration_hours = safe_float(raw_measurements.get("pl_trandurh"))
    if (
        math.isfinite(period_days) and period_days > 0
        and math.isfinite(duration_hours) and duration_hours > 0
    ):
        result["duration_fraction"] = duration_hours / (period_days * 24.0)

    assumptions.append(
        "Hukum Ketiga Kepler belum dihitung karena data TOI yang digunakan belum menyediakan massa bintang dan massa planet secara bersamaan."
    )
    assumptions.append(
        "Kepadatan planet belum dihitung karena data TOI yang digunakan belum menyediakan pengukuran massa planet yang berdiri sendiri."
    )

    return result


# -----------------------------------------------------------------------------

