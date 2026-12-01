"""Random Forest training, validation, clustering, inference and readiness status."""
from __future__ import annotations

import json
import logging
import math
import os
import uuid

import joblib
import numpy as np
import pandas as pd
from sklearn.cluster import AgglomerativeClustering
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.metrics import (
    accuracy_score, adjusted_rand_score, average_precision_score,
    balanced_accuracy_score, brier_score_loss, confusion_matrix,
    f1_score, normalized_mutual_info_score, precision_score, recall_score,
    roc_auc_score, silhouette_score,
)
from sklearn.model_selection import StratifiedGroupKFold, StratifiedKFold
from sklearn.neighbors import NearestNeighbors
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

from .config import *
from .common import *
from .storage import *
from .nasa import *
from .features import *

logger = logging.getLogger("exoplanet_lab")

# Model training, evaluation, and hierarchical clustering
# -----------------------------------------------------------------------------

def make_pipeline() -> Pipeline:
    return Pipeline(
        steps=[
            (
                "imputer",
                SimpleImputer(
                    strategy="median",
                    add_indicator=True,
                    keep_empty_features=True,
                ),
            ),
            (
                "clf",
                RandomForestClassifier(
                    n_estimators=RF_N_ESTIMATORS,
                    class_weight="balanced_subsample",
                    random_state=42,
                    n_jobs=RF_N_JOBS,
                    min_samples_leaf=2,
                ),
            ),
        ]
    )


def train_model(df: pd.DataFrame, training_snapshot: str) -> tuple[dict, dict]:
    labeled = df[df["target"].notna()].copy()
    if len(labeled) < 100:
        raise ValueError(
            f"Data pelatihan yang sudah memiliki status jelas hanya berjumlah {len(labeled)} baris. "
            "Diperlukan sedikitnya 100 baris berstatus CP/KP/FP/FA yang sudah jelas."
        )

    y = labeled["target"].astype(int).to_numpy()
    if len(np.unique(y)) < 2:
        raise ValueError("Data pelatihan hanya memuat satu kelompok. Model memerlukan contoh planet dan contoh sinyal positif palsu.")

    X = labeled[FEATURE_COLUMNS].astype(float)
    groups = labeled["group_id"].astype(str).to_numpy()

    non_missing = X.notna().sum()
    if (non_missing == 0).any():
        empty_features = non_missing[non_missing == 0].index.tolist()
        raise ValueError(
            "Kolom berikut tidak memiliki satu pun nilai terisi pada data pelatihan: "
            + ", ".join(empty_features)
        )

    class_counts = np.bincount(y, minlength=2)
    if class_counts.min() < 2:
        raise ValueError("Setiap kelompok harus memiliki sedikitnya dua contoh pada data pelatihan.")

    n_groups = len(np.unique(groups))
    fallback_used = False
    cv_strategy = ""

    max_splits = min(5, int(class_counts.min()), n_groups)
    if n_groups >= 2 and max_splits >= 2:
        try:
            cv = StratifiedGroupKFold(n_splits=max_splits, shuffle=True, random_state=42)
            splits = list(cv.split(X, y, groups=groups))
            cv_strategy = (
                f"Pengujian silang berkelompok (StratifiedGroupKFold, {max_splits} bagian) berdasarkan nomor TIC. "
                "Jika nomor TIC kosong, nomor TOI digunakan sebagai pengenal kelompok."
            )
        except Exception:
            fallback_used = True
    else:
        fallback_used = True

    if fallback_used:
        max_splits = min(5, int(class_counts.min()))
        if max_splits < 2:
            raise ValueError("Jumlah contoh atau kelompok bintang induk belum cukup untuk pengujian silang.")
        cv = StratifiedKFold(n_splits=max_splits, shuffle=True, random_state=42)
        splits = list(cv.split(X, y))
        cv_strategy = (
            f"Pengujian silang dengan pembagian acak berstrata (StratifiedKFold, {max_splits} bagian). "
            "Jumlah kelompok bintang induk belum cukup untuk pengujian berkelompok; "
            "data dari bintang yang sama mungkin muncul pada bagian pelatihan dan pengujian sehingga hasilnya dapat tampak lebih baik."
        )

    oof_pred = np.full(len(y), -1, dtype=int)
    oof_proba = np.full(len(y), np.nan, dtype=float)

    for train_index, test_index in splits:
        fold_pipeline = make_pipeline()
        fold_pipeline.fit(X.iloc[train_index], y[train_index])
        oof_pred[test_index] = fold_pipeline.predict(X.iloc[test_index])
        probabilities = fold_pipeline.predict_proba(X.iloc[test_index])
        positive_index = list(fold_pipeline.named_steps["clf"].classes_).index(1)
        oof_proba[test_index] = probabilities[:, positive_index]

    if (oof_pred < 0).any():
        raise RuntimeError("Prediksi pengujian silang belum berhasil dibuat untuk seluruh baris data pelatihan.")

    metrics = {}
    metrics["accuracy"] = float(accuracy_score(y, oof_pred))
    metrics["balanced_accuracy"] = float(balanced_accuracy_score(y, oof_pred))
    metrics["precision"] = float(precision_score(y, oof_pred, zero_division=0))
    metrics["recall"] = float(recall_score(y, oof_pred, zero_division=0))
    metrics["macro_f1"] = float(f1_score(y, oof_pred, average="macro", zero_division=0))
    per_class_f1 = f1_score(y, oof_pred, average=None, labels=[0, 1], zero_division=0)
    metrics["f1_false_positive_like"] = float(per_class_f1[0])
    metrics["f1_planet_like"] = float(per_class_f1[1])

    if len(np.unique(y)) == 2:
        metrics["roc_auc"] = float(roc_auc_score(y, oof_proba))
        metrics["average_precision"] = float(average_precision_score(y, oof_proba))
        metrics["brier_score"] = float(brier_score_loss(y, oof_proba))
    else:
        metrics["roc_auc"] = None
        metrics["average_precision"] = None
        metrics["brier_score"] = None

    matrix = confusion_matrix(y, oof_pred, labels=[0, 1]).tolist()

    final_pipeline = make_pipeline()
    final_pipeline.fit(X, y)

    try:
        feature_names_out = list(final_pipeline.named_steps["imputer"].get_feature_names_out())
    except Exception:
        feature_names_out = list(FEATURE_COLUMNS)

    importances = final_pipeline.named_steps["clf"].feature_importances_
    importance_pairs = sorted(
        zip(feature_names_out, importances),
        key=lambda item: item[1],
        reverse=True,
    )
    feature_importances = [
        {"feature": str(name), "importance": float(value)}
        for name, value in importance_pairs
    ]

    limitations = [
        "Aplikasi ini merupakan purwarupa untuk riset dan pembelajaran, bukan layanan resmi untuk mengonfirmasi penemuan eksoplanet.",
        "Tabel TOI berisi objek menarik yang sudah ditandai oleh misi TESS. Tabel ini tidak mencakup semua bintang yang diamati TESS atau semua kurva cahaya yang belum ditelusuri.",
        "Status contoh pelatihan berasal dari penilaian TFOPWG di Arsip Eksoplanet NASA dan dapat berubah setelah pengamatan lanjutan.",
        "Kandidat berstatus PC dan APC tidak digunakan untuk pelatihan terarah dan tidak otomatis dianggap sebagai planet.",
        "Angka yang kosong diisi menggunakan nilai tengah (median) dari data pelatihan. Ketidakpastian akibat pengisian ini belum ikut dihitung.",
        "Pengujian silang yang dikelompokkan berdasarkan nomor TIC mengurangi kebocoran data dari bintang induk yang sama, tetapi tidak menghilangkan kemiripan fisik antara bintang yang berbeda.",
        "Nilai peluang dari Random Forest merupakan persentase kesepakatan pohon keputusan, bukan peluang posterior Bayesian yang sudah dikalibrasi.",
        "Tingkat pengaruh parameter menggambarkan pola umum model. Nilai ini bukan bukti sebab-akibat dan bukan penjelasan pasti untuk satu objek tertentu.",
        "Pengelompokan hierarkis (hierarchical clustering) hanya mencari kemiripan tanpa menggunakan label. Hasilnya bukan metode konfirmasi planet yang berdiri sendiri.",
        "Perbandingan sederhana antara kedalaman transit dan rasio jari-jari belum memperhitungkan perbedaan terang pada tepi bintang, lintasan transit yang hanya menyentuh tepi, cahaya dari sumber lain, atau ketidakpastian pengukuran yang saling berkaitan.",
        "Kurva cahaya TESS mentah yang belum diperiksa memerlukan proses pengambilan dan pencarian transit tersendiri. Proses tersebut belum termasuk dalam aplikasi klasifikasi tabel TOI ini.",
    ]
    if fallback_used:
        limitations.append(
            "Pengujian silang menggunakan pembagian acak berstrata karena pembagian berdasarkan kelompok bintang induk tidak memungkinkan; "
            "nilai hasil pengujian mungkin tampak lebih baik karena kebocoran data antarcontoh dari bintang induk yang sama."
        )

    model_version = f"rf-{utc_stamp()}"
    training_distribution = {
        "planet_like": int((y == 1).sum()),
        "false_positive_like": int((y == 0).sum()),
    }

    bundle = {
        "pipeline": final_pipeline,
        "feature_columns": list(FEATURE_COLUMNS),
        "feature_names_out": feature_names_out,
        "model_version": model_version,
        "trained_at": utc_now_iso(),
        "training_snapshot": training_snapshot,
        "training_metrics": metrics,
        "confusion_matrix": matrix,
        "feature_importances": feature_importances,
        "training_distribution": training_distribution,
        "n_training_records": int(len(labeled)),
        "n_groups": int(n_groups),
        "cv_strategy": cv_strategy,
        "limitations": limitations,
    }

    metadata = {
        "model_version": model_version,
        "trained_at": bundle["trained_at"],
        "training_snapshot": training_snapshot,
        "n_training_records": int(len(labeled)),
        "n_groups": int(n_groups),
        "cv_strategy": cv_strategy,
        "metrics": metrics,
        "confusion_matrix": matrix,
        "feature_importances": feature_importances,
        "training_distribution": training_distribution,
        "limitations": limitations,
    }

    return bundle, metadata


def train_clustering(df: pd.DataFrame) -> tuple[dict, dict]:
    pool = df[df["target"].notna()].copy()
    if len(pool) < 20:
        raise ValueError("Diperlukan sedikitnya 20 baris data dengan status jelas untuk melakukan pengelompokan hierarkis.")

    if len(pool) > 1500:
        pool = pool.sample(n=1500, random_state=42)

    X = pool[FEATURE_COLUMNS].astype(float)
    imputer = SimpleImputer(strategy="median", keep_empty_features=True)
    X_imputed = imputer.fit_transform(X)

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X_imputed)

    n_clusters = 2
    if len(pool) < n_clusters:
        raise ValueError("Jumlah contoh belum cukup untuk membentuk kelompok sebanyak yang diminta.")

    clusterer = AgglomerativeClustering(n_clusters=n_clusters, linkage="ward")
    cluster_labels = clusterer.fit_predict(X_scaled)

    try:
        silhouette = float(silhouette_score(X_scaled, cluster_labels))
    except Exception:
        silhouette = None

    y_true = pool["target"].astype(int).to_numpy()
    try:
        ari = float(adjusted_rand_score(y_true, cluster_labels))
    except Exception:
        ari = None
    try:
        nmi = float(normalized_mutual_info_score(y_true, cluster_labels))
    except Exception:
        nmi = None

    centroids = np.vstack([
        X_scaled[cluster_labels == cluster_index].mean(axis=0)
        for cluster_index in range(n_clusters)
    ])

    pool_meta = pool.reset_index(drop=True)[["toi", "tid", "tfopwg_disp", "target"]].copy()

    cluster_compositions = {}
    cluster_majority_label = {}
    cluster_population = {}

    for cluster_index in range(n_clusters):
        mask = cluster_labels == cluster_index
        subset = pool_meta.loc[mask]
        cluster_population[str(cluster_index)] = int(mask.sum())
        composition = subset["tfopwg_disp"].fillna("UNKNOWN").value_counts().to_dict()
        cluster_compositions[str(cluster_index)] = {
            str(key): int(value) for key, value in composition.items()
        }
        binary_values = subset["target"].dropna()
        cluster_majority_label[str(cluster_index)] = (
            int(binary_values.mode().iloc[0]) if len(binary_values) else None
        )

    n_neighbors = min(5, len(pool))
    nearest_neighbors = NearestNeighbors(n_neighbors=n_neighbors, metric="euclidean")
    nearest_neighbors.fit(X_scaled)

    clustering = {
        "imputer": imputer,
        "scaler": scaler,
        "centroids": centroids,
        "nn": nearest_neighbors,
        "pool_meta": pool_meta,
        "n_clusters": n_clusters,
        "n_sampled": int(len(pool)),
        "silhouette": silhouette,
        "ari": ari,
        "nmi": nmi,
        "cluster_compositions": cluster_compositions,
        "cluster_majority_label": cluster_majority_label,
        "cluster_population": cluster_population,
    }

    public = {
        "n_clusters": n_clusters,
        "n_sampled": int(len(pool)),
        "silhouette": silhouette,
        "ari": ari,
        "nmi": nmi,
        "cluster_compositions": cluster_compositions,
        "cluster_majority_label": cluster_majority_label,
        "cluster_population": cluster_population,
    }

    return clustering, public


def save_bundle(bundle: dict, metadata: dict) -> None:
    atomic_joblib_dump(bundle, MODEL_PATH)
    atomic_write_text(
        MODEL_METADATA_PATH,
        json.dumps(sanitize_json(metadata), indent=2),
    )


def train_and_build_bundle(toi_clean: pd.DataFrame,
                           ref_clean: pd.DataFrame,
                           training_snapshot: str,
                           progress_cb=None) -> tuple[dict, dict]:
    if progress_cb:
        progress_cb("training",
                    "Melatih model Random Forest (validasi silang)…", 72)
    bundle, metadata = train_model(toi_clean, training_snapshot)

    if progress_cb:
        progress_cb("clustering",
                    "Membangun pengelompokan hierarkis…", 90)
    clustering, clustering_public = train_clustering(toi_clean)

    bundle["clustering"] = clustering
    bundle["clustering_public"] = clustering_public
    metadata["clustering"] = clustering_public

    reference_summary = {}
    if ref_clean is not None and not ref_clean.empty and "discoverymethod" in ref_clean.columns:
        reference_summary = {
            str(key): int(value)
            for key, value in ref_clean["discoverymethod"]
            .fillna("UNKNOWN")
            .value_counts()
            .head(15)
            .to_dict()
            .items()
        }
    metadata["reference_summary"] = reference_summary

    if progress_cb:
        progress_cb("saving", "Menyimpan paket model ke penyimpanan…", 96)
    save_bundle(bundle, metadata)
    return bundle, metadata


# -----------------------------------------------------------------------------
# Inference
# -----------------------------------------------------------------------------

def predict_one(
    bundle: dict,
    raw_base: dict,
    identifier: str | None = None,
    tic_id: str | None = None,
    confidence_threshold: float = DEFAULT_CONFIDENCE_THRESHOLD,
    persist_report: bool = True,
    source: str = "manual",
    append_to_history: bool = True,
    actual_disposition: str | None = None,
) -> dict:
    if bundle is None or "pipeline" not in bundle:
        raise RuntimeError("Model belum tersedia. Ambil data NASA dan latih model terlebih dahulu.")

    threshold = clamp(float(confidence_threshold), 0.50, 0.95)

    input_frame = pd.DataFrame(
        [{column: raw_base.get(column, np.nan) for column in BASE_FEATURES}],
        columns=BASE_FEATURES,
    )
    feature_frame = build_features(input_frame)
    X = feature_frame.reindex(columns=bundle["feature_columns"], fill_value=np.nan).astype(float)

    pipeline = bundle["pipeline"]
    probabilities = pipeline.predict_proba(X)[0]
    classes = list(pipeline.named_steps["clf"].classes_)

    positive_index = classes.index(1) if 1 in classes else None
    negative_index = classes.index(0) if 0 in classes else None
    p_planet = float(probabilities[positive_index]) if positive_index is not None else 0.0
    p_false = float(probabilities[negative_index]) if negative_index is not None else 0.0
    if positive_index is None and negative_index is None:
        raise RuntimeError("Model terlatih tidak memiliki dua kelompok keluaran yang diharapkan (0 dan 1).")

    imputer = pipeline.named_steps["imputer"]
    X_transformed = imputer.transform(X)

    tree_votes = [
        int(tree.predict(X_transformed)[0])
        for tree in pipeline.named_steps["clf"].estimators_
    ]
    total_trees = len(tree_votes)
    votes_planet = int(sum(tree_votes))
    votes_false = total_trees - votes_planet
    vote_fraction_planet = votes_planet / total_trees if total_trees else 0.0

    review_reason = None
    prediction = "requires_review"

    if abs(vote_fraction_planet - p_planet) > 0.20:
        prediction = "requires_review"
        review_reason = (
            "Jumlah suara pohon keputusan dan perkiraan peluang gabungan berbeda lebih dari 0,20. "
            "Hasil model untuk objek ini belum cukup selaras."
        )
    elif p_planet >= threshold:
        prediction = "planet_like"
    elif p_false >= threshold:
        prediction = "false_positive_like"
    else:
        review_reason = "Belum ada kelompok yang mencapai ambang keyakinan yang ditentukan."

    missing_features = [
        column for column in bundle["feature_columns"]
        if pd.isna(X.iloc[0][column])
    ]
    imputed_values = {}
    for column in missing_features:
        if column in list(imputer.feature_names_in_):
            index = list(imputer.feature_names_in_).index(column)
            statistic = imputer.statistics_[index]
            imputed_values[column] = float(statistic) if math.isfinite(float(statistic)) else None
        else:
            imputed_values[column] = None

    hierarchical_analysis = {
        "nearest_cluster": None,
        "cluster_population": None,
        "cluster_label_composition": {},
        "cluster_majority_binary_label": None,
        "consistency_warning": None,
    }
    similar_objects = []

    clustering = bundle.get("clustering")
    if clustering:
        try:
            X_h_imputed = clustering["imputer"].transform(X)
            X_h_scaled = clustering["scaler"].transform(X_h_imputed)
            distances = np.linalg.norm(clustering["centroids"] - X_h_scaled, axis=1)
            nearest_cluster = int(np.argmin(distances))
            cluster_key = str(nearest_cluster)
            majority_label = clustering["cluster_majority_label"].get(cluster_key)

            hierarchical_analysis = {
                "nearest_cluster": nearest_cluster,
                "cluster_population": clustering["cluster_population"].get(cluster_key),
                "cluster_label_composition": clustering["cluster_compositions"].get(cluster_key, {}),
                "cluster_majority_binary_label": majority_label,
                "consistency_warning": None,
            }

            predicted_binary = 1 if prediction == "planet_like" else (0 if prediction == "false_positive_like" else None)
            if predicted_binary is not None and majority_label is not None and predicted_binary != majority_label:
                warning = (
                    "Klaster hierarkis terdekat didominasi oleh kelompok status yang berbeda. "
                    "Ini merupakan peringatan kemiripan, bukan pengganti otomatis atas prediksi Random Forest."
                )
                hierarchical_analysis["consistency_warning"] = warning

            nn_distances, nn_indices = clustering["nn"].kneighbors(
                X_h_scaled,
                n_neighbors=min(5, len(clustering["pool_meta"])),
            )
            for distance, index in zip(nn_distances[0], nn_indices[0]):
                row = clustering["pool_meta"].iloc[int(index)]
                similar_objects.append(
                    {
                        "toi": safe_str(row.get("toi")),
                        "tic_id": safe_int(row.get("tid")),
                        "disposition": safe_str(row.get("tfopwg_disp")) or "UNKNOWN",
                        "binary_label": int(row["target"]) if pd.notna(row.get("target")) else None,
                        "standardized_distance": float(distance),
                    }
                )
        except Exception as exc:
            hierarchical_analysis["consistency_warning"] = f"Perbandingan kelompok berdasarkan kemiripan belum dapat diselesaikan: {exc}"

    physics = compute_physics(raw_base)

    report_id = uuid.uuid4().hex
    object_identifier = identifier or f"UNLABELED-{report_id[:8]}"

    report = {
        "object": {
            "identifier": object_identifier,
            "tic_id": tic_id,
            "analysis_timestamp": utc_now_iso(),
        },
        "model": {
            "name": "RandomForestClassifier",
            "version": bundle.get("model_version"),
            "training_snapshot": bundle.get("training_snapshot"),
            "prediction": prediction,
            "confidence_threshold": threshold,
            "review_reason": review_reason,
            "probability_estimates": {
                "planet_like": p_planet,
                "false_positive_like": p_false,
            },
            "tree_votes": {
                "planet_like": votes_planet,
                "false_positive_like": votes_false,
                "total_trees": total_trees,
            },
            "global_feature_importance": bundle.get("feature_importances", [])[:10],
        },
        "input_measurements": {
            column: {
                "value": float(raw_base[column]) if column in raw_base and math.isfinite(safe_float(raw_base[column])) else None,
                "unit": UNIT_MAP.get(column),
            }
            for column in BASE_FEATURES
        },
        "preprocessing": {
            "missing_features": missing_features,
            "imputation_method": "median",
            "imputed_values": imputed_values,
            "feature_schema": bundle.get("feature_columns", []),
        },
        "physics": physics,
        "hierarchical_analysis": hierarchical_analysis,
        "similar_archived_objects": similar_objects,
        "training_evaluation": {
            "cv_strategy": bundle.get("cv_strategy"),
            "n_training_records": bundle.get("n_training_records"),
            "n_groups": bundle.get("n_groups"),
            "metrics": bundle.get("training_metrics", {}),
            "confusion_matrix": bundle.get("confusion_matrix"),
        },
        "scientific_limitations": bundle.get("limitations", []),
        "report_id": report_id,
    }

    if persist_report:
        report["download_url"] = save_report_file(report)
    else:
        report["download_url"] = None

    if append_to_history:
        try:
            append_history_rows([build_history_row(report, source, actual_disposition)])
        except Exception as exc:
            logger.warning("History append failed: %s", exc)

    return sanitize_json(report)


# -----------------------------------------------------------------------------
# Status construction
# -----------------------------------------------------------------------------

def build_status() -> dict:
    toi_clean = APP_STATE.get("toi_clean")
    ref_clean = APP_STATE.get("ref_clean")
    bundle = APP_STATE.get("bundle")
    manifest = APP_STATE.get("manifest") or {}

    archive = {
        "toi_records": int(len(toi_clean)) if toi_clean is not None else 0,
        "reference_records": int(len(ref_clean)) if ref_clean is not None else 0,
        "toi_snapshot_time": manifest.get("toi", {}).get("timestamp") if isinstance(manifest.get("toi"), dict) else None,
        "reference_snapshot_time": manifest.get("pscomppars", {}).get("timestamp") if isinstance(manifest.get("pscomppars"), dict) else None,
        "last_refresh_attempt": APP_STATE.get("last_refresh_attempt"),
        "last_refresh_success": APP_STATE.get("last_refresh_success"),
        "last_error": APP_STATE.get("last_error"),
        "last_diagnostic": APP_STATE.get("last_diagnostic"),
        "history_count": history_row_count(),
    }

    dataset = {
        "original_disposition_counts": {},
        "binary_training_counts": {"planet_like": 0, "false_positive_like": 0},
        "excluded_counts": {"PC": 0, "APC": 0, "UNKNOWN": 0},
        "n_features": len(FEATURE_COLUMNS),
        "feature_columns": list(FEATURE_COLUMNS),
    }

    if toi_clean is not None and not toi_clean.empty:
        disposition_counts = toi_clean["tfopwg_disp"].fillna("UNKNOWN").value_counts().to_dict()
        dataset["original_disposition_counts"] = {
            str(key): int(value) for key, value in disposition_counts.items()
        }

        target_counts = toi_clean["target"].value_counts(dropna=True)
        dataset["binary_training_counts"] = {
            "planet_like": int(target_counts.get(1, 0)),
            "false_positive_like": int(target_counts.get(0, 0)),
        }

        excluded = toi_clean[toi_clean["target"].isna()]
        excluded_counts = excluded["tfopwg_disp"].fillna("UNKNOWN").value_counts().to_dict()
        dataset["excluded_counts"] = {
            "PC": int(excluded_counts.get("PC", 0)),
            "APC": int(excluded_counts.get("APC", 0)),
            "UNKNOWN": int(excluded_counts.get("UNKNOWN", 0)),
        }

    reference = {"discovery_methods": {}}
    if ref_clean is not None and not ref_clean.empty and "discoverymethod" in ref_clean.columns:
        reference["discovery_methods"] = {
            str(key): int(value)
            for key, value in ref_clean["discoverymethod"]
            .fillna("UNKNOWN")
            .value_counts()
            .head(10)
            .to_dict()
            .items()
        }

    model = {
        "trained": bundle is not None,
        "model_version": bundle.get("model_version") if bundle else None,
        "trained_at": bundle.get("trained_at") if bundle else None,
        "training_snapshot": bundle.get("training_snapshot") if bundle else None,
        "metrics": bundle.get("training_metrics", {}) if bundle else {},
        "confusion_matrix": bundle.get("confusion_matrix") if bundle else None,
        "feature_importances": bundle.get("feature_importances", [])[:15] if bundle else [],
        "cv_strategy": bundle.get("cv_strategy") if bundle else None,
        "n_training_records": bundle.get("n_training_records") if bundle else 0,
        "n_groups": bundle.get("n_groups") if bundle else 0,
        "training_distribution": bundle.get("training_distribution", {}) if bundle else {},
    }

    clustering = bundle.get("clustering_public", {}) if bundle else {}

    return {
        "archive": archive,
        "dataset": dataset,
        "reference": reference,
        "model": model,
        "clustering": clustering,
        "server_time": utc_now_iso(),
    }


# -----------------------------------------------------------------------------

def initialize() -> None:
    ensure_dirs()

    try:
        APP_STATE["manifest"] = load_manifest()
    except Exception as exc:
        APP_STATE["last_error"] = f"Gagal memuat daftar data tersimpan: {exc}"

    try:
        toi_snapshot = load_snapshot("toi")
        if toi_snapshot is not None:
            APP_STATE["toi_raw"] = toi_snapshot
            APP_STATE["toi_clean"] = clean_toi(toi_snapshot)
    except Exception as exc:
        APP_STATE["last_error"] = f"Gagal memuat salinan data TOI: {exc}"

    try:
        reference_snapshot = load_snapshot("pscomppars")
        if reference_snapshot is not None:
            APP_STATE["ref_raw"] = reference_snapshot
            APP_STATE["ref_clean"] = clean_reference(reference_snapshot)
    except Exception as exc:
        APP_STATE["last_error"] = f"Gagal memuat salinan data pembanding: {exc}"

    try:
        model_candidates = [MODEL_PATH]
        if IS_VERCEL:
            model_candidates.append(BUNDLED_MODEL_PATH)
        model_path = next((path for path in model_candidates if os.path.exists(path)), None)
        if model_path:
            bundle = joblib.load(model_path)
            if isinstance(bundle, dict) and bundle.get("feature_columns") == FEATURE_COLUMNS:
                APP_STATE["bundle"] = bundle
            else:
                APP_STATE["last_error"] = (
                    "Model tersimpan ditemukan, tetapi susunan parameternya tidak cocok dengan versi aplikasi ini. "
                    "Silakan ambil data NASA dan latih ulang model."
                )
    except Exception as exc:
        APP_STATE["last_error"] = f"Gagal memuat model tersimpan: {exc}"


# -----------------------------------------------------------------------------
