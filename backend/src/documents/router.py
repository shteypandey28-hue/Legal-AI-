"""
LexDraft AI — Document Router
================================
API endpoints for document upload, retrieval, and draft version management.
"""

from fastapi import APIRouter, Depends, UploadFile, File, Form, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional
from src.core.database import get_db
from src.auth.dependencies import get_current_user
from src.auth.models import User
from src.documents.schemas import (
    DocumentResponse, DocumentListResponse, DocumentClassify,
    DraftVersionResponse, DraftVersionCreate, DraftVersionListResponse,
)
from src.documents import service as doc_service

router = APIRouter(prefix="/documents", tags=["Documents"])


# ── Document Upload & Retrieval ──────────────────────────────

@router.post("/upload/{case_id}", response_model=DocumentResponse, status_code=201)
async def upload_document(
    case_id: int,
    file: UploadFile = File(...),
    document_type: str = Form("other"),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Upload a document to a case. Automatically extracts text."""
    return await doc_service.upload_document(db, case_id, user.id, file, document_type)


@router.get("/case/{case_id}", response_model=DocumentListResponse)
async def list_documents(
    case_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """List all documents for a case."""
    return await doc_service.list_documents(db, case_id, user.id)


@router.get("/{doc_id}", response_model=DocumentResponse)
async def get_document(
    doc_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Retrieve a single document with its extracted text."""
    return await doc_service.get_document(db, doc_id, user.id)


# ── Draft Version Management ────────────────────────────────

@router.post("/drafts/{case_id}", response_model=DraftVersionResponse, status_code=201)
async def save_draft(
    case_id: int,
    data: DraftVersionCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Save a new draft version for a case."""
    return await doc_service.save_draft_version(db, case_id, user.id, data)


@router.get("/drafts/{case_id}", response_model=DraftVersionListResponse)
async def list_drafts(
    case_id: int,
    document_type: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """List all draft versions for a case."""
    return await doc_service.list_draft_versions(db, case_id, document_type)


@router.get("/drafts/version/{version_id}", response_model=DraftVersionResponse)
async def get_draft_version(
    version_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Retrieve a specific draft version."""
    return await doc_service.get_draft_version(db, version_id)
