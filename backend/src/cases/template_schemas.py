"""
LexDraft AI — Template Schemas
==============================
Pydantic schemas for Court Templates.
"""

from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class CourtTemplateBase(BaseModel):
    name: str
    court_name: str
    bench_name: Optional[str] = None
    is_default: Optional[bool] = False
    
    heading_format: Optional[str] = None
    case_title_format: Optional[str] = None
    party_layout: Optional[str] = None
    doc_title_format: Optional[str] = None
    introductory_affidavit: Optional[str] = None
    paragraph_numbering: Optional[str] = "1, 2, 3"
    drafting_conventions: Optional[str] = None
    prayer_format: Optional[str] = None
    verification_format: Optional[str] = None
    signature_block: Optional[str] = None
    
    font: Optional[str] = "Times New Roman"
    margins: Optional[str] = "Normal"
    page_size: Optional[str] = "A4"
    line_spacing: Optional[str] = "1.5"
    citation_style: Optional[str] = None
    footer_header: Optional[str] = None


class CourtTemplateCreate(CourtTemplateBase):
    pass


class CourtTemplateUpdate(BaseModel):
    name: Optional[str] = None
    court_name: Optional[str] = None
    bench_name: Optional[str] = None
    is_default: Optional[bool] = None
    
    heading_format: Optional[str] = None
    case_title_format: Optional[str] = None
    party_layout: Optional[str] = None
    doc_title_format: Optional[str] = None
    introductory_affidavit: Optional[str] = None
    paragraph_numbering: Optional[str] = None
    drafting_conventions: Optional[str] = None
    prayer_format: Optional[str] = None
    verification_format: Optional[str] = None
    signature_block: Optional[str] = None
    
    font: Optional[str] = None
    margins: Optional[str] = None
    page_size: Optional[str] = None
    line_spacing: Optional[str] = None
    citation_style: Optional[str] = None
    footer_header: Optional[str] = None


class CourtTemplateResponse(CourtTemplateBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
