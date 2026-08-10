"""
LexDraft AI — Document Service
================================
Business logic for document upload, retrieval, and draft version management.
"""

import os
import uuid
import logging
from pathlib import Path
from typing import Optional, List
from fastapi import UploadFile
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from src.documents.models import Document, DraftVersion, DocumentType
from src.documents.schemas import (
    DocumentResponse, DocumentListResponse,
    DraftVersionResponse, DraftVersionCreate, DraftVersionListResponse,
)
from src.documents.ocr import extract_text_from_file
from src.core.config import settings
from src.core.exceptions import NotFoundException, ForbiddenException, ValidationException

logger = logging.getLogger("lexdraft.documents")

# ── File Constants ───────────────────────────────────────────
ALLOWED_EXTENSIONS = {"pdf", "docx", "doc", "png", "jpg", "jpeg", "tiff"}
MAX_FILE_SIZE = settings.MAX_FILE_SIZE_MB * 1024 * 1024  # Convert to bytes


async def upload_document(
    db: AsyncSession,
    case_id: int,
    user_id: int,
    file: UploadFile,
    document_type: str = "other",
) -> DocumentResponse:
    """
    Upload a document, extract text, and store metadata.

    Args:
        db: Database session.
        case_id: ID of the associated case.
        user_id: ID of the uploading user.
        file: The uploaded file.
        document_type: Manual classification (can be auto-detected later).
    """
    # Validate file extension
    ext = file.filename.rsplit(".", 1)[-1].lower() if file.filename else ""
    if ext not in ALLOWED_EXTENSIONS:
        raise ValidationException(
            detail=f"File type '{ext}' not supported. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
        )

    # Create upload directory for this case
    upload_dir = Path(settings.UPLOAD_DIR) / str(case_id)
    upload_dir.mkdir(parents=True, exist_ok=True)

    # Generate unique filename
    unique_filename = f"{uuid.uuid4().hex}_{file.filename}"
    file_path = upload_dir / unique_filename

    # Save file
    content = await file.read()
    file_size = len(content)

    if file_size > MAX_FILE_SIZE:
        raise ValidationException(
            detail=f"File size ({file_size // (1024*1024)}MB) exceeds maximum ({settings.MAX_FILE_SIZE_MB}MB)"
        )

    with open(file_path, "wb") as f:
        f.write(content)

    # Extract text via OCR
    extracted_text, language, page_count = await extract_text_from_file(
        str(file_path), ext
    )

    # Parse document type
    try:
        doc_type = DocumentType(document_type)
    except ValueError:
        doc_type = DocumentType.OTHER

    # Create database record
    doc = Document(
        case_id=case_id,
        user_id=user_id,
        filename=unique_filename,
        original_filename=file.filename or "unnamed",
        file_path=str(file_path),
        file_type=ext,
        file_size=file_size,
        document_type=doc_type,
        language_detected=language,
        extracted_text=extracted_text,
        page_count=page_count,
        ocr_status="completed" if extracted_text else "failed",
    )
    db.add(doc)
    await db.flush()
    await db.refresh(doc)

    logger.info(
        f"Document uploaded: {file.filename} → case {case_id} "
        f"[{ext}, {file_size} bytes, {page_count} pages, lang: {language}]"
    )

    return DocumentResponse.model_validate(doc)


async def list_documents(
    db: AsyncSession, case_id: int, user_id: int
) -> DocumentListResponse:
    """List all documents for a case."""
    result = await db.execute(
        select(Document)
        .where(Document.case_id == case_id, Document.user_id == user_id)
        .order_by(Document.uploaded_at.desc())
    )
    docs = result.scalars().all()

    return DocumentListResponse(
        documents=[DocumentResponse.model_validate(d) for d in docs],
        total=len(docs),
    )


async def get_document(
    db: AsyncSession, doc_id: int, user_id: int
) -> DocumentResponse:
    """Retrieve a single document by ID."""
    result = await db.execute(
        select(Document).where(Document.id == doc_id, Document.user_id == user_id)
    )
    doc = result.scalar_one_or_none()
    if not doc:
        raise NotFoundException(resource="Document", identifier=str(doc_id))
    return DocumentResponse.model_validate(doc)


async def get_case_documents_text(db: AsyncSession, case_id: int) -> str:
    """Get all extracted text from documents in a case (for AI context)."""
    result = await db.execute(
        select(Document)
        .where(Document.case_id == case_id)
        .order_by(Document.uploaded_at)
    )
    docs = result.scalars().all()

    text_parts = []
    for doc in docs:
        if doc.extracted_text:
            text_parts.append(
                f"=== {doc.document_type.value.upper()}: {doc.original_filename} ===\n"
                f"{doc.extracted_text}"
            )

    return "\n\n".join(text_parts)


# ── Draft Version Management ────────────────────────────────

async def save_draft_version(
    db: AsyncSession, case_id: int, user_id: int, data: DraftVersionCreate
) -> DraftVersionResponse:
    """Save a new draft version."""
    # Get latest version number
    result = await db.execute(
        select(func.max(DraftVersion.version_number))
        .where(DraftVersion.case_id == case_id, DraftVersion.document_type == data.document_type)
    )
    latest = result.scalar() or 0

    version = DraftVersion(
        case_id=case_id,
        user_id=user_id,
        document_type=data.document_type,
        title=data.title,
        content=data.content,
        version_number=latest + 1,
        change_description=data.change_description,
        ai_generated=data.ai_generated,
        prompt_used=data.prompt_used,
    )
    db.add(version)
    await db.flush()
    await db.refresh(version)

    return DraftVersionResponse.model_validate(version)


async def list_draft_versions(
    db: AsyncSession, case_id: int, document_type: Optional[str] = None
) -> DraftVersionListResponse:
    """List all draft versions for a case, optionally filtered by document type."""
    query = select(DraftVersion).where(DraftVersion.case_id == case_id)

    if document_type:
        query = query.where(DraftVersion.document_type == document_type)

    query = query.order_by(DraftVersion.created_at.desc())
    result = await db.execute(query)
    versions = result.scalars().all()

    return DraftVersionListResponse(
        versions=[DraftVersionResponse.model_validate(v) for v in versions],
        total=len(versions),
    )


async def get_draft_version(
    db: AsyncSession, version_id: int
) -> DraftVersionResponse:
    """Retrieve a specific draft version."""
    result = await db.execute(
        select(DraftVersion).where(DraftVersion.id == version_id)
    )
    version = result.scalar_one_or_none()
    if not version:
        raise NotFoundException(resource="Draft Version", identifier=str(version_id))
    return DraftVersionResponse.model_validate(version)
