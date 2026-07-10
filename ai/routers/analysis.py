"""
AI Analysis Router: OpenAI-powered candidate evaluations and skill gap analysis.
"""

import logging
from typing import List, Optional
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from core.openai_service import generate_candidate_analysis, generate_skill_gap_analysis

logger = logging.getLogger(__name__)
router = APIRouter()


class FullAnalysisRequest(BaseModel):
    application_id: str
    candidate_name: str
    job_title: str
    job_description: str
    required_skills: List[str]
    resume_text: str
    match_score: float
    matched_skills: List[str]
    missing_skills: List[str]


class SkillGapRequest(BaseModel):
    job_title: str
    required_skills: List[str]
    candidate_skills: List[str]


@router.post("/full-analysis")
async def full_analysis(payload: FullAnalysisRequest):
    """
    Calls GPT-4o to generate a complete candidate evaluation report
    including strengths, weaknesses, interview questions, and hiring recommendation.
    """
    try:
        analysis = generate_candidate_analysis(
            candidate_name=payload.candidate_name,
            job_title=payload.job_title,
            job_description=payload.job_description,
            required_skills=payload.required_skills,
            resume_text=payload.resume_text,
            match_score=payload.match_score,
            matched_skills=payload.matched_skills,
            missing_skills=payload.missing_skills,
        )
        return {"application_id": payload.application_id, "analysis": analysis}
    except Exception as e:
        logger.error(f"[Analysis] Full analysis failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/skill-gap")
async def skill_gap_analysis(payload: SkillGapRequest):
    """
    Generates an actionable skill gap analysis with learning recommendations.
    """
    try:
        result = generate_skill_gap_analysis(
            required_skills=payload.required_skills,
            candidate_skills=payload.candidate_skills,
            job_title=payload.job_title,
        )
        return {"data": result}
    except Exception as e:
        logger.error(f"[Analysis] Skill gap analysis failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))
