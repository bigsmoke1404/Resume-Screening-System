"""
Resume Parser: Extracts structured information from raw resume text.
Uses regex patterns, spaCy NER, and keyword matching to extract:
name, email, phone, education, experience, skills, LinkedIn, GitHub.
"""

import re
import logging
from typing import Optional, List
from dataclasses import dataclass, field

logger = logging.getLogger(__name__)


@dataclass
class ParsedResume:
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    linkedin: Optional[str] = None
    github: Optional[str] = None
    portfolio: Optional[str] = None
    address: Optional[str] = None
    summary: Optional[str] = None
    skills: List[str] = field(default_factory=list)
    education: List[dict] = field(default_factory=list)
    experience: List[dict] = field(default_factory=list)
    projects: List[dict] = field(default_factory=list)
    certifications: List[str] = field(default_factory=list)
    languages: List[str] = field(default_factory=list)
    achievements: List[str] = field(default_factory=list)


# ─── Compiled Regex Patterns ──────────────────────────────────────────────────
EMAIL_RE = re.compile(r"[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}")
PHONE_RE = re.compile(
    r"(?:\+?\d{1,3}[\s\-.]?)?(?:\(?\d{3}\)?[\s\-.]?)?\d{3}[\s\-.]?\d{4}"
)
LINKEDIN_RE = re.compile(r"(?:linkedin\.com/in/|linkedin\.com/pub/)([a-zA-Z0-9\-]+)")
GITHUB_RE = re.compile(r"(?:github\.com/)([a-zA-Z0-9\-]+)")
URL_RE = re.compile(r"https?://[^\s]+")

SECTION_HEADERS = {
    "summary": ["summary", "objective", "profile", "about me"],
    "skills": ["skills", "technical skills", "core competencies", "expertise"],
    "experience": ["experience", "work history", "employment", "professional experience"],
    "education": ["education", "academic background", "qualifications"],
    "projects": ["projects", "personal projects", "side projects"],
    "certifications": ["certifications", "certificates", "credentials", "licenses"],
    "languages": ["languages", "spoken languages"],
    "achievements": ["achievements", "awards", "honors", "accomplishments"],
}

KNOWN_SKILLS = [
    "python", "javascript", "typescript", "java", "c++", "c#", "go", "rust", "ruby",
    "react", "vue", "angular", "next.js", "node.js", "express", "django", "fastapi",
    "flask", "spring", "postgresql", "mysql", "mongodb", "redis", "elasticsearch",
    "docker", "kubernetes", "aws", "gcp", "azure", "terraform", "ci/cd", "git",
    "machine learning", "deep learning", "nlp", "computer vision", "tensorflow",
    "pytorch", "scikit-learn", "pandas", "numpy", "spark", "kafka", "graphql",
    "rest api", "microservices", "agile", "scrum", "linux", "bash",
]


class ResumeParser:
    """Parses raw resume text into a structured ParsedResume object."""

    def __init__(self, nlp_engine=None):
        self.nlp_engine = nlp_engine

    def parse(self, raw_text: str) -> ParsedResume:
        """Full pipeline: extract all fields from raw resume text."""
        result = ParsedResume()
        cleaned = self._clean_text(raw_text)
        lines = cleaned.split("\n")

        result.email = self._extract_email(cleaned)
        result.phone = self._extract_phone(cleaned)
        result.linkedin = self._extract_linkedin(cleaned)
        result.github = self._extract_github(cleaned)
        result.portfolio = self._extract_portfolio(cleaned, result.linkedin, result.github)
        result.name = self._extract_name(lines, cleaned)
        result.skills = self._extract_skills(cleaned)
        result.certifications = self._extract_section_bullets(lines, "certifications")
        result.languages = self._extract_section_bullets(lines, "languages")
        result.achievements = self._extract_section_bullets(lines, "achievements")
        result.summary = self._extract_summary(lines)
        result.education = self._extract_education(lines)
        result.experience = self._extract_experience(lines)
        result.projects = self._extract_projects(lines)

        return result

    # ─── Private Methods ──────────────────────────────────────────────────────

    def _clean_text(self, text: str) -> str:
        text = re.sub(r"\r\n|\r", "\n", text)
        text = re.sub(r" {2,}", " ", text)
        return text.strip()

    def _extract_email(self, text: str) -> Optional[str]:
        match = EMAIL_RE.search(text)
        return match.group(0).lower() if match else None

    def _extract_phone(self, text: str) -> Optional[str]:
        match = PHONE_RE.search(text)
        return match.group(0).strip() if match else None

    def _extract_linkedin(self, text: str) -> Optional[str]:
        match = LINKEDIN_RE.search(text)
        return f"https://linkedin.com/in/{match.group(1)}" if match else None

    def _extract_github(self, text: str) -> Optional[str]:
        match = GITHUB_RE.search(text)
        return f"https://github.com/{match.group(1)}" if match else None

    def _extract_portfolio(self, text: str, linkedin: Optional[str], github: Optional[str]) -> Optional[str]:
        urls = URL_RE.findall(text)
        for url in urls:
            if linkedin and url in linkedin:
                continue
            if github and url in github:
                continue
            if "linkedin" not in url and "github" not in url:
                return url
        return None

    def _extract_name(self, lines: List[str], text: str) -> Optional[str]:
        # Heuristic: the first non-empty line is often the name
        for line in lines[:5]:
            line = line.strip()
            if line and len(line.split()) <= 4 and not EMAIL_RE.search(line):
                if not any(kw in line.lower() for kw in ["resume", "curriculum", "cv"]):
                    return line
        return None

    def _get_section_lines(self, lines: List[str], section: str) -> List[str]:
        """Extract lines belonging to a specific section."""
        headers = SECTION_HEADERS.get(section, [])
        in_section = False
        result = []
        for line in lines:
            stripped = line.strip().lower()
            if any(stripped.startswith(h) for h in headers):
                in_section = True
                continue
            if in_section:
                # Stop at next section header
                is_new_section = any(
                    stripped.startswith(h)
                    for hdr_list in SECTION_HEADERS.values()
                    for h in hdr_list
                )
                if is_new_section and stripped not in headers:
                    break
                if stripped:
                    result.append(line.strip())
        return result

    def _extract_skills(self, text: str) -> List[str]:
        text_lower = text.lower()
        return [skill for skill in KNOWN_SKILLS if skill in text_lower]

    def _extract_section_bullets(self, lines: List[str], section: str) -> List[str]:
        section_lines = self._get_section_lines(lines, section)
        bullets = []
        for line in section_lines:
            clean = re.sub(r"^[\-\*\•]\s*", "", line).strip()
            if clean and len(clean) > 3:
                bullets.append(clean)
        return bullets

    def _extract_summary(self, lines: List[str]) -> Optional[str]:
        section_lines = self._get_section_lines(lines, "summary")
        return " ".join(section_lines).strip() or None

    def _extract_education(self, lines: List[str]) -> List[dict]:
        """Extracts education entries as a list of dicts."""
        section_lines = self._get_section_lines(lines, "education")
        entries = []
        current: dict = {}
        degree_keywords = ["bachelor", "master", "phd", "b.s.", "m.s.", "b.e.", "b.tech", "m.tech", "mba"]

        for line in section_lines:
            line_lower = line.lower()
            if any(dk in line_lower for dk in degree_keywords):
                if current:
                    entries.append(current)
                current = {"degree": line.strip(), "institution": "", "field": "", "year": ""}
            elif current and not current.get("institution"):
                current["institution"] = line.strip()
            elif re.search(r"\b(19|20)\d{2}\b", line):
                year_match = re.search(r"\b(19|20)\d{2}\b", line)
                if year_match and current:
                    current["year"] = year_match.group(0)

        if current:
            entries.append(current)
        return entries

    def _extract_experience(self, lines: List[str]) -> List[dict]:
        """Extracts work experience as a list of dicts."""
        section_lines = self._get_section_lines(lines, "experience")
        entries = []
        current: dict = {}
        title_keywords = [
            "engineer", "developer", "manager", "analyst", "designer", "director",
            "intern", "lead", "scientist", "consultant", "architect",
        ]

        for line in section_lines:
            line_lower = line.lower()
            if any(tk in line_lower for tk in title_keywords):
                if current:
                    entries.append(current)
                current = {"title": line.strip(), "company": "", "duration": "", "description": []}
            elif current and not current.get("company") and not re.search(r"\b(19|20)\d{2}\b", line):
                current["company"] = line.strip()
            elif re.search(r"\b(19|20)\d{2}\b", line) and current:
                current["duration"] = line.strip()
            elif current and line.strip().startswith(("•", "-", "*")):
                current["description"].append(re.sub(r"^[\-\*\•]\s*", "", line).strip())

        if current:
            entries.append(current)
        return entries

    def _extract_projects(self, lines: List[str]) -> List[dict]:
        """Extracts project entries."""
        section_lines = self._get_section_lines(lines, "projects")
        entries = []
        current: dict = {}

        for line in section_lines:
            if line and not line.startswith(("•", "-", "*")) and len(line) < 100:
                if current:
                    entries.append(current)
                current = {"name": line.strip(), "description": "", "url": ""}
                url_match = URL_RE.search(line)
                if url_match:
                    current["url"] = url_match.group(0)
            elif current:
                current["description"] += " " + line.strip()

        if current:
            entries.append(current)
        return entries
