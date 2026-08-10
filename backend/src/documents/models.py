"""
LexDraft AI — Document Models
==============================
ORM models for uploaded legal documents.
"""

from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, DateTime, Text, ForeignKey, Enum as SQLEnum, JSON
from src.core.database import Base
import enum


class DocumentType(str, enum.Enum):
    """Classification of uploaded legal documents."""
    APPOINTMENT_LETTER = "appointment_letter"
    SERVICE_BOOK = "service_book"
    TRANSFER_ORDER = "transfer_order"
    SUSPENSION_ORDER = "suspension_order"
    TERMINATION_ORDER = "termination_order"
    SHOW_CAUSE_NOTICE = "show_cause_notice"
    CHARGE_SHEET = "charge_sheet"
    REPRESENTATION = "representation"
    DEPARTMENTAL_APPEAL = "departmental_appeal"
    WRIT_PETITION = "writ_petition"
    COUNTER_AFFIDAVIT = "counter_affidavit"
    REJOINDER = "rejoinder"
    HIGH_COURT_ORDER = "high_court_order"
    SUPREME_COURT_JUDGMENT = "supreme_court_judgment"
    GOVERNMENT_ORDER = "government_order"
    CIRCULAR = "circular"
    SERVICE_RULE = "service_rule"
    AFFIDAVIT = "affidavit"
    REPLY = "reply"
    OTHER = "other"


class Document(Base):
    """Uploaded legal document model."""

    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, autoincrement=True)
    case_id = Column(Integer, ForeignKey("cases.id"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    # ── File Information ─────────────────────────────────────
    filename = Column(String(500), nullable=False)
    original_filename = Column(String(500), nullable=False)
    file_path = Column(String(1000), nullable=False)
    file_type = Column(String(20), nullable=False)  # pdf, docx, png, jpg
    file_size = Column(Integer, nullable=True)  # bytes

    # ── Classification & OCR ─────────────────────────────────
    document_type = Column(SQLEnum(DocumentType), default=DocumentType.OTHER, nullable=False)
    language_detected = Column(String(50), nullable=True)  # hindi, english, mixed
    extracted_text = Column(Text, nullable=True)
    page_count = Column(Integer, nullable=True)
    ocr_status = Column(String(20), default="pending")  # pending, processing, completed, failed

    # ── Extracted Metadata ───────────────────────────────────
    extracted_metadata = Column(JSON, nullable=True)
    # Stores: employee_name, father_name, dates, authorities,
    #         government_orders, service_rules, sections, articles, etc.

    # ── Timestamps ───────────────────────────────────────────
    uploaded_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )


class DraftVersion(Base):
    """Version-controlled drafts for a case."""

    __tablename__ = "draft_versions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    case_id = Column(Integer, ForeignKey("cases.id"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    # ── Draft Content ────────────────────────────────────────
    document_type = Column(String(100), nullable=False)  # writ_petition, counter, etc.
    title = Column(String(500), nullable=False)
    content = Column(Text, nullable=False)  # HTML content from editor
    version_number = Column(Integer, default=1, nullable=False)
    change_description = Column(String(500), nullable=True)

    # ── AI Metadata ──────────────────────────────────────────
    ai_generated = Column(String(10), default="false")
    prompt_used = Column(Text, nullable=True)

    # ── Timestamps ───────────────────────────────────────────
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
