import os
from flask import Flask
from config.settings import get_config
from routes.roadmap_routes import roadmap_bp


def create_app():
    app = Flask(__name__)
    cfg = get_config()
    app.config.from_object(cfg)

    # Register blueprints
    app.register_blueprint(roadmap_bp)

    return app


if __name__ == "__main__":
    app = create_app()
    port = int(os.environ.get("PORT", 5000))
    app.run(debug=app.config.get("DEBUG", True), host="0.0.0.0", port=port)
