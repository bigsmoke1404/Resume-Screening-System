"""
Resume Parser Router: Handles resume text extraction and parsing API calls.
"""

import logging
import httpx
from typing import Optional
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

from core.resume_parser import ResumeParser, ParsedResume

logger = logging.getLogger(__name__)
router = APIRouter()


class ParseResumeRequest(BaseModel):
    resume_id: str
    candidate_id: str
    file_url: str
    file_type: str
    raw_text: Optional[str] = None


class ParseResumeResponse(BaseModel):
    resume_id: str
    candidate_id: str
    parsed_data: dict


@router.post("/parse-resume", response_model=ParseResumeResponse)
async def parse_resume(payload: ParseResumeRequest, request: Request):
    """
    Accepts a resume URL or raw text, runs the full parsing pipeline,
    and returns a structured ParsedResume object.
    """
    try:
        raw_text = payload.raw_text

        # If raw_text not provided, fetch the file from URL (for TXT files)
        if not raw_text and payload.file_type == "text/plain":
            async with httpx.AsyncClient(timeout=15) as client:
                resp = await client.get(payload.file_url)
                resp.raise_for_status()
                raw_text = resp.text

        if not raw_text:
            raise HTTPException(
                status_code=400,
                detail="raw_text is required for non-TXT files (pre-extract text on upload).",
            )

        nlp_engine = request.app.state.nlp_engine
        parser = ResumeParser(nlp_engine=nlp_engine)
        result: ParsedResume = parser.parse(raw_text)

        return ParseResumeResponse(
            resume_id=payload.resume_id,
            candidate_id=payload.candidate_id,
            parsed_data=result.__dict__,
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"[Parser] Failed to parse resume {payload.resume_id}: {e}")
        raise HTTPException(status_code=500, detail=f"Parsing failed: {str(e)}")
