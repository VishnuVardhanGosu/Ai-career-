from flask import Blueprint, render_template, request, jsonify, current_app
from services.gemini_service import GeminiService

roadmap_bp = Blueprint("roadmap", __name__)


@roadmap_bp.route("/")
def index():
    return render_template("index.html")


@roadmap_bp.route("/api/generate-roadmap", methods=["POST"])
def generate_roadmap():
    try:
        data = request.get_json()

        career_goal = data.get("career_goal", "").strip()
        current_skills = data.get("current_skills", "").strip()
        experience_level = data.get("experience_level", "").strip()

        if not career_goal:
            return jsonify({"error": "Career goal is required."}), 400
        if not current_skills:
            return jsonify({"error": "Current skills are required."}), 400
        if not experience_level:
            return jsonify({"error": "Experience level is required."}), 400

        api_key = current_app.config.get("GEMINI_API_KEY", "")
        if not api_key:
            return jsonify({"error": "Gemini API key is not configured."}), 500

        service = GeminiService(api_key=api_key)
        roadmap = service.generate_roadmap(career_goal, current_skills, experience_level)

        return jsonify({"success": True, "roadmap": roadmap}), 200

    except Exception as e:
        current_app.logger.error(f"Roadmap generation error: {str(e)}")
        return jsonify({"error": f"Failed to generate roadmap: {str(e)}"}), 500


@roadmap_bp.route("/health")
def health():
    return jsonify({"status": "ok", "service": "AI Career Roadmap Generator"}), 200
