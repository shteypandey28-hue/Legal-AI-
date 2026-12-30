"""
LexDraft AI — OCR Service
===========================
Text extraction from uploaded documents.
Phase 1: Uses PyPDF2 and python-docx for text extraction.
Phase 2: Will integrate Google Document AI for full OCR including scanned PDFs.
"""

import logging
from pathlib import Path
from typing import Tuple, Optional

logger = logging.getLogger("lexdraft.ocr")


async def extract_text_from_file(file_path: str, file_type: str) -> Tuple[str, Optional[str], Optional[int]]:
    """
    Extract text from an uploaded file.

    Args:
        file_path: Absolute path to the file.
        file_type: File extension (pdf, docx, png, jpg).

    Returns:
        Tuple of (extracted_text, detected_language, page_count)
    """
    file_type = file_type.lower().strip(".")

    try:
        if file_type == "pdf":
            return await _extract_from_pdf(file_path)
        elif file_type in ("docx", "doc"):
            return await _extract_from_docx(file_path)
        elif file_type in ("png", "jpg", "jpeg", "tiff"):
            # Phase 2: Google Document AI
            return (
                "[OCR for images will be available in Phase 2 with Google Document AI integration]",
                "unknown",
                1,
            )
        else:
            return (f"Unsupported file type: {file_type}", None, None)
    except Exception as e:
        logger.error(f"Text extraction failed ({type(e).__name__})")
        return (f"Error extracting text: {str(e)}", None, None)


async def _extract_from_pdf(file_path: str) -> Tuple[str, Optional[str], Optional[int]]:
    """Extract text from a PDF file. Uses PyPDF2, falls back to Gemini Vision for scanned PDFs."""
    try:
        from PyPDF2 import PdfReader

        reader = PdfReader(file_path)
        page_count = len(reader.pages)
        text_parts = []

        for i, page in enumerate(reader.pages):
            page_text = page.extract_text() or ""
            if page_text.strip():
                text_parts.append(f"--- Page {i + 1} ---\n{page_text}")

        full_text = "\n\n".join(text_parts)
        
        # If no text was extracted, it's a scanned PDF. Use Gemini Vision OCR.
        if len(full_text.strip()) < 50:
            logger.info("PDF appears to be scanned. Using Gemini Vision for OCR...")
            from src.ai.gemini_client import gemini_client
            import base64
            
            with open(file_path, "rb") as f:
                pdf_data = f.read()
                
            prompt = "Extract all the text from this legal document exactly as written. Preserve the layout and paragraph structure. If it is in Hindi, output Hindi. If English, output English. If mixed, preserve the mixed languages."
            extracted_text = await gemini_client.generate(
                prompt=prompt,
                mime_type="application/pdf",
                file_data=pdf_data
            )
            full_text = extracted_text

        # Simple language detection
        language = _detect_language(full_text)

        return (full_text, language, page_count)
    except Exception as e:
        logger.error(f"PDF extraction error: {type(e).__name__}")
        return (f"Error reading PDF: {str(e)}", None, None)


async def _extract_from_docx(file_path: str) -> Tuple[str, Optional[str], Optional[int]]:
    """Extract text from a DOCX file using python-docx."""
    try:
        from docx import Document

        doc = Document(file_path)
        paragraphs = []

        for para in doc.paragraphs:
            if para.text.strip():
                paragraphs.append(para.text)

        full_text = "\n\n".join(paragraphs)

        # Estimate page count (roughly 400 words per page)
        word_count = len(full_text.split())
        page_count = max(1, word_count // 400)

        language = _detect_language(full_text)

        return (full_text, language, page_count)
    except Exception as e:
        logger.error(f"DOCX extraction error: {type(e).__name__}")
        return (f"Error reading DOCX: {str(e)}", None, None)


def _detect_language(text: str) -> str:
    """
    Simple language detection for Hindi/English/Mixed.
    Uses Unicode range detection for Devanagari script.
    """
    if not text:
        return "unknown"

    devanagari_count = sum(1 for c in text if '\u0900' <= c <= '\u097F')
    latin_count = sum(1 for c in text if c.isascii() and c.isalpha())
    total = devanagari_count + latin_count

    if total == 0:
        return "unknown"

    hindi_ratio = devanagari_count / total

    if hindi_ratio > 0.7:
        return "hindi"
    elif hindi_ratio > 0.2:
        return "mixed"
    else:
        return "english"
