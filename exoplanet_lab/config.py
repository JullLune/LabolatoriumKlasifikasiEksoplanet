"""Application configuration and process-local state."""
from __future__ import annotations

import os
import threading

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IS_VERCEL = os.getenv("VERCEL", "").lower() in {"1", "true", "yes"}
BUNDLED_DATA_DIR = os.path.join(BASE_DIR, "data")
BUNDLED_MODEL_DIR = os.path.join(BASE_DIR, "models")
BUNDLED_MODEL_PATH = os.path.join(BUNDLED_MODEL_DIR, "model_bundle.joblib")
BUNDLED_MANIFEST_PATH = os.path.join(BUNDLED_DATA_DIR, "manifest.json")

# Vercel's deployment filesystem is read-only. Runtime writes are redirected to /tmp.
_default_storage_root = "/tmp/exoplanet-lab" if IS_VERCEL else BASE_DIR
STORAGE_ROOT = os.path.abspath(os.getenv("EXOPLANET_STORAGE_DIR", _default_storage_root))
DATA_DIR = os.path.join(STORAGE_ROOT, "data")
MODEL_DIR = os.path.join(STORAGE_ROOT, "models")
REPORT_DIR = os.path.join(STORAGE_ROOT, "reports")

MODEL_PATH = os.path.join(MODEL_DIR, "model_bundle.joblib")
MODEL_METADATA_PATH = os.path.join(MODEL_DIR, "model_metadata.json")
MANIFEST_PATH = os.path.join(DATA_DIR, "manifest.json")
HISTORY_PATH = os.path.join(DATA_DIR, "history.csv")
SHARES_PATH = os.path.join(DATA_DIR, "shared_planets.json")

HISTORY_COLUMNS = [
    "timestamp", "report_id", "identifier", "tic_id", "source",
    "pl_orbper", "pl_trandurh", "pl_trandep", "pl_rade", "pl_insol", "pl_eqt",
    "st_tmag", "st_dist", "st_teff", "st_logg", "st_rad",
    "prediction", "prob_planet_like", "prob_false_positive_like",
    "tree_votes_planet", "tree_votes_false", "nearest_cluster",
    "actual_disposition", "notes",
]

TAP_URL = "https://exoplanetarchive.ipac.caltech.edu/TAP/sync"
TOI_TABLE = "toi"
REFERENCE_TABLE = "pscomppars"
TOI_COLUMNS = [
    "toi", "tid", "tfopwg_disp", "pl_orbper", "pl_trandurh", "pl_trandep",
    "pl_rade", "pl_insol", "pl_eqt", "st_tmag", "st_dist", "st_teff",
    "st_logg", "st_rad", "toi_created", "rowupdate",
]
REFERENCE_COLUMNS = [
    "pl_name", "hostname", "pl_orbper", "pl_orbsmax", "pl_rade", "pl_bmasse",
    "st_teff", "st_rad", "st_mass", "discoverymethod", "disc_year", "pl_controv_flag",
]
BASE_FEATURES = [
    "pl_orbper", "pl_trandurh", "pl_trandep", "pl_rade", "pl_insol", "pl_eqt",
    "st_tmag", "st_dist", "st_teff", "st_logg", "st_rad",
]
DERIVED_FEATURES = [
    "duration_fraction", "radius_ratio_catalog", "expected_transit_depth_ppm",
    "relative_depth_discrepancy",
]
FEATURE_COLUMNS = BASE_FEATURES + DERIVED_FEATURES
LABEL_MAP = {"CP": 1, "KP": 1, "FP": 0, "FA": 0}
EXCLUDED_DISPOSITIONS = {"PC", "APC"}
R_EARTH_KM = 6371.0
R_SUN_KM = 695700.0
POSITIVE_FIELDS = {
    "pl_orbper", "pl_trandurh", "pl_trandep", "pl_rade", "pl_insol", "pl_eqt",
    "st_dist", "st_teff", "st_rad",
}
UNIT_MAP = {
    "pl_orbper": "hari", "pl_trandurh": "jam", "pl_trandep": "ppm",
    "pl_rade": "kali jari-jari Bumi", "pl_insol": "kali energi cahaya yang diterima Bumi", "pl_eqt": "K",
    "st_tmag": "magnitudo", "st_dist": "parsek", "st_teff": "K",
    "st_logg": "log10(cm/s²)", "st_rad": "kali jari-jari Matahari",
}
DEFAULT_CONFIDENCE_THRESHOLD = 0.60
MAX_CSV_ROWS = 500
MAX_TIC_LOOKUP = 500
REQUEST_TIMEOUT = (8, 55) if IS_VERCEL else (30, 180)
TAP_MAX_ATTEMPTS = int(os.getenv("TAP_MAX_ATTEMPTS", "2" if IS_VERCEL else "3"))
TAP_BACKOFF_BASE = float(os.getenv("TAP_BACKOFF_BASE", "1.5" if IS_VERCEL else "3.0"))
CLOUDFLARE_TRANSIENT_CODES = {520, 521, 522, 523, 524, 525, 526}
USER_AGENT = (
    "ExoplanetClassifierResearchPrototype/2.0 "
    "(Python requests; academic use; NASA Exoplanet Archive TAP)"
)
RF_N_ESTIMATORS = int(os.getenv("RF_N_ESTIMATORS", "400"))
RF_N_JOBS = int(os.getenv("RF_N_JOBS", "1" if IS_VERCEL else "-1"))

HISTORY_LOCK = threading.Lock()
SHARES_LOCK = threading.Lock()
REFRESH_LOCK = threading.Lock()
REFRESH_PROGRESS_LOCK = threading.Lock()
APP_STATE = {
    "toi_raw": None, "ref_raw": None, "toi_clean": None, "ref_clean": None,
    "bundle": None, "manifest": {}, "last_refresh_attempt": None,
    "last_refresh_success": None, "last_error": None, "last_diagnostic": None,
}
REFRESH_PROGRESS = {
    "active": False, "stage": None, "message": "", "percent": 0,
    "started_at": None, "finished_at": None, "error": None, "ok": None,
}
