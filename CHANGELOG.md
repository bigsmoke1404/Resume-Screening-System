# Changelog

All notable changes to TalentLens AI will be documented in this file.
Format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

---

## [1.0.0] - 2026-07-10

### Added
- Initial public release of TalentLens AI
- AI-powered resume parsing with spaCy NER
- Semantic matching using Sentence Transformers (all-MiniLM-L6-v2)
- GPT-4o integration for candidate summaries and interview questions
- Multi-dimensional scoring engine (6 dimensions, weighted composite)
- Role-based access control (Admin, Recruiter, HR)
- JWT + Refresh Token authentication flow
- Recruiter dashboard with real-time KPIs and interactive charts
- Job management with CRUD, duplicate, and archive
- Resume upload with Cloudinary storage and version history
- Candidate pipeline management (Applied → Hired)
- Interview scheduling with feedback and ratings
- Advanced candidate search and filtering
- Docker Compose full-stack orchestration
- GitHub Actions CI/CD pipeline
- Full Swagger/OpenAPI documentation

### Security
- Helmet.js security headers
- Rate limiting (200 req/15min)
- bcrypt password hashing (12 rounds)
- Role-based route protection
- Audit logging for all mutating actions

---

## [0.9.0] - 2026-06-15

### Added
- Beta release for internal testing
- Core matching engine with TF-IDF + Semantic similarity
- Resume drag & drop upload with bulk support
- Analytics dashboard with Recharts visualizations

---

## [0.5.0] - 2026-05-01

### Added
- Alpha release
- Basic authentication and job management
- Database schema finalized
- Prisma ORM setup with PostgreSQL
