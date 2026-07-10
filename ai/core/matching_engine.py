"""
Matching Engine: Computes multi-dimensional similarity scores between
a job description and a candidate resume.

Calculates:
- Overall Match Score (weighted composite)
- Skill Match %
- Semantic Similarity (BERT/Sentence Transformers)
- Keyword Match (TF-IDF)
- Experience Match % 
- Education Match %
"""

import logging
from dataclasses import dataclass, field
from typing import List, Optional
from core.nlp_engine import NLPEngine

logger = logging.getLogger(__name__)

# ─── Score Weights ────────────────────────────────────────────────────────────
WEIGHTS = {
    "semantic_similarity": 0.30,
    "skill_match": 0.35,
    "keyword_match": 0.15,
    "experience_match": 0.12,
    "education_match": 0.08,
}


@dataclass
class MatchResult:
    overall_score: float = 0.0          # 0–100
    semantic_similarity: float = 0.0    # 0–1
    skill_match_score: float = 0.0      # 0–1
    keyword_match_score: float = 0.0    # 0–1
    experience_match_score: float = 0.0 # 0–1
    education_match_score: float = 0.0  # 0–1
    matched_skills: List[str] = field(default_factory=list)
    missing_skills: List[str] = field(default_factory=list)
    match_label: str = "Low"            # Low / Medium / High / Excellent


def _experience_match(required_level: str, years_of_experience: float) -> float:
    """Heuristic: map experience level label to a years threshold."""
    level_map = {
        "ENTRY": (0, 2),
        "MID": (2, 5),
        "SENIOR": (5, 10),
        "LEAD": (8, float("inf")),
        "EXECUTIVE": (12, float("inf")),
    }
    low, high = level_map.get(required_level.upper(), (0, 2))
    if years_of_experience >= low:
        return min(1.0, years_of_experience / max(high, low + 1))
    return years_of_experience / max(low, 1)


def _education_match(required_education: Optional[str], candidate_degrees: List[str]) -> float:
    """Heuristic: match education level."""
    if not required_education:
        return 0.8  # No requirement → neutral pass
    req_lower = required_education.lower()
    degree_hierarchy = ["high school", "associate", "bachelor", "master", "phd", "doctorate"]

    req_level = next((i for i, d in enumerate(degree_hierarchy) if d in req_lower), 2)
    candidate_max = max(
        (i for deg in candidate_degrees for i, d in enumerate(degree_hierarchy) if d in deg.lower()),
        default=0,
    )
    if candidate_max >= req_level:
        return 1.0
    return round(candidate_max / max(req_level, 1), 2)


def compute_match_score(
    *,
    job_description: str,
    job_required_skills: List[str],
    job_experience_level: str,
    job_education_level: Optional[str],
    resume_text: str,
    candidate_skills: List[str],
    candidate_degrees: List[str],
    candidate_years_experience: float,
    nlp_engine: NLPEngine,
) -> MatchResult:
    """
    Compute the full multi-dimensional match between a job and a resume.

    Args:
        job_description: The raw job description text.
        job_required_skills: List of required skills from the job.
        job_experience_level: 'ENTRY', 'MID', 'SENIOR', etc.
        job_education_level: e.g. "Bachelor's degree".
        resume_text: The full text content of the resume.
        candidate_skills: List of skills extracted from the resume.
        candidate_degrees: List of degree strings from education section.
        candidate_years_experience: Total years of professional experience.
        nlp_engine: Loaded NLPEngine instance.

    Returns:
        A MatchResult dataclass with all sub-scores and the overall score.
    """
    result = MatchResult()

    # 1. Semantic similarity (Sentence-BERT)
    result.semantic_similarity = nlp_engine.semantic_similarity(
        job_description, resume_text[:2000]  # Truncate to 2K tokens
    )

    # 2. Skill match
    skill_score, matched, missing = nlp_engine.keyword_overlap(
        job_required_skills, resume_text
    )
    result.skill_match_score = skill_score
    result.matched_skills = matched
    result.missing_skills = missing

    # 3. TF-IDF keyword match
    result.keyword_match_score = nlp_engine.tfidf_similarity(
        job_description, resume_text[:2000]
    )

    # 4. Experience match
    result.experience_match_score = _experience_match(
        job_experience_level, candidate_years_experience
    )

    # 5. Education match
    result.education_match_score = _education_match(
        job_education_level, candidate_degrees
    )

    # 6. Weighted overall score (0–100)
    raw_score = (
        result.semantic_similarity * WEIGHTS["semantic_similarity"]
        + result.skill_match_score * WEIGHTS["skill_match"]
        + result.keyword_match_score * WEIGHTS["keyword_match"]
        + result.experience_match_score * WEIGHTS["experience_match"]
        + result.education_match_score * WEIGHTS["education_match"]
    )
    result.overall_score = round(raw_score * 100, 1)

    # 7. Label
    if result.overall_score >= 80:
        result.match_label = "Excellent"
    elif result.overall_score >= 65:
        result.match_label = "High"
    elif result.overall_score >= 45:
        result.match_label = "Medium"
    else:
        result.match_label = "Low"

    return result
