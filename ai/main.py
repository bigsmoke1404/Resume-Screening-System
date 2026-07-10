"""
TalentLens AI Service
FastAPI application serving as the AI/NLP brain of the TalentLens platform.
Handles resume parsing, semantic matching, OpenAI-powered analysis.
"""

import os
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from routers import parser, matcher, analysis, health
from core.nlp_engine import NLPEngine

load_dotenv()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup: initialize heavy NLP models once."""
    logger.info("Loading NLP models...")
    app.state.nlp_engine = NLPEngine()
    logger.info("NLP models loaded successfully.")
    yield
    logger.info("AI service shutting down.")


app = FastAPI(
    title="TalentLens AI Service",
    description="AI-powered resume parsing, NLP matching, and hiring recommendation engine.",
    version="1.0.0",
    lifespan=lifespan,
)

# ─── CORS ────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Routers ─────────────────────────────────────────────────────────────────
app.include_router(health.router, tags=["Health"])
app.include_router(parser.router, prefix="/api", tags=["Resume Parser"])
app.include_router(matcher.router, prefix="/api", tags=["Matching Engine"])
app.include_router(analysis.router, prefix="/api", tags=["AI Analysis"])


if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
