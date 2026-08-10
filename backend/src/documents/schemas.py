"""
LexDraft AI — Document Schemas
================================
Pydantic schemas for document management.
"""

from pydantic import BaseModel
from typing import Optional, List, Any
from datetime import datetime
from src.documents.models import DocumentType


# ── Request Schemas ──────────────────────────────────────────

class DocumentClassify(BaseModel):
    """Request to manually classify a document."""
    document_type: DocumentType


# ── Response Schemas ─────────────────────────────────────────

class DocumentResponse(BaseModel):
    """Schema for a document in responses."""
    id: int
    case_id: int
    filename: str
    original_filename: str
    file_type: str
    file_size: Optional[int] = None
    document_type: DocumentType
    language_detected: Optional[str] = None
    extracted_text: Optional[str] = None
    page_count: Optional[int] = None
    ocr_status: str
    extracted_metadata: Optional[dict] = None
    uploaded_at: datetime

    model_config = {"from_attributes": True}


class DocumentListResponse(BaseModel):
    """Schema for listing documents."""
    documents: List[DocumentResponse]
    total: int


class DraftVersionResponse(BaseModel):
    """Schema for draft version in responses."""
    id: int
    case_id: int
    document_type: str
    title: str
    content: str
    version_number: int
    change_description: Optional[str] = None
    ai_generated: str
    created_at: datetime

    model_config = {"from_attributes": True}


class DraftVersionCreate(BaseModel):
    """Schema for creating a new draft version."""
    document_type: str
    title: str
    content: str
    change_description: Optional[str] = None
    ai_generated: str = "false"
    prompt_used: Optional[str] = None


class DraftVersionListResponse(BaseModel):
    """Schema for listing draft versions."""
    versions: List[DraftVersionResponse]
    total: int
