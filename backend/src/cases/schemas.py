"""
LexDraft AI — Case Schemas
===========================
Pydantic schemas for case management request/response validation.
"""

from pydantic import BaseModel, Field
from typing import Optional, List, Any
from datetime import datetime
from src.cases.models import MatterType, CaseStage


# ── Request Schemas ──────────────────────────────────────────

class CaseCreate(BaseModel):
    """Schema for creating a new case."""
    case_title: str = Field(..., min_length=3, max_length=500)
    matter_type: MatterType
    case_number: Optional[str] = None
    current_stage: CaseStage = CaseStage.INTAKE

    # Parties
    client_name: str = Field(..., min_length=2, max_length=255)
    petitioner: Optional[str] = None
    respondent: Optional[str] = None
    opposite_party: Optional[str] = None

    # Employee Details
    department: Optional[str] = None
    designation: Optional[str] = None
    employee_id: Optional[str] = None
    father_name: Optional[str] = None

    # Court Details
    court: str = "High Court of Judicature at Allahabad"
    bench: Optional[str] = None
    judge: Optional[str] = None

    # Legal Team
    advocate: Optional[str] = None
    senior_advocate: Optional[str] = None

    # Notes
    notes: Optional[str] = None
    priority: str = "medium"


class CaseUpdate(BaseModel):
    """Schema for updating an existing case. All fields optional."""
    case_title: Optional[str] = None
    matter_type: Optional[MatterType] = None
    case_number: Optional[str] = None
    current_stage: Optional[CaseStage] = None
    client_name: Optional[str] = None
    petitioner: Optional[str] = None
    respondent: Optional[str] = None
    opposite_party: Optional[str] = None
    department: Optional[str] = None
    designation: Optional[str] = None
    employee_id: Optional[str] = None
    father_name: Optional[str] = None
    court: Optional[str] = None
    bench: Optional[str] = None
    judge: Optional[str] = None
    advocate: Optional[str] = None
    senior_advocate: Optional[str] = None
    notes: Optional[str] = None
    priority: Optional[str] = None
    timeline_json: Optional[List[Any]] = None
    summary_json: Optional[dict] = None


# ── Response Schemas ─────────────────────────────────────────

class CaseResponse(BaseModel):
    """Schema for a single case in responses."""
    id: int
    user_id: int
    case_number: Optional[str] = None
    case_title: str
    matter_type: MatterType
    current_stage: CaseStage
    client_name: str
    petitioner: Optional[str] = None
    respondent: Optional[str] = None
    opposite_party: Optional[str] = None
    department: Optional[str] = None
    designation: Optional[str] = None
    employee_id: Optional[str] = None
    father_name: Optional[str] = None
    court: Optional[str] = None
    bench: Optional[str] = None
    judge: Optional[str] = None
    advocate: Optional[str] = None
    senior_advocate: Optional[str] = None
    timeline_json: Optional[List[Any]] = None
    summary_json: Optional[dict] = None
    extracted_info: Optional[dict] = None
    notes: Optional[str] = None
    priority: str = "medium"
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class CaseListResponse(BaseModel):
    """Schema for paginated case list response."""
    cases: List[CaseResponse]
    total: int
    page: int
    page_size: int


class CaseStats(BaseModel):
    """Dashboard statistics for cases."""
    total_cases: int
    active_cases: int
    drafting: int
    filed: int
    decided: int
    by_matter_type: dict
