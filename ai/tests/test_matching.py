"""
Test suite for the AI Matching Engine.
Tests scoring, weighting, and edge cases.
"""

import pytest
from unittest.mock import MagicMock
from core.matching_engine import compute_match_score, MatchResult, _experience_match, _education_match


@pytest.fixture
def mock_nlp():
    nlp = MagicMock()
    nlp.semantic_similarity.return_value = 0.82
    nlp.tfidf_similarity.return_value = 0.71
    nlp.keyword_overlap.return_value = (0.75, ["python", "react", "postgresql"], ["kubernetes"])
    return nlp


SAMPLE_JD = "We need a senior Python developer with React experience and PostgreSQL knowledge."
SAMPLE_RESUME = "Python developer with 6 years of experience. Built React apps, PostgreSQL databases."


class TestMatchScore:
    def test_returns_match_result(self, mock_nlp):
        result = compute_match_score(
            job_description=SAMPLE_JD,
            job_required_skills=["python", "react", "postgresql", "kubernetes"],
            job_experience_level="SENIOR",
            job_education_level="Bachelor's",
            resume_text=SAMPLE_RESUME,
            candidate_skills=["python", "react", "postgresql"],
            candidate_degrees=["Bachelor of Science"],
            candidate_years_experience=6.0,
            nlp_engine=mock_nlp,
        )
        assert isinstance(result, MatchResult)

    def test_overall_score_range(self, mock_nlp):
        result = compute_match_score(
            job_description=SAMPLE_JD,
            job_required_skills=["python", "react"],
            job_experience_level="MID",
            job_education_level=None,
            resume_text=SAMPLE_RESUME,
            candidate_skills=["python", "react"],
            candidate_degrees=["Bachelor"],
            candidate_years_experience=3.0,
            nlp_engine=mock_nlp,
        )
        assert 0 <= result.overall_score <= 100

    def test_high_match_label(self, mock_nlp):
        mock_nlp.semantic_similarity.return_value = 0.95
        mock_nlp.tfidf_similarity.return_value = 0.90
        mock_nlp.keyword_overlap.return_value = (1.0, ["python", "react"], [])
        result = compute_match_score(
            job_description=SAMPLE_JD,
            job_required_skills=["python", "react"],
            job_experience_level="SENIOR",
            job_education_level="Master's",
            resume_text=SAMPLE_RESUME,
            candidate_skills=["python", "react"],
            candidate_degrees=["Master of Science"],
            candidate_years_experience=8.0,
            nlp_engine=mock_nlp,
        )
        assert result.match_label in ("High", "Excellent")

    def test_missing_skills_captured(self, mock_nlp):
        result = compute_match_score(
            job_description=SAMPLE_JD,
            job_required_skills=["python", "react", "kubernetes"],
            job_experience_level="MID",
            job_education_level=None,
            resume_text=SAMPLE_RESUME,
            candidate_skills=["python", "react"],
            candidate_degrees=[],
            candidate_years_experience=3.0,
            nlp_engine=mock_nlp,
        )
        assert "kubernetes" in result.missing_skills


class TestExperienceMatch:
    def test_entry_level_match(self):
        assert _experience_match("ENTRY", 1.0) > 0
    
    def test_senior_underqualified(self):
        assert _experience_match("SENIOR", 1.0) < 0.5

    def test_senior_qualified(self):
        assert _experience_match("SENIOR", 7.0) >= 0.7


class TestEducationMatch:
    def test_no_requirement(self):
        assert _education_match(None, []) == 0.8

    def test_bachelor_met(self):
        assert _education_match("bachelor's degree", ["Bachelor of Science"]) == 1.0

    def test_phd_not_met(self):
        assert _education_match("phd required", ["Bachelor of Science"]) < 1.0
