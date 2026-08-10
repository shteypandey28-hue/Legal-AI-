"""
LexDraft AI — AI Router
=========================
API endpoints for AI-powered features.
"""

from fastapi import APIRouter, Depends, File, UploadFile, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from src.core.database import get_db
from src.auth.dependencies import get_current_user
from src.auth.models import User
from src.ai.schemas import (
    DraftRequest, DraftResponse,
    CourtObjectionRequest, CourtObjectionResponse,
    ChatRequest, ChatResponse,
    AssistantChatRequest,
    CaseSummaryRequest, CaseSummaryResponse,
    CaseExtractionResult,
    RejoinderRequest, RejoinderResponse,
)
from src.ai import service as ai_service

router = APIRouter(prefix="/ai", tags=["AI Services"])


@router.post("/generate-draft", response_model=DraftResponse)
async def generate_draft(
    request: DraftRequest,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Generate a legal document draft using AI."""
    return await ai_service.generate_draft(db, user.id, request)


@router.post("/generate-rejoinder", response_model=RejoinderResponse)
async def generate_rejoinder(
    request: RejoinderRequest,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Generate a paragraph-by-paragraph rejoinder affidavit."""
    return await ai_service.generate_rejoinder(db, user.id, request)


@router.post("/court-objection", response_model=CourtObjectionResponse)
async def handle_court_objection(
    request: CourtObjectionRequest,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """
    Process a court objection. Identifies affected paragraphs
    and suggests targeted modifications without regenerating
    the entire petition.
    """
    return await ai_service.handle_court_objection(db, user.id, request)


@router.post("/chat", response_model=ChatResponse)
async def chat_with_case(
    request: ChatRequest,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Interactive AI chat about a specific case."""
    return await ai_service.chat_with_case(db, user.id, request)


@router.post("/assistant/chat", response_model=ChatResponse)
async def chat_with_assistant(
    request: AssistantChatRequest,
    db: AsyncSession = Depends(get_db),
):
    """General interactive AI legal assistant chat (public — no auth required)."""
    return await ai_service.assistant_chat(db, 0, request)


@router.post("/summarize", response_model=CaseSummaryResponse)
async def summarize_case(
    request: CaseSummaryRequest,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Generate a comprehensive AI summary of the case."""
    return await ai_service.generate_case_summary(db, user.id, request)

@router.post("/extract", response_model=CaseExtractionResult)
async def extract_case_details(
    file: UploadFile = File(...),
    user: User = Depends(get_current_user),
):
    """Extract case details from a PDF/DOCX file using AI."""
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided")
    return await ai_service.extract_case_details_from_file(file)
