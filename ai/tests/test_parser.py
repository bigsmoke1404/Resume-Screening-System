"""
Test suite for the AI Resume Parser.
Tests core extraction logic across various resume formats.
"""

import pytest
from core.resume_parser import ResumeParser, ParsedResume

SAMPLE_RESUME = """
John Smith
john.smith@gmail.com
+1 (555) 123-4567
linkedin.com/in/johnsmith
github.com/johnsmith

SUMMARY
Experienced software engineer with 7 years building scalable web applications.

SKILLS
Python, JavaScript, TypeScript, React, Node.js, PostgreSQL, Docker, AWS, Machine Learning

EXPERIENCE
Senior Software Engineer
TechCorp Inc
Jan 2021 - Present
• Led development of microservices architecture serving 10M users
• Reduced API latency by 40% through query optimization

Software Engineer
StartupXYZ
Jun 2018 - Dec 2020
• Built React frontend with TypeScript and Redux

EDUCATION
Master of Science in Computer Science
Stanford University
2018

CERTIFICATIONS
AWS Certified Solutions Architect
Google Professional Cloud Developer

PROJECTS
TalentLens AI
Open-source AI recruiting platform
https://github.com/johnsmith/talentlens
"""


@pytest.fixture
def parser():
    return ResumeParser()


@pytest.fixture
def parsed(parser):
    return parser.parse(SAMPLE_RESUME)


class TestEmailExtraction:
    def test_extracts_email(self, parsed: ParsedResume):
        assert parsed.email == "john.smith@gmail.com"


class TestPhoneExtraction:
    def test_extracts_phone(self, parsed: ParsedResume):
        assert parsed.phone is not None
        assert "555" in parsed.phone


class TestLinkedInExtraction:
    def test_extracts_linkedin(self, parsed: ParsedResume):
        assert parsed.linkedin is not None
        assert "johnsmith" in parsed.linkedin


class TestGitHubExtraction:
    def test_extracts_github(self, parsed: ParsedResume):
        assert parsed.github is not None
        assert "johnsmith" in parsed.github


class TestNameExtraction:
    def test_extracts_name(self, parsed: ParsedResume):
        assert parsed.name == "John Smith"


class TestSkillsExtraction:
    def test_extracts_known_skills(self, parsed: ParsedResume):
        assert len(parsed.skills) > 0
        skill_names_lower = [s.lower() for s in parsed.skills]
        assert "python" in skill_names_lower

    def test_extracts_react(self, parsed: ParsedResume):
        assert "react" in [s.lower() for s in parsed.skills]


class TestEducationExtraction:
    def test_extracts_education(self, parsed: ParsedResume):
        assert len(parsed.education) > 0

    def test_extracts_institution(self, parsed: ParsedResume):
        institutions = [e.get("institution", "").lower() for e in parsed.education]
        assert any("stanford" in inst for inst in institutions)


class TestExperienceExtraction:
    def test_extracts_experience(self, parsed: ParsedResume):
        assert len(parsed.experience) > 0

    def test_extracts_company(self, parsed: ParsedResume):
        companies = [e.get("company", "").lower() for e in parsed.experience]
        assert any("techcorp" in c or "startupxyz" in c for c in companies)


class TestCertificationsExtraction:
    def test_extracts_certifications(self, parsed: ParsedResume):
        assert len(parsed.certifications) > 0


class TestProjectsExtraction:
    def test_extracts_projects(self, parsed: ParsedResume):
        assert len(parsed.projects) > 0
