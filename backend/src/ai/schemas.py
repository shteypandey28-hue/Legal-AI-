"""
LexDraft AI — AI Schemas
==========================
Pydantic schemas for AI service request/response validation.
"""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


# ── Draft Generation ─────────────────────────────────────────

class DraftRequest(BaseModel):
    """Request to generate a legal document draft."""
    case_id: int
    document_type: str = Field(
        ...,
        description="Type of document to generate",
        examples=[
            "writ_petition", "counter_affidavit", "rejoinder",
            "representation", "legal_notice", "affidavit",
            "synopsis", "list_of_dates", "grounds", "prayer",
        ],
    )
    instructions: str = Field(
        default="",
        description="Additional instructions from the lawyer",
    )
    use_flash: bool = Field(
        default=False,
        description="Use faster Gemini Flash model",
    )


class DraftResponse(BaseModel):
    """Response containing the generated draft."""
    content: str
    document_type: str
    model_used: str
    tokens_used: Optional[int] = None


# ── Court Objection ──────────────────────────────────────────

class CourtObjectionRequest(BaseModel):
    """Request to process a court objection."""
    case_id: int
    objection_text: str
    current_petition: str
    instructions: str = ""


class ObjectionAnalysis(BaseModel):
    """Analysis of a single objection point."""
    objection_point: str
    affected_paragraphs: List[int] = []
    explanation: str
    suggested_modification: str
    original_text: str
    revised_text: str


class CourtObjectionResponse(BaseModel):
    """Response containing objection analysis and suggested revisions."""
    objections_analysis: List[ObjectionAnalysis] = []
    summary: str = ""
    additional_paragraphs_needed: List[str] = []
    documents_to_annex: List[str] = []
    raw_response: Optional[str] = None


# ── Chat ─────────────────────────────────────────────────────

class ChatMessage(BaseModel):
    """A single chat message."""
    role: str  # "user" or "assistant"
    content: str
    timestamp: Optional[datetime] = None


class ChatRequest(BaseModel):
    """Request for chat with case."""
    case_id: int
    message: str
    conversation_history: List[ChatMessage] = []

class AssistantChatRequest(BaseModel):
    """Request for general AI assistant chat (no case)."""
    message: str
    conversation_history: List[ChatMessage] = []


class ChatResponse(BaseModel):
    """Response from chat with case."""
    response: str
    suggested_questions: List[str] = []


# ── Case Summary ────────────────────────────────────────────

class CaseSummaryRequest(BaseModel):
    """Request to generate an AI case summary."""
    case_id: int


class CaseSummaryResponse(BaseModel):
    """AI-generated case summary."""
    facts: List[str] = []
    issues: List[str] = []
    grounds: List[str] = []
    arguments: List[str] = []
    weaknesses: List[str] = []
    strengths: List[str] = []
    missing_documents: List[str] = []
    relevant_articles: List[str] = []
    relevant_rules: List[str] = []
    relevant_judgments: List[str] = []
    timeline: List[dict] = []
    recommended_relief: str = ""

# ── Extraction ──────────────────────────────────────────────

class CaseExtractionResult(BaseModel):
    """Result of extracting case details from a document."""
    client_name: Optional[str] = None
    father_name: Optional[str] = None
    department: Optional[str] = None
    designation: Optional[str] = None
    employee_id: Optional[str] = None
    respondent: Optional[str] = None
    opposite_party: Optional[str] = None
    court: Optional[str] = None
    matter_type: Optional[str] = None


# ── Rejoinder Generation ──────────────────────────────────────

class RejoinderRequest(BaseModel):
    """Request to generate a rejoinder."""
    case_id: int
    writ_petition_doc_id: Optional[int] = None
    counter_affidavit_doc_id: int
    instructions: Optional[str] = None


class RejoinderParagraph(BaseModel):
    """A single paragraph of a generated rejoinder."""
    original_para: str
    reply_para: str


class RejoinderResponse(BaseModel):
    """Response containing paragraph-by-paragraph rejoinder."""
    rejoinder_paragraphs: List[RejoinderParagraph] = []
    summary: str = ""
    raw_response: Optional[str] = None
