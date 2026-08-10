"""
LexDraft AI — Prompt Builder
==============================
Constructs structured prompts for Gemini from case data and documents.
Never sends raw documents — always organizes context into structured sections.
"""

from typing import Optional, List
from src.cases.schemas import CaseResponse
from src.ai.templates.prompts import (
    WRIT_PETITION_TEMPLATE,
    COUNTER_AFFIDAVIT_TEMPLATE,
    REJOINDER_TEMPLATE,
    REPRESENTATION_TEMPLATE,
    CASE_SUMMARY_TEMPLATE,
    COURT_OBJECTION_TEMPLATE,
    LEGAL_NOTICE_TEMPLATE,
    SYNOPSIS_TEMPLATE,
)


def build_case_details(case: CaseResponse) -> str:
    """Format case details into a structured text block."""
    details = []
    details.append(f"Case Title: {case.case_title}")
    details.append(f"Matter Type: {case.matter_type.value.replace('_', ' ').title()}")
    details.append(f"Current Stage: {case.current_stage.value.replace('_', ' ').title()}")

    if case.case_number:
        details.append(f"Case Number: {case.case_number}")

    details.append(f"\nPETITIONER/CLIENT:")
    details.append(f"  Name: {case.client_name}")
    if case.father_name:
        details.append(f"  Father's Name: {case.father_name}")
    if case.department:
        details.append(f"  Department: {case.department}")
    if case.designation:
        details.append(f"  Designation: {case.designation}")
    if case.employee_id:
        details.append(f"  Employee ID: {case.employee_id}")

    if case.petitioner:
        details.append(f"\nFull Petitioner Description: {case.petitioner}")

    details.append(f"\nRESPONDENT:")
    if case.respondent:
        details.append(f"  {case.respondent}")
    if case.opposite_party:
        details.append(f"  Opposite Party: {case.opposite_party}")

    details.append(f"\nCOURT:")
    details.append(f"  {case.court or 'High Court of Judicature at Allahabad'}")
    if case.bench:
        details.append(f"  Bench: {case.bench}")
    if case.judge:
        details.append(f"  Before: {case.judge}")

    details.append(f"\nLEGAL TEAM:")
    if case.advocate:
        details.append(f"  Advocate: {case.advocate}")
    if case.senior_advocate:
        details.append(f"  Senior Advocate: {case.senior_advocate}")

    return "\n".join(details)


def build_timeline(case: CaseResponse) -> str:
    """Format timeline from case data."""
    if not case.timeline_json:
        return "No timeline available. Generate timeline from documents."

    timeline_lines = ["CHRONOLOGICAL TIMELINE:"]
    for event in case.timeline_json:
        date = event.get("date", "Unknown date")
        description = event.get("event", event.get("description", ""))
        timeline_lines.append(f"  {date}: {description}")

    return "\n".join(timeline_lines)


def build_draft_prompt(
    document_type: str,
    case: CaseResponse,
    documents_text: str,
    instructions: str = "",
    petition_text: str = "",
    counter_text: str = "",
    objection_text: str = "",
) -> str:
    """
    Build a structured prompt for document generation.

    Args:
        document_type: Type of document to generate.
        case: Case data.
        documents_text: Extracted text from all case documents.
        instructions: Lawyer's additional instructions.
        petition_text: Original petition text (for counter/rejoinder).
        counter_text: Counter affidavit text (for rejoinder).
        objection_text: Court objection text.

    Returns:
        Formatted prompt string.
    """
    case_details = build_case_details(case)
    timeline = build_timeline(case)

    # Select appropriate template
    template_map = {
        "writ_petition": WRIT_PETITION_TEMPLATE,
        "counter_affidavit": COUNTER_AFFIDAVIT_TEMPLATE,
        "rejoinder": REJOINDER_TEMPLATE,
        "representation": REPRESENTATION_TEMPLATE,
        "case_summary": CASE_SUMMARY_TEMPLATE,
        "court_objection": COURT_OBJECTION_TEMPLATE,
        "legal_notice": LEGAL_NOTICE_TEMPLATE,
        "synopsis": SYNOPSIS_TEMPLATE,
        "list_of_dates": SYNOPSIS_TEMPLATE,
    }

    template = template_map.get(document_type, WRIT_PETITION_TEMPLATE)

    # Fill in the template
    try:
        prompt = template.format(
            case_details=case_details,
            documents_text=documents_text[:15000],  # Limit context size
            timeline=timeline,
            instructions=instructions or "Use best legal judgment based on the case materials.",
            petition_text=petition_text[:10000] if petition_text else "Not available",
            counter_text=counter_text[:10000] if counter_text else "Not available",
            objection_text=objection_text[:5000] if objection_text else "Not available",
        )
    except KeyError:
        # Fallback: some templates may not use all variables
        prompt = template.format_map({
            "case_details": case_details,
            "documents_text": documents_text[:15000],
            "timeline": timeline,
            "instructions": instructions or "Use best legal judgment.",
            "petition_text": petition_text or "Not available",
            "counter_text": counter_text or "Not available",
            "objection_text": objection_text or "Not available",
        })

    return prompt


def build_chat_context(
    case: CaseResponse,
    documents_text: str,
    conversation_history: list,
    new_message: str,
) -> str:
    """Build a chat prompt with case context and conversation history."""
    case_details = build_case_details(case)
    timeline = build_timeline(case)

    context = f"""CASE CONTEXT:
{case_details}

TIMELINE:
{timeline}

CASE DOCUMENTS:
{documents_text[:12000]}

"""

    # Add conversation history
    if conversation_history:
        context += "PREVIOUS CONVERSATION:\n"
        for msg in conversation_history[-10:]:  # Last 10 messages
            role = "LAWYER" if msg.get("role") == "user" else "AI"
            context += f"{role}: {msg.get('content', '')}\n"
        context += "\n"

    context += f"LAWYER'S QUESTION:\n{new_message}\n"
    context += "\nProvide a detailed, legally accurate response based on the case materials above."

    return context
