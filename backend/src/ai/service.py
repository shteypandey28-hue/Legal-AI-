"""
LexDraft AI — AI Service
==========================
Core AI business logic: draft generation, court objection handling,
chat with case, and case summarization.
"""

import logging
from sqlalchemy.ext.asyncio import AsyncSession
from src.ai.gemini_client import gemini_client
from src.ai.prompt_builder import build_draft_prompt, build_chat_context
from src.ai.schemas import (
    DraftRequest, DraftResponse,
    CourtObjectionRequest, CourtObjectionResponse,
    ChatRequest, ChatResponse, AssistantChatRequest,
    CaseSummaryRequest, CaseSummaryResponse,
    CaseExtractionResult,
    RejoinderRequest, RejoinderResponse,
)
from fastapi import UploadFile
import os
import aiofiles
from src.documents.ocr import extract_text_from_file
from src.ai.templates.prompts import SYSTEM_INSTRUCTION, CHAT_SYSTEM_INSTRUCTION
from src.cases import service as case_service
from src.documents import service as doc_service
from src.core.config import settings

logger = logging.getLogger("lexdraft.ai")


async def generate_draft(
    db: AsyncSession, user_id: int, request: DraftRequest
) -> DraftResponse:
    """
    Generate a legal document draft using Gemini.

    Flow:
    1. Load case details
    2. Load all document texts
    3. Build structured prompt
    4. Call Gemini
    5. Return formatted draft
    """
    # Load case and documents
    case = await case_service.get_case(db, request.case_id, user_id)
    documents_text = await doc_service.get_case_documents_text(db, request.case_id)

    # Build structured prompt
    prompt = build_draft_prompt(
        document_type=request.document_type,
        case=case,
        documents_text=documents_text,
        instructions=request.instructions,
    )

    # Generate with Gemini
    model_name = settings.GEMINI_FLASH_MODEL if request.use_flash else settings.GEMINI_MODEL
    content = await gemini_client.generate(
        prompt=prompt,
        system_instruction=SYSTEM_INSTRUCTION,
        use_flash=request.use_flash,
        temperature=0.3,
        max_tokens=8192,
    )

    logger.info(
        f"Draft generated: {request.document_type} for case {request.case_id} "
        f"using {model_name}"
    )

    return DraftResponse(
        content=content,
        document_type=request.document_type,
        model_used=model_name,
    )


async def handle_court_objection(
    db: AsyncSession, user_id: int, request: CourtObjectionRequest
) -> CourtObjectionResponse:
    """
    Process a court objection against a petition.
    Identifies affected paragraphs and suggests targeted modifications.
    Does NOT regenerate the entire petition.
    """
    case = await case_service.get_case(db, request.case_id, user_id)
    documents_text = await doc_service.get_case_documents_text(db, request.case_id)

    prompt = build_draft_prompt(
        document_type="court_objection",
        case=case,
        documents_text=documents_text,
        instructions=request.instructions,
        petition_text=request.current_petition,
        objection_text=request.objection_text,
    )

    result = await gemini_client.generate_json(
        prompt=prompt,
        system_instruction=SYSTEM_INSTRUCTION,
        temperature=0.2,
    )

    # Parse the response into structured format
    try:
        response = CourtObjectionResponse(
            objections_analysis=[
                {
                    "objection_point": obj.get("objection_point", ""),
                    "affected_paragraphs": obj.get("affected_paragraphs", []),
                    "explanation": obj.get("explanation", ""),
                    "suggested_modification": obj.get("suggested_modification", ""),
                    "original_text": obj.get("original_text", ""),
                    "revised_text": obj.get("revised_text", ""),
                }
                for obj in result.get("objections_analysis", [])
            ],
            summary=result.get("summary", ""),
            additional_paragraphs_needed=result.get("additional_paragraphs_needed", []),
            documents_to_annex=result.get("documents_to_annex", []),
        )
    except Exception as e:
        logger.warning(f"Failed to parse court objection response: {e}")
        response = CourtObjectionResponse(
            summary="AI analysis completed. Review the raw response.",
            raw_response=str(result),
        )

    return response


async def chat_with_case(
    db: AsyncSession, user_id: int, request: ChatRequest
) -> ChatResponse:
    """
    Interactive chat about a specific case.
    Uses case documents and details as context.
    """
    case = await case_service.get_case(db, request.case_id, user_id)
    documents_text = await doc_service.get_case_documents_text(db, request.case_id)

    # Build chat context
    prompt = build_chat_context(
        case=case,
        documents_text=documents_text,
        conversation_history=[msg.model_dump() for msg in request.conversation_history],
        new_message=request.message,
    )

    response_text = await gemini_client.generate(
        prompt=prompt,
        system_instruction=CHAT_SYSTEM_INSTRUCTION,
        use_flash=True,  # Use Flash for faster chat responses
        temperature=0.4,
        max_tokens=4096,
    )

    # Generate suggested follow-up questions
    suggested = [
        "What are the strongest grounds for this case?",
        "Which service rules are most relevant?",
        "What precedents support our position?",
        "Are there any weaknesses in the case?",
        "What documents are we missing?",
    ]

    return ChatResponse(
        response=response_text,
        suggested_questions=suggested[:3],
    )


async def assistant_chat(
    db: AsyncSession, user_id: int, request: AssistantChatRequest
) -> ChatResponse:
    """
    General AI legal assistant chat.
    """
    history_text = "\n".join([f"{msg.role.capitalize()}: {msg.content}" for msg in request.conversation_history[-5:]])
    prompt = f"Conversation History:\n{history_text}\n\nUser: {request.message}"

    system_instruction = (
        "You are an expert AI Legal Assistant for LexDraft AI, an advanced legal operating system "
        "designed for Indian lawyers, specifically dealing with Writ Petitions and Service Matters in Uttar Pradesh. "
        "Answer questions professionally, cite relevant precedents if applicable, and assist the user in drafting or strategizing. "
        "If you do not know the answer, state that you do not know. Maintain a helpful and formal tone."
    )

    response_text = await gemini_client.generate(
        prompt=prompt,
        system_instruction=system_instruction,
        use_flash=True,
        temperature=0.4,
        max_tokens=4096,
    )

    suggested = [
        "Can you draft a legal notice for this?",
        "What are the relevant statutory provisions?",
        "Are there any Supreme Court judgments on this?",
    ]

    return ChatResponse(
        response=response_text,
        suggested_questions=suggested,
    )


async def generate_case_summary(
    db: AsyncSession, user_id: int, request: CaseSummaryRequest
) -> CaseSummaryResponse:
    """Generate a comprehensive AI summary of the case."""
    case = await case_service.get_case(db, request.case_id, user_id)
    documents_text = await doc_service.get_case_documents_text(db, request.case_id)

    prompt = build_draft_prompt(
        document_type="case_summary",
        case=case,
        documents_text=documents_text,
    )

    result = await gemini_client.generate_json(
        prompt=prompt,
        system_instruction=SYSTEM_INSTRUCTION,
        temperature=0.2,
    )

    try:
        summary = CaseSummaryResponse(**result)
    except Exception as e:
        logger.warning(f"Failed to parse case summary: {e}")
        summary = CaseSummaryResponse(
            facts=[result.get("raw_response", "Summary generation incomplete.")],
        )

    # Store summary in case record
    await case_service.update_case(
        db, request.case_id, user_id,
        type("", (), {"model_dump": lambda self, **kwargs: {"summary_json": result}})()
    )

    return summary

async def extract_case_details_from_file(file: UploadFile) -> CaseExtractionResult:
    """Extract case details from a document using OCR and Gemini."""
    import tempfile
    
    # Save file temporarily to extract text
    fd, temp_path = tempfile.mkstemp(suffix=f".{file.filename.split('.')[-1]}")
    os.close(fd)
    
    try:
        async with aiofiles.open(temp_path, 'wb') as out_file:
            content = await file.read()
            await out_file.write(content)
            
        file_ext = file.filename.split('.')[-1]
        text, _, _ = await extract_text_from_file(temp_path, file_ext)
        
        prompt = f"""
        Extract the following case details from the legal document text below. 
        Return a JSON object matching this schema exactly:
        {{
            "client_name": "Name of petitioner/applicant or null",
            "father_name": "Father's name of petitioner or null",
            "department": "Government department involved or null",
            "designation": "Job title/designation of petitioner or null",
            "employee_id": "Employee ID or PNO number or null",
            "respondent": "Main respondent (e.g. State of UP) or null",
            "opposite_party": "Specific opposite parties or null",
            "court": "Court name (e.g. Allahabad High Court) or null",
            "matter_type": "One of: suspension, promotion, pension, transfer, dismissal, other or null"
        }}
        
        TEXT:
        {text[:15000]}
        """
        
        result = await gemini_client.generate_json(
            prompt=prompt,
            system_instruction="You are a legal AI that strictly extracts facts from documents into JSON format. Do not make up information. If a field is not found, use null.",
            temperature=0.1
        )
        
        return CaseExtractionResult(**result)
    except Exception as e:
        logger.error(f"Error extracting from file: {e}")
        return CaseExtractionResult()
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)

async def generate_rejoinder(
    db: AsyncSession, user_id: int, request: RejoinderRequest
) -> RejoinderResponse:
    """
    Generates a paragraph-by-paragraph rejoinder affidavit based on a Counter Affidavit.
    """
    case = await case_service.get_case(db, request.case_id, user_id)
    
    # Fetch court template if case has one
    template_info = "Default layout."
    if hasattr(case, "template_id") and case.template_id:
        from src.cases.template_models import CourtTemplate
        template = await db.get(CourtTemplate, case.template_id)
        if template:
            template_info = (
                f"Drafting style for {template.court_name}. "
                f"Numbering style: {template.paragraph_numbering}. "
                f"Conventions: {template.drafting_conventions}"
            )
            
    # Fetch counter affidavit text
    counter_doc = await doc_service.get_document(db, request.counter_affidavit_doc_id, user_id)
    counter_text = counter_doc.extracted_text
    
    # Fetch writ petition text if provided
    writ_text = ""
    if request.writ_petition_doc_id:
        writ_doc = await doc_service.get_document(db, request.writ_petition_doc_id, user_id)
        writ_text = writ_doc.extracted_text

    prompt = (
        "You are an expert Indian litigator generating a Rejoinder Affidavit. "
        "I will provide a Counter Affidavit and a Writ Petition. "
        "Extract each substantive paragraph from the Counter Affidavit, and generate a corresponding reply paragraph for the Rejoinder. "
        f"Apply this Court Template Style: {template_info}\n\n"
        f"Counter Affidavit Text:\n{counter_text}\n\n"
    )
    if writ_text:
        prompt += f"Writ Petition Text (For Reference):\n{writ_text}\n\n"
        
    prompt += (
        "Respond ONLY with a JSON object in the following format:\n"
        "{\n"
        "  \"rejoinder_paragraphs\": [\n"
        "    {\"original_para\": \"Paragraph 1 from Counter\", \"reply_para\": \"That the contents of para 1 are denied... it is submitted that...\"}\n"
        "  ],\n"
        "  \"summary\": \"Brief summary of the rejoinder arguments\"\n"
        "}"
    )

    result = await gemini_client.generate_json(
        prompt=prompt,
        system_instruction=SYSTEM_INSTRUCTION,
        temperature=0.2,
    )
    
    try:
        response = RejoinderResponse(
            rejoinder_paragraphs=[
                {
                    "original_para": obj.get("original_para", ""),
                    "reply_para": obj.get("reply_para", "")
                }
                for obj in result.get("rejoinder_paragraphs", [])
            ],
            summary=result.get("summary", "")
        )
    except Exception as e:
        logger.error(f"Failed to parse Rejoinder JSON: {e}")
        response = RejoinderResponse(
            summary="AI analysis completed. Review the raw response.",
            raw_response=str(result)
        )
        
    return response
