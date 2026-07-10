"""
Matching Engine Router: Computes similarity scores between job and resume.
"""

import logging
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

from core.matching_engine import compute_match_score, MatchResult

logger = logging.getLogger(__name__)
router = APIRouter()


class MatchResumeRequest(BaseModel):
    application_id: str
    job_id: str
    resume_id: str
    candidate_id: str
    job_description: str
    job_required_skills: List[str]
    job_experience_level: str = "MID"
    job_education_level: Optional[str] = None
    resume_text: str
    candidate_skills: List[str] = []
    candidate_degrees: List[str] = []
    candidate_years_experience: float = 0.0


class MatchResumeResponse(BaseModel):
    application_id: str
    overall_score: float
    semantic_similarity: float
    skill_match_score: float
    keyword_match_score: float
    experience_match_score: float
    education_match_score: float
    matched_skills: List[str]
    missing_skills: List[str]
    match_label: str


@router.post("/match-resume", response_model=MatchResumeResponse)
async def match_resume(payload: MatchResumeRequest, request: Request):
    """
    Computes the full multi-dimensional match score between a job and resume.
    Uses semantic BERT embeddings, TF-IDF keyword match, and skill overlap.
    """
    try:
        nlp_engine = request.app.state.nlp_engine

        result: MatchResult = compute_match_score(
            job_description=payload.job_description,
            job_required_skills=payload.job_required_skills,
            job_experience_level=payload.job_experience_level,
            job_education_level=payload.job_education_level,
            resume_text=payload.resume_text,
            candidate_skills=payload.candidate_skills,
            candidate_degrees=payload.candidate_degrees,
            candidate_years_experience=payload.candidate_years_experience,
            nlp_engine=nlp_engine,
        )

        return MatchResumeResponse(
            application_id=payload.application_id,
            overall_score=result.overall_score,
            semantic_similarity=result.semantic_similarity,
            skill_match_score=result.skill_match_score,
            keyword_match_score=result.keyword_match_score,
            experience_match_score=result.experience_match_score,
            education_match_score=result.education_match_score,
            matched_skills=result.matched_skills,
            missing_skills=result.missing_skills,
            match_label=result.match_label,
        )

    except Exception as e:
        logger.error(f"[Matcher] Matching failed for application {payload.application_id}: {e}")
        raise HTTPException(status_code=500, detail=f"Matching failed: {str(e)}")
