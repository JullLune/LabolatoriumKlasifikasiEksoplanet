"""HTTP routes for the Exoplanet Lab Flask application."""
from __future__ import annotations

import json
import os
import re
import traceback
import uuid

from flask import Blueprint, current_app, render_template, request, send_file

from .config import *
from .services import *

bp = Blueprint("main", __name__)

# Flask routes
# -----------------------------------------------------------------------------

@bp.route("/")
def index():
    return render_template(
        "index.html",
        og_tags="",
        initial_share_json="null",
    )


@bp.route("/share/<share_id>", methods=["GET"])
def shared_planet_view(share_id: str):
    record = find_share_record(share_id)
    if record is None:
        return render_template(
            "index.html",
            og_tags="",
            initial_share_json=safe_embed_json({"not_found": True, "share_id": share_id}),
        )
    return render_template(
        "index.html",
        og_tags=build_og_tags(record),
        initial_share_json=safe_embed_json(record),
    )


@bp.route("/api/share", methods=["POST"])
def api_create_share():
    try:
        payload = request.get_json(silent=True) or {}
        record = build_share_record(payload)
        existing_id = sanitize_share_id(safe_str(payload.get("share_id")) or "")
        share_id = existing_id or uuid.uuid4().hex[:10]
        record["share_id"] = share_id

        with SHARES_LOCK:
            shares = load_shares()
            # Keep store tidy (cap at 2000 most recent shared cards)
            if len(shares) >= 2000 and share_id not in shares:
                oldest_key = next(iter(shares))
                shares.pop(oldest_key, None)
            shares[share_id] = record
            save_shares(shares)

        base_url = request.host_url.rstrip("/")
        tic_q = f"?tic={record['tic_id']}" if record.get("tic_id") else ""
        share_path = f"/share/{share_id}{tic_q}"
        return json_response(
            {
                "share_id": share_id,
                "share_path": share_path,
                "share_url": f"{base_url}{share_path}",
                "api_url": f"/api/share/{share_id}",
                "planet": record,
            }
        )
    except Exception as exc:
        current_app.logger.exception("Share creation failed")
        return json_error(f"Gagal membuat tautan berbagi planet: {exc}", status=500)


@bp.route("/api/share/<share_id>", methods=["GET"])
def api_get_share(share_id: str):
    record = find_share_record(share_id)
    if record is None:
        return json_error("Tautan planet tidak ditemukan atau sudah tidak tersedia.", status=404)
    return json_response({"share": record})


@bp.route("/api/status", methods=["GET"])
def api_status():
    return json_response(build_status())


@bp.route("/api/diagnose", methods=["POST", "GET"])
def api_diagnose():
    diagnostic = diagnose_nasa_connectivity()
    APP_STATE["last_diagnostic"] = diagnostic
    status = 200 if diagnostic.get("ok") else 503
    return json_response(diagnostic, status=status)


@bp.route("/api/lookup_tic", methods=["POST"])
def api_lookup_tic():
    try:
        payload = request.get_json(silent=True) or {}
        raw_ids = payload.get("tic_ids")
        if isinstance(raw_ids, str):
            tic_ids = re.split(r"[,\s]+", raw_ids.strip())
        elif isinstance(raw_ids, list):
            tic_ids = [str(x) for x in raw_ids]
        else:
            return json_error("Permintaan harus menyertakan 'tic_ids' sebagai daftar nomor atau teks yang dipisahkan koma/spasi.", status=400)

        tic_ids = [t.strip() for t in tic_ids if t and t.strip()]
        if not tic_ids:
            return json_error("Belum ada nomor TIC yang dimasukkan.", status=400)
        if len(tic_ids) > MAX_TIC_LOOKUP:
            return json_error(f"Maksimal {MAX_TIC_LOOKUP} nomor TIC dapat dicari dalam satu permintaan.", status=400)

        result = lookup_tic_ids(tic_ids)
        return json_response(result)
    except Exception as exc:
        current_app.logger.exception("TIC lookup failed")
        return json_error(f"Pencarian nomor TIC gagal: {exc}", status=500, detail=traceback.format_exc())


@bp.route("/api/history", methods=["GET"])
def api_history():
    try:
        try:
            limit = int(request.args.get("limit", 100))
            offset = int(request.args.get("offset", 0))
        except (TypeError, ValueError):
            return json_error("Nilai batas dan posisi awal harus berupa bilangan bulat.", status=400)
        limit = max(1, min(limit, 1000))
        offset = max(0, offset)

        df = load_history()
        total = int(len(df))
        if total == 0:
            return json_response({"total": 0, "offset": offset, "limit": limit, "rows": []})

        df = df.iloc[::-1].reset_index(drop=True)
        subset = df.iloc[offset:offset + limit]
        rows = subset.replace({np.nan: None}).to_dict(orient="records")
        return json_response({
            "total": total, "offset": offset, "limit": limit,
            "rows": sanitize_json(rows),
        })
    except Exception as exc:
        current_app.logger.exception("History fetch failed")
        return json_error(f"Gagal memuat riwayat analisis: {exc}", status=500)


@bp.route("/api/history/download", methods=["GET"])
def api_history_download():
    if not os.path.exists(HISTORY_PATH):
        return json_error("Belum ada riwayat analisis.", status=404)
    return send_file(
        HISTORY_PATH, as_attachment=True,
        download_name="riwayat_klasifikasi_eksoplanet.csv",
        mimetype="text/csv",
    )


@bp.route("/api/history/clear", methods=["POST"])
def api_history_clear():
    try:
        payload = request.get_json(silent=True) or {}
        if payload.get("confirm") != "yes":
            return json_error(
                "Penghapusan riwayat memerlukan konfirmasi. Sertakan {\"confirm\": \"yes\"} pada isi permintaan.",
                status=400,
            )
        with HISTORY_LOCK:
            if os.path.exists(HISTORY_PATH):
                os.remove(HISTORY_PATH)
        return json_response({"message": "Riwayat analisis berhasil dihapus."})
    except Exception as exc:
        current_app.logger.exception("History clear failed")
        return json_error(f"Gagal menghapus riwayat analisis: {exc}", status=500)


@bp.route("/api/refresh", methods=["POST"])
def api_refresh():
    if not REFRESH_LOCK.acquire(blocking=False):
        return json_error("Pengambilan data NASA atau pelatihan model sedang berlangsung.", status=409)

    with REFRESH_PROGRESS_LOCK:
        REFRESH_PROGRESS.update({
            "active": True, "stage": "start",
            "message": "Memulai proses pembaruan…", "percent": 2,
            "started_at": utc_now_iso(), "finished_at": None,
            "error": None, "ok": None,
        })

    APP_STATE["last_refresh_attempt"] = utc_now_iso()
    APP_STATE["last_refresh_success"] = False
    APP_STATE["last_error"] = None

    previous_state = {
        "toi_raw": APP_STATE.get("toi_raw"),
        "ref_raw": APP_STATE.get("ref_raw"),
        "toi_clean": APP_STATE.get("toi_clean"),
        "ref_clean": APP_STATE.get("ref_clean"),
        "bundle": APP_STATE.get("bundle"),
    }

    try:
        set_refresh_progress("toi",
            "Mengambil data TOI dari NASA Exoplanet Archive…", 8)
        toi_raw, toi_text = fetch_toi()

        set_refresh_progress("reference",
            "Mengambil data referensi planet terkonfirmasi…", 40)
        ref_raw, ref_text = fetch_reference()

        set_refresh_progress("snapshots",
            "Menyimpan snapshot data NASA…", 55)
        toi_meta = save_snapshot(toi_raw, "toi", toi_text)
        ref_meta = save_snapshot(ref_raw, "pscomppars", ref_text)

        set_refresh_progress("cleaning",
            "Membersihkan dan menyiapkan dataset…", 62)
        toi_clean = clean_toi(toi_raw)
        ref_clean = clean_reference(ref_raw)

        bundle, metadata = train_and_build_bundle(
            toi_clean, ref_clean,
            training_snapshot=toi_meta["timestamp"],
            progress_cb=set_refresh_progress,
        )

        APP_STATE["toi_raw"] = toi_raw
        APP_STATE["ref_raw"] = ref_raw
        APP_STATE["toi_clean"] = toi_clean
        APP_STATE["ref_clean"] = ref_clean
        APP_STATE["bundle"] = bundle
        APP_STATE["last_refresh_success"] = True

        set_refresh_progress("done", "Selesai. Model siap digunakan.",
                             100, active=False, ok=True, finished=True)

        return json_response(
            {
                "message": "Data NASA berhasil diperbarui dan model berhasil dilatih.",
                "toi_snapshot": toi_meta,
                "reference_snapshot": ref_meta,
                "status": build_status(),
            }
        )
    except Exception as exc:
        for key, value in previous_state.items():
            APP_STATE[key] = value
        APP_STATE["last_refresh_success"] = False
        APP_STATE["last_error"] = str(exc)
        current_app.logger.exception("Refresh/training failed")

        set_refresh_progress(
            message=f"Pembaruan data gagal: {exc}",
            active=False, ok=False, error=str(exc), finished=True,
        )
        return json_error(
            f"Pembaruan data NASA atau pelatihan model gagal: {exc}",
            status=500,
            detail=traceback.format_exc(),
        )
    finally:
        REFRESH_LOCK.release()


@bp.route("/api/refresh/progress", methods=["GET"])
def api_refresh_progress():
    with REFRESH_PROGRESS_LOCK:
        snapshot = dict(REFRESH_PROGRESS)
    return json_response(snapshot)


@bp.route("/api/predict", methods=["POST"])
def api_predict():
    try:
        payload = request.get_json(silent=True) or {}
        bundle = APP_STATE.get("bundle")
        if bundle is None:
            return json_error(
                "Model belum dilatih. Buka Beranda Arsip, lalu pilih Perbarui Data NASA untuk mengambil data dan melatih model terlebih dahulu.",
                status=400,
            )

        raw_base = {}
        for column in BASE_FEATURES:
            raw_base[column] = parse_optional_float(payload.get(column), column)
            if column in POSITIVE_FIELDS and math.isfinite(raw_base[column]) and raw_base[column] <= 0:
                raise ValueError(f"Nilai {column} harus lebih besar dari 0 jika diisi.")

        if all(pd.isna(value) for value in raw_base.values()):
            return json_error("Masukkan setidaknya satu parameter pengukuran fisik untuk menjalankan analisis.", status=400)

        threshold = parse_optional_float(
            payload.get("confidence_threshold", DEFAULT_CONFIDENCE_THRESHOLD),
            "confidence_threshold",
        )
        if not math.isfinite(threshold):
            threshold = DEFAULT_CONFIDENCE_THRESHOLD
        threshold = clamp(threshold, 0.50, 0.95)

        identifier = safe_str(payload.get("object_id")) or safe_str(payload.get("identifier"))
        tic_id = safe_str(payload.get("tic_id"))
        actual_disposition = safe_str(payload.get("actual_disposition"))
        source = safe_str(payload.get("source")) or "manual"

        report = predict_one(
            bundle=bundle,
            raw_base=raw_base,
            identifier=identifier,
            tic_id=tic_id,
            confidence_threshold=threshold,
            persist_report=True,
            source=source,
            append_to_history=True,
            actual_disposition=actual_disposition,
        )

        return json_response({"report": report})
    except ValueError as exc:
        return json_error(str(exc), status=400)
    except Exception as exc:
        current_app.logger.exception("Prediction failed")
        return json_error(f"Analisis kandidat gagal: {exc}", status=500, detail=traceback.format_exc())


@bp.route("/api/predict_csv", methods=["POST"])
def api_predict_csv():
    try:
        bundle = APP_STATE.get("bundle")
        if bundle is None:
            return json_error(
                "Model belum dilatih. Perbarui data NASA dan latih model terlebih dahulu.",
                status=400,
            )

        uploaded = request.files.get("file")
        if uploaded is None:
            return json_error("Berkas CSV belum dipilih atau belum berhasil diunggah.", status=400)

        try:
            frame = pd.read_csv(uploaded)
        except Exception as exc:
            return json_error(f"Berkas CSV tidak dapat dibaca: {exc}", status=400)

        if frame.empty:
            return json_error("Berkas CSV tidak berisi baris data.", status=400)

        if len(frame) > MAX_CSV_ROWS:
            return json_error(
                f"Berkas CSV berisi {len(frame)} baris; batas maksimum adalah {MAX_CSV_ROWS} baris.",
                status=400,
            )

        frame.columns = [str(column).strip() for column in frame.columns]

        if "sy_dist" in frame.columns and "st_dist" not in frame.columns:
            frame = frame.rename(columns={"sy_dist": "st_dist"})
        if "tic_id" in frame.columns and "tid" not in frame.columns:
            frame = frame.rename(columns={"tic_id": "tid"})
        if "toi_id" in frame.columns and "toi" not in frame.columns:
            frame = frame.rename(columns={"toi_id": "toi"})

        recognized_measurements = set(frame.columns) & set(BASE_FEATURES)
        if not recognized_measurements:
            return json_error(
                "CSV harus memiliki setidaknya satu kolom parameter pengukuran yang dikenali, misalnya pl_orbper atau pl_trandep. "
                "Kolom status katalog tidak wajib dan tidak digunakan untuk prediksi.",
                status=400,
            )

        for column in BASE_FEATURES:
            if column in frame.columns:
                frame[column] = pd.to_numeric(frame[column], errors="coerce")

        for column in POSITIVE_FIELDS:
            if column in frame.columns:
                frame.loc[frame[column] <= 0, column] = np.nan

        threshold = parse_optional_float(
            request.form.get("confidence_threshold", DEFAULT_CONFIDENCE_THRESHOLD),
            "confidence_threshold",
        )
        if not math.isfinite(threshold):
            threshold = DEFAULT_CONFIDENCE_THRESHOLD
        threshold = clamp(threshold, 0.50, 0.95)

        output_rows = []
        preview = []
        history_rows = []
        skipped = 0
        errors = []

        for row_index, row in frame.iterrows():
            raw_base = {column: safe_float(row.get(column, np.nan)) for column in BASE_FEATURES}
            if all(pd.isna(value) for value in raw_base.values()):
                skipped += 1
                continue

            identifier = safe_str(row.get("object_id")) or safe_str(row.get("toi")) or f"row_{row_index}"
            tic_id = safe_str(row.get("tic_id")) or safe_str(row.get("tid"))
            actual_disp = safe_str(row.get("actual_disposition")) or safe_str(row.get("tfopwg_disp"))

            try:
                report = predict_one(
                    bundle=bundle,
                    raw_base=raw_base,
                    identifier=identifier,
                    tic_id=tic_id,
                    confidence_threshold=threshold,
                    persist_report=True,
                    source="csv",
                    append_to_history=False,
                    actual_disposition=actual_disp,
                )
                model = report["model"]
                output_rows.append({
                    "input_row": int(row_index),
                    "identifier": identifier,
                    "tic_id": tic_id,
                    "prediction": model["prediction"],
                    "probability_planet_like": model["probability_estimates"]["planet_like"],
                    "probability_false_positive_like": model["probability_estimates"]["false_positive_like"],
                    "tree_votes_planet_like": model["tree_votes"]["planet_like"],
                    "tree_votes_false_positive_like": model["tree_votes"]["false_positive_like"],
                    "total_trees": model["tree_votes"]["total_trees"],
                    "nearest_cluster": report["hierarchical_analysis"]["nearest_cluster"],
                    "consistency_warning": report["hierarchical_analysis"]["consistency_warning"],
                    "review_reason": model.get("review_reason"),
                    "report_id": report["report_id"],
                })
                history_rows.append(build_history_row(report, "csv", actual_disp))
                if len(preview) < 50:
                    preview.append(output_rows[-1])
            except Exception as exc:
                errors.append({"row": int(row_index), "error": str(exc)})

        if not output_rows:
            return json_error(
                "Tidak ada baris CSV yang memiliki parameter pengukuran yang cukup untuk dianalisis.",
                status=400,
            )

        try:
            append_history_rows(history_rows)
        except Exception as exc:
            current_app.logger.warning("Batch history append failed: %s", exc)

        csv_id = uuid.uuid4().hex
        csv_path = os.path.join(REPORT_DIR, f"{csv_id}.csv")
        tmp_path = f"{csv_path}.tmp"
        pd.DataFrame(output_rows).to_csv(tmp_path, index=False)
        os.replace(tmp_path, csv_path)

        return json_response(
            {
                "n_rows": int(len(frame)),
                "n_processed": len(output_rows),
                "n_skipped": skipped,
                "n_errors": len(errors),
                "preview": preview,
                "errors": errors[:20],
                "download_url": f"/api/download-csv?csv_id={csv_id}",
            }
        )
    except Exception as exc:
        current_app.logger.exception("CSV prediction failed")
        return json_error(f"Analisis berkas CSV gagal: {exc}", status=500, detail=traceback.format_exc())


@bp.route("/api/model-report", methods=["GET"])
def api_model_report():
    bundle = APP_STATE.get("bundle")
    if bundle is None:
        return json_error("Laporan pengujian model belum tersedia.", status=404)

    metadata = read_json_file(MODEL_METADATA_PATH, default=None)
    if metadata is None:
        metadata = {
            "model_version": bundle.get("model_version"),
            "trained_at": bundle.get("trained_at"),
            "training_snapshot": bundle.get("training_snapshot"),
            "n_training_records": bundle.get("n_training_records"),
            "n_groups": bundle.get("n_groups"),
            "cv_strategy": bundle.get("cv_strategy"),
            "metrics": bundle.get("training_metrics"),
            "confusion_matrix": bundle.get("confusion_matrix"),
            "feature_importances": bundle.get("feature_importances"),
            "training_distribution": bundle.get("training_distribution"),
            "clustering": bundle.get("clustering_public"),
            "limitations": bundle.get("limitations"),
        }

    return json_response({"metadata": metadata})


@bp.route("/api/download-report", methods=["GET"])
def api_download_report():
    report_id = request.args.get("report_id", "")
    path = safe_report_path(report_id)
    if path is None:
        return json_error("Laporan tidak ditemukan atau nomor laporannya tidak valid.", status=404)
    return send_file(
        path,
        as_attachment=True,
        download_name=f"laporan_klasifikasi_{report_id}.json",
        mimetype="application/json",
    )


@bp.route("/api/download-csv", methods=["GET"])
def api_download_csv():
    csv_id = request.args.get("csv_id", "")
    path = safe_csv_path(csv_id)
    if path is None:
        return json_error("Hasil CSV tidak ditemukan atau nomor hasilnya tidak valid.", status=404)
    return send_file(
        path,
        as_attachment=True,
        download_name=f"hasil_klasifikasi_{csv_id}.csv",
        mimetype="text/csv",
    )


@bp.app_errorhandler(413)
def too_large(_error):
    return json_error("Ukuran berkas terlalu besar. Batas ukuran unggahan adalah 16 MB.", status=413)


# -----------------------------------------------------------------------------
