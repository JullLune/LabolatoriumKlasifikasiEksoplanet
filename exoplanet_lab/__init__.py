"""Pabrik aplikasi Flask Laboratorium Klasifikasi Eksoplanet."""
from pathlib import Path

from flask import Flask, send_from_directory

from .config import BASE_DIR, IS_VERCEL
from .routes import bp
from .services import initialize


def create_app() -> Flask:
    # Vercel serves public/** through its CDN. Flask only renders templates.
    app = Flask(__name__, template_folder="../templates", static_folder=None)
    app.config.update(
        MAX_CONTENT_LENGTH=16 * 1024 * 1024,
        JSON_SORT_KEYS=False,
        TEMPLATES_AUTO_RELOAD=False,
    )
    app.register_blueprint(bp)

    # Keep local development behavior identical without relying on Flask's
    # built-in static folder in a Vercel deployment.
    if not IS_VERCEL:
        local_static_dir = Path(BASE_DIR) / "public" / "static"
        app.add_url_rule(
            "/static/<path:filename>",
            endpoint="local_static",
            view_func=lambda filename: send_from_directory(local_static_dir, filename),
        )

    initialize()
    return app
