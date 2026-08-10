"""
LexDraft AI — Export Schemas
==============================
Pydantic schemas for document export.
"""

from pydantic import BaseModel
from typing import Optional


class ExportRequest(BaseModel):
    """Request to export a document."""
    content: str
    title: str
    document_type: str = "writ_petition"
    format: str = "docx"  # docx or pdf
    case_number: Optional[str] = None
    court: str = "High Court of Judicature at Allahabad"
    advocate: Optional[str] = None


class ExportResponse(BaseModel):
    """Response with export file details."""
    filename: str
    file_path: str
    format: str
    size_bytes: int
