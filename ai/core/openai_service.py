"""
OpenAI Analysis Service: Generates rich AI-powered hiring insights
using GPT-4o with structured JSON prompting.
"""

import os
import logging
import json
from typing import List, Optional
from openai import OpenAI

logger = logging.getLogger(__name__)

client = OpenAI(api_key=os.environ.get("OPENAI_API_KEY"))

ANALYSIS_SYSTEM_PROMPT = """
You are an expert Senior Technical Recruiter and Hiring Manager with 20 years of experience
at Fortune 500 companies. You perform objective, data-driven candidate evaluations.
Always respond with valid JSON matching the exact schema requested.
Be specific, actionable, and professional.
"""


def generate_candidate_analysis(
    *,
    candidate_name: str,
    job_title: str,
    job_description: str,
    required_skills: List[str],
    resume_text: str,
    match_score: float,
    matched_skills: List[str],
    missing_skills: List[str],
) -> dict:
    """
    Calls GPT-4o to generate a comprehensive candidate evaluation report.
    Returns a structured dict with summary, strengths, weaknesses,
    interview questions, and hiring recommendation.
    """
    prompt = f"""
Analyze the following candidate for the role of **{job_title}**.

**Candidate Name:** {candidate_name}
**Overall Match Score:** {match_score}/100
**Matched Skills:** {', '.join(matched_skills) or 'None'}
**Missing Skills:** {', '.join(missing_skills) or 'None'}

**Job Description:**
{job_description[:1500]}

**Resume:**
{resume_text[:2000]}

Generate a comprehensive hiring evaluation in this exact JSON format:
{{
  "executive_summary": "2-3 sentence professional overview of the candidate",
  "strengths": ["strength 1", "strength 2", "strength 3", "strength 4"],
  "weaknesses": ["weakness 1", "weakness 2", "weakness 3"],
  "missing_skills_analysis": "Paragraph explaining impact of missing skills",
  "technical_interview_questions": [
    {{"question": "...", "rationale": "..."}},
    {{"question": "...", "rationale": "..."}},
    {{"question": "...", "rationale": "..."}},
    {{"question": "...", "rationale": "..."}}
  ],
  "behavioral_questions": [
    {{"question": "...", "competency": "..."}},
    {{"question": "...", "competency": "..."}},
    {{"question": "...", "competency": "..."}}
  ],
  "hiring_recommendation": "STRONG_YES | YES | MAYBE | NO",
  "hiring_rationale": "2-3 sentence justification for the recommendation",
  "suggested_salary_range": {{"min": 0, "max": 0, "currency": "USD"}},
  "overall_rating": 0
}}
"""

    try:
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": ANALYSIS_SYSTEM_PROMPT},
                {"role": "user", "content": prompt},
            ],
            temperature=0.3,
            response_format={"type": "json_object"},
        )

        content = response.choices[0].message.content
        return json.loads(content)

    except Exception as e:
        logger.error(f"[OpenAI] Analysis failed: {e}")
        return {
            "executive_summary": f"AI analysis temporarily unavailable for {candidate_name}.",
            "strengths": [],
            "weaknesses": [],
            "missing_skills_analysis": "",
            "technical_interview_questions": [],
            "behavioral_questions": [],
            "hiring_recommendation": "MAYBE",
            "hiring_rationale": "Manual review required.",
            "suggested_salary_range": {"min": 0, "max": 0, "currency": "USD"},
            "overall_rating": match_score,
        }


def generate_skill_gap_analysis(
    *,
    required_skills: List[str],
    candidate_skills: List[str],
    job_title: str,
) -> dict:
    """
    Generates an actionable skill gap analysis with learning recommendations.
    """
    missing = [s for s in required_skills if s.lower() not in [c.lower() for c in candidate_skills]]

    if not missing:
        return {"gaps": [], "learning_path": [], "estimated_ramp_time": "Ready to start"}

    prompt = f"""
For a candidate applying to {job_title}, they are missing these skills: {', '.join(missing)}.

Generate a structured skill gap analysis in JSON:
{{
  "gaps": [
    {{"skill": "...", "importance": "Critical|Important|Nice-to-have", "rationale": "..."}}
  ],
  "learning_path": [
    {{"skill": "...", "resource": "...", "estimated_hours": 0, "priority": 1}}
  ],
  "estimated_ramp_time": "e.g., 3-6 months"
}}
"""
    try:
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": ANALYSIS_SYSTEM_PROMPT},
                {"role": "user", "content": prompt},
            ],
            temperature=0.2,
            response_format={"type": "json_object"},
        )
        return json.loads(response.choices[0].message.content)
    except Exception as e:
        logger.error(f"[OpenAI] Skill gap analysis failed: {e}")
        return {"gaps": [], "learning_path": [], "estimated_ramp_time": "Unknown"}
