"""
LexDraft AI — Court Template Models
====================================
ORM models for configurable court drafting templates.
"""

from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, DateTime, Text, Boolean
from src.core.database import Base


class CourtTemplate(Base):
    """Configuration template for court-specific formatting."""

    __tablename__ = "court_templates"

    id = Column(Integer, primary_key=True, autoincrement=True)
    
    # ── Basic Info ───────────────────────────────────────────
    name = Column(String(255), nullable=False, unique=True)
    court_name = Column(String(500), nullable=False)
    bench_name = Column(String(500), nullable=True)
    is_default = Column(Boolean, default=False)
    
    # ── Formatting & Layout ──────────────────────────────────
    heading_format = Column(Text, nullable=True)
    case_title_format = Column(Text, nullable=True)
    party_layout = Column(Text, nullable=True)
    doc_title_format = Column(Text, nullable=True)
    
    # ── Drafting Content ─────────────────────────────────────
    introductory_affidavit = Column(Text, nullable=True)
    paragraph_numbering = Column(String(100), default="1, 2, 3")  # e.g., 1., i., a.
    drafting_conventions = Column(Text, nullable=True)
    prayer_format = Column(Text, nullable=True)
    verification_format = Column(Text, nullable=True)
    signature_block = Column(Text, nullable=True)
    
    # ── Style Settings ───────────────────────────────────────
    font = Column(String(100), default="Times New Roman")
    margins = Column(String(100), default="Normal")
    page_size = Column(String(50), default="A4")
    line_spacing = Column(String(50), default="1.5")
    citation_style = Column(String(100), nullable=True)
    footer_header = Column(Text, nullable=True)

    # ── Timestamps ───────────────────────────────────────────
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
