"""
LexDraft AI — Case Models
==========================
ORM models for legal case management.
Specialized for Service Matters of Government Employees in Uttar Pradesh.
"""

from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, DateTime, Text, ForeignKey, Enum as SQLEnum, JSON
from src.core.database import Base
import enum
from src.cases.template_models import CourtTemplate


class MatterType(str, enum.Enum):
    """Types of service matters handled."""
    SUSPENSION = "suspension"
    DISMISSAL = "dismissal"
    PROMOTION = "promotion"
    SENIORITY = "seniority"
    SALARY = "salary"
    PENSION = "pension"
    TRANSFER = "transfer"
    DEPARTMENTAL_ENQUIRY = "departmental_enquiry"
    SHOW_CAUSE_NOTICE = "show_cause_notice"
    CHARGE_SHEET = "charge_sheet"
    REINSTATEMENT = "reinstatement"
    SELECTION = "selection"
    COMPASSIONATE_APPOINTMENT = "compassionate_appointment"


class CaseStage(str, enum.Enum):
    """Current stage of the case."""
    INTAKE = "intake"
    DOCUMENT_COLLECTION = "document_collection"
    DRAFTING = "drafting"
    REVIEW = "review"
    FILED = "filed"
    COUNTER_FILED = "counter_filed"
    REJOINDER = "rejoinder"
    ARGUMENTS = "arguments"
    RESERVED = "reserved"
    DECIDED = "decided"
    APPEAL = "appeal"
    CLOSED = "closed"


class Case(Base):
    """Legal case model with all fields for Service Matters."""

    __tablename__ = "cases"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)

    # ── Case Identification ──────────────────────────────────
    case_number = Column(String(100), nullable=True)
    case_title = Column(String(500), nullable=False)
    matter_type = Column(SQLEnum(MatterType), nullable=False)
    current_stage = Column(SQLEnum(CaseStage), default=CaseStage.INTAKE, nullable=False)
    template_id = Column(Integer, ForeignKey("court_templates.id"), nullable=True)

    # ── Parties ──────────────────────────────────────────────
    client_name = Column(String(255), nullable=False)
    petitioner = Column(String(500), nullable=True)
    respondent = Column(String(500), nullable=True)
    opposite_party = Column(String(500), nullable=True)

    # ── Employee Details ─────────────────────────────────────
    department = Column(String(255), nullable=True)
    designation = Column(String(255), nullable=True)
    employee_id = Column(String(100), nullable=True)
    father_name = Column(String(255), nullable=True)

    # ── Court Details ────────────────────────────────────────
    court = Column(String(255), default="High Court of Judicature at Allahabad")
    bench = Column(String(255), nullable=True)
    judge = Column(String(255), nullable=True)

    # ── Legal Team ───────────────────────────────────────────
    advocate = Column(String(255), nullable=True)
    senior_advocate = Column(String(255), nullable=True)

    # ── AI Generated Data ────────────────────────────────────
    timeline_json = Column(JSON, nullable=True)  # List of timeline events
    summary_json = Column(JSON, nullable=True)   # AI case summary
    extracted_info = Column(JSON, nullable=True)  # Extracted information

    # ── Notes ────────────────────────────────────────────────
    notes = Column(Text, nullable=True)
    priority = Column(String(20), default="medium")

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
