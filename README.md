<div align="center">

# 🔍 TalentLens AI

### AI Resume Screening & Candidate Ranking Platform

[![CI/CD](https://img.shields.io/github/actions/workflow/status/talentlens/talentlens-ai/ci.yml?branch=main&label=CI/CD&style=for-the-badge)](https://github.com/talentlens/talentlens-ai/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-20-green?style=for-the-badge&logo=node.js)](https://nodejs.org)
[![Python](https://img.shields.io/badge/Python-3.10-blue?style=for-the-badge&logo=python)](https://python.org)
[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue?style=for-the-badge&logo=postgresql)](https://postgresql.org)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker)](https://docker.com)

> Enterprise-grade AI recruitment platform for modern HR teams. Automatically parse resumes, rank candidates with semantic NLP, and generate GPT-4o hiring recommendations — cutting time-to-hire by 80%.

[🚀 Live Demo](https://talentlens.ai) · [📖 Docs](docs/) · [🐛 Report Bug](issues) · [✨ Request Feature](issues)

</div>

---

## 📸 Screenshots

> _Screenshots showcasing the Recruiter Dashboard, Candidate Ranking, and AI Analysis panels._

| Dashboard | Candidates | AI Analysis |
|-----------|------------|-------------|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Candidates](docs/screenshots/candidates.png) | ![AI Analysis](docs/screenshots/ai-analysis.png) |

---

## ✨ Features

### 🤖 AI-Powered Core
- **Resume Parsing** — Extracts name, email, phone, LinkedIn, GitHub, education, experience, skills, and more using spaCy NER
- **Semantic Matching** — Ranks candidates using Sentence Transformers (BERT) + Cosine Similarity + TF-IDF
- **GPT-4o Integration** — Generates candidate summaries, interview questions, skill gap analysis, and hiring recommendations
- **6-Dimension Scoring** — Semantic similarity, skill match, keyword match, experience, education, and culture fit

### 📊 Recruiter Dashboard
- Real-time KPIs: Total candidates, avg. match score, interview-ready count
- Hiring funnel visualization with Recharts
- Weekly trend analysis with line charts
- Candidate pipeline status tracking

### 💼 Job & Candidate Management
- Full CRUD for job postings with duplicate and archive
- Drag & drop resume upload (PDF, DOCX, TXT) with version history
- Advanced multi-faceted candidate search
- Role-based access (Admin, Recruiter, HR)

### 🔐 Security
- JWT + Refresh Token authentication
- bcrypt password hashing (12 rounds)
- Helmet.js, CORS, rate limiting
- Role-based route protection
- Non-blocking audit logging

---

## 🏗️ Architecture

```
TalentLensAI/
├── frontend/          # Next.js 14 (TypeScript, TailwindCSS, Shadcn)
│   └── src/
│       ├── app/       # App Router pages (dashboard, jobs, candidates...)
│       ├── components/
│       ├── services/  # Axios API layer
│       └── store/     # Redux Toolkit slices
│
├── backend/           # Node.js Express (TypeScript, Prisma)
│   └── src/
│       ├── controllers/
│       ├── routes/
│       ├── middlewares/
│       ├── validators/
│       └── db.ts
│
├── ai/               # Python FastAPI (spaCy, Sentence Transformers, OpenAI)
│   ├── core/
│   │   ├── nlp_engine.py      # Loaded models singleton
│   │   ├── resume_parser.py   # Text extraction pipeline
│   │   ├── matching_engine.py # Multi-dimensional scoring
│   │   └── openai_service.py  # GPT-4o integration
│   ├── routers/
│   └── tests/
│
├── docker-compose.yml
├── .github/workflows/ci.yml
└── README.md
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 14, React 18, TypeScript, TailwindCSS, Framer Motion |
| **State** | Redux Toolkit, TanStack Query |
| **Forms** | React Hook Form + Zod |
| **Charts** | Recharts, Chart.js |
| **Backend** | Node.js, Express.js, TypeScript |
| **ORM** | Prisma 5 + PostgreSQL 15 |
| **Cache** | Redis 7 |
| **AI Service** | Python, FastAPI |
| **NLP** | spaCy, Sentence Transformers, scikit-learn |
| **AI** | OpenAI GPT-4o |
| **Auth** | JWT + bcrypt, Passport.js |
| **Storage** | Cloudinary |
| **CI/CD** | GitHub Actions |
| **Infra** | Docker, Docker Compose, Nginx |

---

## 🚀 Quick Start

### Prerequisites
- **Docker** & Docker Compose
- **Node.js** ≥ 18
- **Python** ≥ 3.10
- **OpenAI API Key** (for AI features)

### 1. Clone the Repository
```bash
git clone https://github.com/talentlens/talentlens-ai.git
cd talentlens-ai
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env and add your API keys:
# - OPENAI_API_KEY
# - CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET
# - JWT_SECRET, JWT_REFRESH_SECRET
```

### 3. Start with Docker
```bash
docker-compose up --build
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| API | http://localhost:5000/health |
| AI Service | http://localhost:8000/health |
| API Docs | http://localhost:5000/api-docs |

### 4. Run Database Migrations
```bash
cd backend
npx prisma db push
npx prisma generate
```

---

## 💻 Manual Setup (Without Docker)

### Backend
```bash
cd backend
npm install
cp .env.example .env   # fill in DATABASE_URL, JWT_SECRET, etc.
npx prisma db push
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### AI Service
```bash
cd ai
python -m venv .venv
.venv\Scripts\activate   # Windows
pip install -r requirements.txt
python -m spacy download en_core_web_sm
python main.py
```

---

## 🔑 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | ✅ |
| `JWT_SECRET` | JWT signing secret | ✅ |
| `JWT_REFRESH_SECRET` | Refresh token secret | ✅ |
| `OPENAI_API_KEY` | OpenAI API key (GPT-4o) | ✅ |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | ✅ |
| `CLOUDINARY_API_KEY` | Cloudinary API key | ✅ |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | ✅ |
| `REDIS_URL` | Redis connection URL | ✅ |
| `FRONTEND_URL` | Frontend URL for CORS | ✅ |
| `AI_SERVICE_URL` | FastAPI service URL | ✅ |

---

## 📡 API Reference

Base URL: `http://localhost:5000/api/v1`

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Create new account |
| POST | `/auth/login` | Login with credentials |
| POST | `/auth/refresh` | Refresh access token |
| POST | `/auth/forgot-password` | Send reset email |
| POST | `/auth/reset-password` | Reset password with token |
| GET | `/auth/me` | Get current user |

### Jobs
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/jobs` | List all jobs (paginated) |
| GET | `/jobs/:id` | Get job by ID |
| POST | `/jobs` | Create job |
| PATCH | `/jobs/:id` | Update job |
| DELETE | `/jobs/:id` | Archive job |
| POST | `/jobs/:id/duplicate` | Duplicate job |

### Candidates
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/candidates` | List candidates (paginated) |
| GET | `/candidates/search` | Advanced search |
| GET | `/candidates/:id` | Full candidate profile |
| PATCH | `/candidates/:id` | Update profile |

### Resumes
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/resumes/upload` | Upload resume file |
| GET | `/resumes/candidate/:id` | Get candidate resumes |
| GET | `/resumes/:id` | Get resume details |
| DELETE | `/resumes/:id` | Delete resume |

### Applications
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/applications` | Submit application |
| GET | `/applications` | List applications |
| PATCH | `/applications/:id/status` | Update status |
| GET | `/applications/:id/ai-analysis` | Get AI evaluation |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/analytics/dashboard` | Dashboard KPIs |
| GET | `/analytics/hiring-trends` | 12-week trends |

---

## 🧪 Testing

```bash
# Backend unit tests
cd backend && npm test

# Frontend type check + lint
cd frontend && npx tsc --noEmit && npm run lint

# AI Service tests
cd ai && python -m pytest tests/ -v
```

---

## 🐳 Docker Compose Services

| Service | Image | Port |
|---------|-------|------|
| `postgres` | postgres:15-alpine | 5432 |
| `redis` | redis:7-alpine | 6379 |
| `backend` | Node.js 18 | 5000 |
| `ai_service` | Python 3.10 | 8000 |
| `frontend` | Node.js 18 | 3000 |

---

## 🗺️ Roadmap

- [x] v1.0.0 — Core platform with AI parsing & semantic matching
- [ ] v1.1.0 — AI Chat Assistant for recruiters
- [ ] v1.2.0 — LinkedIn OAuth integration
- [ ] v1.3.0 — Export reports to PDF/Excel
- [ ] v1.4.0 — Video interview recording & AI transcription
- [ ] v2.0.0 — Multi-tenant SaaS with billing

---

## 🤝 Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution guidelines.

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

<div align="center">
Built with ❤️ by the TalentLens Team
</div>
