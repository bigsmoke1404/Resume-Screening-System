"""conftest.py — Shared pytest fixtures for the AI test suite."""
import pytest


@pytest.fixture(scope="session")
def sample_resume_text():
    return """
John Smith
john.smith@gmail.com
+1 (555) 123-4567
linkedin.com/in/johnsmith
github.com/johnsmith

SUMMARY
Experienced Python and React developer with 7 years building scalable web applications.

SKILLS
Python, JavaScript, TypeScript, React, Node.js, PostgreSQL, Docker, AWS, Machine Learning

EXPERIENCE
Senior Software Engineer
TechCorp Inc
Jan 2021 - Present
• Led microservices architecture serving 10M users

Software Engineer
StartupXYZ
Jun 2018 - Dec 2020
• Built React frontend with TypeScript

EDUCATION
Master of Science in Computer Science
Stanford University
2018

CERTIFICATIONS
AWS Certified Solutions Architect

PROJECTS
TalentLens AI
Open-source AI recruiting platform
https://github.com/johnsmith/talentlens
    """
