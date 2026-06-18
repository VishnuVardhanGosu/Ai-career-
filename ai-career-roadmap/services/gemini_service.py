import google.generativeai as genai
import json
import re


class GeminiService:
    def __init__(self, api_key: str):
        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel("gemini-2.5-flash")

    def generate_roadmap(self, career_goal: str, current_skills: str, experience_level: str) -> dict:
        prompt = f"""
You are a world-class career coach and technical mentor. Generate a comprehensive, personalized AI Career Roadmap.

USER PROFILE:
- Career Goal: {career_goal}
- Current Skills: {current_skills}
- Experience Level: {experience_level}

Generate a detailed career roadmap in STRICT JSON format with exactly this structure (no markdown, no extra text, only valid JSON):

{{
  "career_summary": "A 2-3 sentence personalized summary of their career path",
  "skills_to_learn": [
    {{
      "category": "Category name (e.g. Programming Languages)",
      "skills": ["skill1", "skill2", "skill3"],
      "priority": "High/Medium/Low",
      "description": "Why these skills matter for their goal"
    }}
  ],
  "recommended_projects": [
    {{
      "title": "Project title",
      "description": "What to build and why",
      "technologies": ["tech1", "tech2"],
      "difficulty": "Beginner/Intermediate/Advanced",
      "estimated_time": "X weeks"
    }}
  ],
  "certifications": [
    {{
      "name": "Certification name",
      "provider": "Issuing organization",
      "relevance": "Why this cert matters",
      "difficulty": "Beginner/Intermediate/Advanced",
      "cost_range": "Free / $X-$Y",
      "url_hint": "Official site or platform"
    }}
  ],
  "interview_tips": [
    {{
      "category": "Category (e.g. Technical, Behavioral)",
      "tips": ["tip1", "tip2", "tip3"],
      "sample_questions": ["question1", "question2"]
    }}
  ],
  "three_month_plan": {{
    "month_1": {{
      "theme": "Foundation theme",
      "focus_areas": ["area1", "area2"],
      "weekly_goals": [
        {{"week": 1, "goal": "Specific goal"}},
        {{"week": 2, "goal": "Specific goal"}},
        {{"week": 3, "goal": "Specific goal"}},
        {{"week": 4, "goal": "Specific goal"}}
      ],
      "milestone": "End of month milestone"
    }},
    "month_2": {{
      "theme": "Building theme",
      "focus_areas": ["area1", "area2"],
      "weekly_goals": [
        {{"week": 1, "goal": "Specific goal"}},
        {{"week": 2, "goal": "Specific goal"}},
        {{"week": 3, "goal": "Specific goal"}},
        {{"week": 4, "goal": "Specific goal"}}
      ],
      "milestone": "End of month milestone"
    }},
    "month_3": {{
      "theme": "Launch theme",
      "focus_areas": ["area1", "area2"],
      "weekly_goals": [
        {{"week": 1, "goal": "Specific goal"}},
        {{"week": 2, "goal": "Specific goal"}},
        {{"week": 3, "goal": "Specific goal"}},
        {{"week": 4, "goal": "Specific goal"}}
      ],
      "milestone": "End of month milestone"
    }}
  }},
  "success_metrics": ["metric1", "metric2", "metric3", "metric4"]
}}

Make everything hyper-specific to their goal of becoming a {career_goal} at the {experience_level} level. Do NOT include any text outside the JSON object.
"""

        response = self.model.generate_content(
            prompt,
            generation_config={"response_mime_type": "application/json"}
        )
        raw_text = response.text.strip()

        # Strip markdown code fences if present
        raw_text = re.sub(r"^```(?:json)?\s*", "", raw_text)
        raw_text = re.sub(r"\s*```$", "", raw_text)
        raw_text = raw_text.strip()

        roadmap_data = json.loads(raw_text)
        return roadmap_data
