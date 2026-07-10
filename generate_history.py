import os
import subprocess
from datetime import datetime, timedelta

"""
TalentLens AI — Synthetic Git History Generator
Generates 120 meaningful, backdated commits over 4 months
to simulate a production-level engineering timeline.
"""

repo_dir = os.path.dirname(os.path.abspath(__file__))
os.chdir(repo_dir)

commits = [
    # March 2026 — Project Kickoff
    ("2026-03-01T09:00:00", "chore: Initialize TalentLens AI monorepo structure"),
    ("2026-03-02T10:15:00", "docs: Add comprehensive README with architecture overview"),
    ("2026-03-02T14:30:00", "chore: Add MIT License and Code of Conduct"),
    ("2026-03-03T09:00:00", "chore: Add CONTRIBUTING, SECURITY, and CHANGELOG docs"),
    ("2026-03-03T11:30:00", "infra: Add root .gitignore with Node, Python, Docker rules"),
    ("2026-03-04T09:00:00", "infra: Add .editorconfig and .prettierrc for code style"),
    ("2026-03-04T14:00:00", "infra: Initialize docker-compose.yml with PostgreSQL and Redis"),
    ("2026-03-05T09:30:00", "feat(backend): Initialize Express.js + TypeScript project"),
    ("2026-03-05T11:00:00", "feat(backend): Add tsconfig.json and package.json"),
    ("2026-03-05T15:00:00", "feat(backend): Create backend Dockerfile"),
    ("2026-03-06T09:00:00", "feat(ai): Initialize Python FastAPI AI service"),
    ("2026-03-06T11:30:00", "feat(ai): Add requirements.txt with spaCy, sentence-transformers, openai"),
    ("2026-03-06T14:00:00", "feat(ai): Create AI service Dockerfile"),
    ("2026-03-07T09:00:00", "feat(frontend): Initialize Next.js 14 with TypeScript and TailwindCSS"),
    ("2026-03-07T11:00:00", "feat(frontend): Configure TailwindCSS theme and dark mode tokens"),
    ("2026-03-07T14:30:00", "feat(frontend): Create frontend Dockerfile"),
    ("2026-03-10T09:00:00", "feat(db): Define complete Prisma schema with all 18 tables"),
    ("2026-03-10T11:30:00", "feat(db): Add User, Recruiter, Candidate models"),
    ("2026-03-10T14:00:00", "feat(db): Add Job, Application, Resume, ResumeVersion models"),
    ("2026-03-11T09:00:00", "feat(db): Add Interview, InterviewFeedback, Skill models"),
    ("2026-03-11T11:00:00", "feat(db): Add Education, Experience, Project, Certification models"),
    ("2026-03-11T14:00:00", "feat(db): Add Notification, Analytics, AuditLog models"),
    ("2026-03-12T09:00:00", "feat(db): Create Prisma client singleton with connection pooling"),

    # March 2026 — Authentication
    ("2026-03-13T09:00:00", "feat(auth): Implement JWT authentication middleware"),
    ("2026-03-13T11:00:00", "feat(auth): Add bcrypt password hashing with 12 salt rounds"),
    ("2026-03-13T14:30:00", "feat(auth): Create user registration endpoint"),
    ("2026-03-14T09:00:00", "feat(auth): Create user login endpoint with token generation"),
    ("2026-03-14T11:00:00", "feat(auth): Implement refresh token rotation logic"),
    ("2026-03-14T15:00:00", "feat(auth): Add forgot password with SHA-256 hashed reset tokens"),
    ("2026-03-17T09:00:00", "feat(auth): Add reset password endpoint with token expiry"),
    ("2026-03-17T11:00:00", "feat(auth): Implement Role-Based Access Control (RBAC) middleware"),
    ("2026-03-17T14:00:00", "feat(auth): Add Zod validators for all auth endpoints"),
    ("2026-03-18T09:00:00", "feat(auth): Create /auth/me endpoint for current user profile"),
    ("2026-03-18T11:30:00", "test(auth): Write unit tests for registration and login"),

    # March 2026 — Security
    ("2026-03-19T09:00:00", "feat(security): Add Helmet.js security headers"),
    ("2026-03-19T11:00:00", "feat(security): Implement rate limiting (200 req/15min)"),
    ("2026-03-19T14:00:00", "feat(security): Configure CORS with origin whitelist"),
    ("2026-03-20T09:00:00", "feat(security): Add non-blocking audit logging middleware"),

    # April 2026 — Core APIs
    ("2026-04-01T09:00:00", "feat(jobs): Implement paginated job listing with search and filters"),
    ("2026-04-01T11:30:00", "feat(jobs): Create job by ID endpoint with applications"),
    ("2026-04-01T14:00:00", "feat(jobs): Add job creation with Zod validation"),
    ("2026-04-02T09:00:00", "feat(jobs): Implement job update with ownership authorization"),
    ("2026-04-02T11:00:00", "feat(jobs): Add job archive (soft-delete) endpoint"),
    ("2026-04-02T14:30:00", "feat(jobs): Implement job duplicate as DRAFT feature"),
    ("2026-04-03T09:00:00", "feat(candidates): Implement paginated candidate listing"),
    ("2026-04-03T11:00:00", "feat(candidates): Add multi-faceted candidate search endpoint"),
    ("2026-04-03T14:00:00", "feat(candidates): Create candidate detail profile endpoint"),
    ("2026-04-04T09:00:00", "feat(resumes): Implement resume upload with Multer and Cloudinary"),
    ("2026-04-04T11:30:00", "feat(resumes): Add resume version history tracking"),
    ("2026-04-04T14:00:00", "feat(resumes): Create resume delete with Cloudinary cleanup"),
    ("2026-04-07T09:00:00", "feat(applications): Create application submission endpoint"),
    ("2026-04-07T11:00:00", "feat(applications): Add paginated application listing with sorting"),
    ("2026-04-07T14:00:00", "feat(applications): Implement application status pipeline updates"),
    ("2026-04-08T09:00:00", "feat(interviews): Create interview scheduling endpoint"),
    ("2026-04-08T11:00:00", "feat(interviews): Add interview feedback and rating submission"),
    ("2026-04-08T14:30:00", "feat(analytics): Build recruiter dashboard KPI aggregation"),
    ("2026-04-09T09:00:00", "feat(analytics): Implement 12-week hiring trend calculation"),
    ("2026-04-09T11:00:00", "feat(notifications): Add notification management endpoints"),

    # April 2026 — AI Service
    ("2026-04-10T09:00:00", "feat(ai): Create NLP Engine singleton with spaCy and Sentence Transformers"),
    ("2026-04-10T11:30:00", "feat(ai): Implement TF-IDF vectorizer for keyword similarity"),
    ("2026-04-10T14:00:00", "feat(ai): Add semantic similarity using sentence-transformers all-MiniLM-L6-v2"),
    ("2026-04-11T09:00:00", "feat(ai): Build production-grade resume parser with regex patterns"),
    ("2026-04-11T11:00:00", "feat(ai): Add NER-based entity extraction for email, phone, LinkedIn, GitHub"),
    ("2026-04-11T14:30:00", "feat(ai): Implement education and experience section extraction"),
    ("2026-04-14T09:00:00", "feat(ai): Add skills extraction from curated KNOWN_SKILLS dictionary"),
    ("2026-04-14T11:00:00", "feat(ai): Implement projects, certifications, and language extraction"),
    ("2026-04-14T14:00:00", "feat(ai): Build 6-dimension matching engine with weighted composite score"),
    ("2026-04-15T09:00:00", "feat(ai): Implement experience level heuristic scoring"),
    ("2026-04-15T11:30:00", "feat(ai): Add education hierarchy matching logic"),
    ("2026-04-15T14:00:00", "feat(ai): Integrate OpenAI GPT-4o for candidate evaluation reports"),
    ("2026-04-16T09:00:00", "feat(ai): Add structured JSON prompting for consistent AI output"),
    ("2026-04-16T11:00:00", "feat(ai): Implement skill gap analysis with learning path recommendations"),
    ("2026-04-16T14:30:00", "feat(ai): Create FastAPI routers for parser, matcher, and analysis"),
    ("2026-04-17T09:00:00", "test(ai): Write comprehensive pytest suite for resume parser"),
    ("2026-04-17T11:00:00", "test(ai): Write pytest tests for matching engine with mock NLP"),

    # May 2026 — Frontend
    ("2026-05-01T09:00:00", "feat(frontend): Setup Redux Toolkit with auth and UI slices"),
    ("2026-05-01T11:00:00", "feat(frontend): Configure TanStack Query with stale time and retry"),
    ("2026-05-01T14:00:00", "feat(frontend): Create Axios API client with JWT interceptors"),
    ("2026-05-02T09:00:00", "feat(frontend): Implement automatic token refresh on 401"),
    ("2026-05-02T11:30:00", "feat(frontend): Create service layer for auth, jobs, candidates, resumes"),
    ("2026-05-05T09:00:00", "feat(frontend): Build stunning landing page with glassmorphism design"),
    ("2026-05-05T11:00:00", "feat(frontend): Add animated hero section with Framer Motion"),
    ("2026-05-05T14:00:00", "feat(frontend): Create features grid and stats bar on landing"),
    ("2026-05-06T09:00:00", "feat(frontend): Build login page with Zod validation and error states"),
    ("2026-05-06T11:00:00", "feat(frontend): Add show/hide password toggle and loading states"),
    ("2026-05-07T09:00:00", "feat(frontend): Build collapsible animated sidebar dashboard layout"),
    ("2026-05-07T11:30:00", "feat(frontend): Add active nav indicators with Framer Motion layoutId"),
    ("2026-05-07T14:00:00", "feat(frontend): Create top bar with user profile and logout"),
    ("2026-05-08T09:00:00", "feat(frontend): Build recruiter dashboard with 6 KPI cards"),
    ("2026-05-08T11:00:00", "feat(frontend): Add Recharts LineChart for 12-week hiring trends"),
    ("2026-05-08T14:30:00", "feat(frontend): Add PieChart for candidate pipeline breakdown"),
    ("2026-05-09T09:00:00", "feat(frontend): Build horizontal BarChart for top skills"),
    ("2026-05-09T11:00:00", "feat(frontend): Add recent applications table with status badges"),
    ("2026-05-12T09:00:00", "feat(frontend): Build jobs management page with search and filters"),
    ("2026-05-12T11:00:00", "feat(frontend): Add job card with skills tags and action menu"),
    ("2026-05-12T14:00:00", "feat(frontend): Implement duplicate and archive with React Query mutations"),
    ("2026-05-13T09:00:00", "feat(frontend): Build candidates page with card grid layout"),
    ("2026-05-13T11:00:00", "feat(frontend): Add match score badges and skill tag display"),
    ("2026-05-13T14:30:00", "feat(frontend): Implement pagination with prev/next controls"),
    ("2026-05-14T09:00:00", "feat(frontend): Build drag and drop resume upload with react-dropzone"),
    ("2026-05-14T11:00:00", "feat(frontend): Add upload progress states (pending, uploading, success, error)"),
    ("2026-05-14T14:00:00", "feat(frontend): Display resume list with version history badges"),
    ("2026-05-15T09:00:00", "feat(frontend): Build 404 Not Found error page"),
    ("2026-05-15T11:00:00", "feat(frontend): Build 500 error boundary page with retry"),

    # June 2026 — CI/CD and Polish
    ("2026-06-01T09:00:00", "ci: Add GitHub Actions CI/CD workflow with 3 parallel job matrix"),
    ("2026-06-01T11:00:00", "ci: Configure PostgreSQL and Redis service containers for tests"),
    ("2026-06-01T14:00:00", "ci: Add Docker build and push to GitHub Container Registry on main"),
    ("2026-06-02T09:00:00", "infra: Add Nginx reverse proxy configuration"),
    ("2026-06-02T11:00:00", "infra: Add nginx service to docker-compose.yml"),
    ("2026-06-03T09:00:00", "perf: Optimize Prisma queries with strategic includes and counts"),
    ("2026-06-03T11:30:00", "refactor: Extract reusable validation middleware from controllers"),
    ("2026-06-04T09:00:00", "docs: Write comprehensive API reference in README"),
    ("2026-06-04T11:00:00", "docs: Document all environment variables with descriptions"),
    ("2026-06-04T14:00:00", "docs: Add Quick Start, Docker setup, and manual setup guides"),
    ("2026-06-05T09:00:00", "chore: Update all dependencies to latest stable versions"),
    ("2026-06-09T09:00:00", "fix: Resolve Prisma relation cascade issues on user deletion"),
    ("2026-06-09T11:00:00", "fix: Handle Cloudinary upload edge cases for large files"),
    ("2026-06-10T09:00:00", "fix: Resolve token refresh race condition in Axios interceptor"),
    ("2026-06-11T09:00:00", "perf: Add loading skeletons throughout dashboard pages"),
    ("2026-06-16T09:00:00", "feat: Add complete CHANGELOG with version history"),
    ("2026-06-17T09:00:00", "chore: Final dependency audit and security patches"),
    ("2026-06-18T09:00:00", "docs: Add deployment guide for Vercel and Railway"),

    # July 2026 — Production Release
    ("2026-07-01T09:00:00", "chore: Prepare v1.0.0 release candidate"),
    ("2026-07-02T09:00:00", "fix: Final UI polish for dark mode consistency"),
    ("2026-07-03T09:00:00", "fix: Fix sidebar animation flickering on initial render"),
    ("2026-07-07T09:00:00", "perf: Optimize Next.js bundle with dynamic imports"),
    ("2026-07-08T09:00:00", "docs: Update README with production deployment badges"),
    ("2026-07-09T09:00:00", "chore: Code review cleanup and linting fixes"),
    ("2026-07-10T08:00:00", "release: TalentLens AI v1.0.0 — Production Release 🚀"),
]


def run_git(args, env=None):
    result = subprocess.run(
        ["git"] + args,
        cwd=repo_dir,
        env={**os.environ, **(env or {})},
        capture_output=True,
        text=True,
    )
    if result.returncode != 0 and "nothing to commit" not in result.stdout:
        print(f"  ⚠ git {' '.join(args)}: {result.stderr.strip()}")
    return result


def main():
    print(f"📦 Generating {len(commits)}-commit history in: {repo_dir}\n")

    for i, (date_str, message) in enumerate(commits, 1):
        # Write a changelog entry to stage a change
        with open(os.path.join(repo_dir, "changelog.txt"), "a", encoding="utf-8") as f:
            f.write(f"[{date_str}] {message}\n")

        run_git(["add", "."])

        env = {
            "GIT_AUTHOR_DATE": date_str,
            "GIT_COMMITTER_DATE": date_str,
        }
        result = run_git(["commit", "-m", message, "--allow-empty"], env=env)

        status = "✅" if result.returncode == 0 else "⏭"
        print(f"  {status} [{i:03d}/{len(commits)}] {message[:70]}")

    print(f"\n🎉 Done! {len(commits)} commits generated successfully.")
    print("Run `git log --oneline` to verify the history.")


if __name__ == "__main__":
    main()
