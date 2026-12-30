"""
LexDraft AI — Export Service
==============================
Document export to DOCX and PDF formats with legal formatting.
"""

import os
import uuid
import logging
import re
from pathlib import Path
from typing import Optional
from src.export.schemas import ExportRequest, ExportResponse
from src.core.config import settings

logger = logging.getLogger("lexdraft.export")


async def export_document(request: ExportRequest) -> ExportResponse:
    """
    Export content to DOCX or PDF format.

    Args:
        request: Export request with content and formatting options.

    Returns:
        ExportResponse with file path and metadata.
    """
    if request.format.lower() == "docx":
        return await _export_docx(request)
    elif request.format.lower() == "pdf":
        return await _export_pdf(request)
    else:
        raise ValueError(f"Unsupported export format: {request.format}")


async def _export_docx(request: ExportRequest) -> ExportResponse:
    """Generate a DOCX file with legal formatting."""
    try:
        from docx import Document
        from docx.shared import Inches, Pt, Cm
        from docx.enum.text import WD_ALIGN_PARAGRAPH
        from docx.enum.style import WD_STYLE_TYPE

        doc = Document()

        # ── Page Setup ───────────────────────────────────────
        section = doc.sections[0]
        section.top_margin = Cm(2.54)
        section.bottom_margin = Cm(2.54)
        section.left_margin = Cm(3.17)
        section.right_margin = Cm(2.54)

        # ── Header ───────────────────────────────────────────
        if request.court:
            header_para = doc.add_paragraph()
            header_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
            run = header_para.add_run(f"IN THE {request.court.upper()}")
            run.bold = True
            run.font.size = Pt(14)
            run.font.name = "Times New Roman"

        if request.case_number:
            case_para = doc.add_paragraph()
            case_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
            run = case_para.add_run(f"WRIT PETITION (S) No. {request.case_number}")
            run.bold = True
            run.font.size = Pt(12)
            run.font.name = "Times New Roman"

        doc.add_paragraph()  # Spacer

        # ── Content ──────────────────────────────────────────
        # Parse content (may contain markdown-like formatting)
        lines = request.content.split("\n")
        
        table_data = []

        def flush_table_docx():
            if not table_data:
                return
            
            cols = len(table_data[0])
            table = doc.add_table(rows=0, cols=cols)
            table.style = 'Table Grid'
            
            for i, row_data in enumerate(table_data):
                if i == 1 and all(c.replace('-', '').strip() == '' for c in row_data):
                    continue
                
                row_cells = table.add_row().cells
                for j, cell_text in enumerate(row_data):
                    if j < cols:
                        parts = re.split(r'(\*\*.*?\*\*)', cell_text.strip())
                        para = row_cells[j].paragraphs[0]
                        for part in parts:
                            if part.startswith("**") and part.endswith("**"):
                                run = para.add_run(part[2:-2])
                                run.bold = True
                            else:
                                run = para.add_run(part)
                            run.font.size = Pt(11)
                            run.font.name = "Times New Roman"
            doc.add_paragraph()
            table_data.clear()

        for line in lines:
            stripped = line.strip()
            
            if stripped.startswith("|") and stripped.endswith("|"):
                row = [c.strip() for c in stripped.split("|")[1:-1]]
                table_data.append(row)
                continue
            else:
                flush_table_docx()

            if not stripped:
                doc.add_paragraph()
                continue

            if stripped.startswith("# "):
                para = doc.add_paragraph()
                para.alignment = WD_ALIGN_PARAGRAPH.CENTER
                run = para.add_run(stripped[2:])
                run.bold = True
                run.font.size = Pt(14)
                run.font.name = "Times New Roman"
            elif stripped.startswith("## "):
                para = doc.add_paragraph()
                run = para.add_run(stripped[3:])
                run.bold = True
                run.underline = True
                run.font.size = Pt(11)
                run.font.name = "Times New Roman"
            elif stripped.startswith("### "):
                para = doc.add_paragraph()
                run = para.add_run(stripped[4:].strip())
                run.bold = True
                run.underline = True
                run.font.size = Pt(11)
                run.font.name = "Times New Roman"
            elif stripped.isupper() and len(stripped) > 3:
                para = doc.add_paragraph()
                para.alignment = WD_ALIGN_PARAGRAPH.CENTER
                run = para.add_run(stripped)
                run.bold = True
                run.font.size = Pt(12)
                run.font.name = "Times New Roman"
            else:
                para = doc.add_paragraph()
                # Handle bold markers (**text**)
                parts = re.split(r'(\*\*.*?\*\*)', stripped)
                for part in parts:
                    if part.startswith("**") and part.endswith("**"):
                        run = para.add_run(part[2:-2])
                        run.bold = True
                    else:
                        run = para.add_run(part)
                    run.font.size = Pt(11)
                    run.font.name = "Times New Roman"

                # Set paragraph spacing
                para.paragraph_format.space_after = Pt(6)
                para.paragraph_format.line_spacing = 1.5

        flush_table_docx()

        # ── Footer ───────────────────────────────────────────
        if request.advocate:
            doc.add_paragraph()
            doc.add_paragraph()
            advocate_para = doc.add_paragraph()
            advocate_para.alignment = WD_ALIGN_PARAGRAPH.RIGHT
            run = advocate_para.add_run(f"Advocate: {request.advocate}")
            run.font.size = Pt(11)
            run.font.name = "Times New Roman"

        # ── Save ─────────────────────────────────────────────
        export_dir = Path(settings.UPLOAD_DIR) / "exports"
        export_dir.mkdir(parents=True, exist_ok=True)

        filename = f"{uuid.uuid4().hex}_{request.title.replace(' ', '_')}.docx"
        file_path = export_dir / filename

        doc.save(str(file_path))
        file_size = os.path.getsize(str(file_path))

        logger.info(f"DOCX exported [{file_size} bytes]")

        return ExportResponse(
            filename=filename,
            file_path=str(file_path),
            format="docx",
            size_bytes=file_size,
        )

    except Exception as e:
        logger.error(f"DOCX export error: {type(e).__name__}")
        raise


async def _export_pdf(request: ExportRequest) -> ExportResponse:
    """Generate a PDF file with legal formatting."""
    try:
        from reportlab.lib.pagesizes import A4
        from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
        from reportlab.lib.units import cm
        from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
        from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_RIGHT
        from reportlab.lib import colors

        export_dir = Path(settings.UPLOAD_DIR) / "exports"
        export_dir.mkdir(parents=True, exist_ok=True)

        filename = f"{uuid.uuid4().hex}_{request.title.replace(' ', '_')}.pdf"
        file_path = export_dir / filename

        doc = SimpleDocTemplate(
            str(file_path),
            pagesize=A4,
            topMargin=2.54 * cm,
            bottomMargin=2.54 * cm,
            leftMargin=3.17 * cm,
            rightMargin=2.54 * cm,
        )

        styles = getSampleStyleSheet()

        # Custom styles for legal documents
        styles.add(ParagraphStyle(
            "LegalTitle",
            parent=styles["Heading1"],
            fontName="Times-Bold",
            fontSize=14,
            alignment=TA_CENTER,
            spaceAfter=12,
        ))
        styles.add(ParagraphStyle(
            "LegalHeading",
            parent=styles["Heading2"],
            fontName="Times-Bold",
            fontSize=12,
            spaceAfter=8,
        ))
        styles.add(ParagraphStyle(
            "LegalBody",
            parent=styles["Normal"],
            fontName="Times-Roman",
            fontSize=11,
            alignment=TA_JUSTIFY,
            spaceAfter=6,
            leading=16,
        ))
        styles.add(ParagraphStyle(
            "LegalRight",
            parent=styles["Normal"],
            fontName="Times-Roman",
            fontSize=11,
            alignment=TA_RIGHT,
        ))

        elements = []

        # Header
        if request.court:
            elements.append(Paragraph(
                f"IN THE {request.court.upper()}", styles["LegalTitle"]
            ))

        if request.case_number:
            elements.append(Paragraph(
                f"WRIT PETITION (S) No. {request.case_number}", styles["LegalTitle"]
            ))

        elements.append(Spacer(1, 20))

        # Content
        lines = request.content.split("\n")
        table_data = []

        def flush_table_pdf():
            if not table_data:
                return
            
            cleaned_data = []
            for i, row in enumerate(table_data):
                if i == 1 and all(c.replace('-', '').strip() == '' for c in row):
                    continue
                
                formatted_row = []
                for cell in row:
                    clean_cell = re.sub(r'\*\*(.*?)\*\*', r'<b>\1</b>', cell.strip())
                    formatted_row.append(Paragraph(clean_cell, styles["LegalBody"]))
                cleaned_data.append(formatted_row)
            
            if cleaned_data:
                t = Table(cleaned_data)
                t.setStyle(TableStyle([
                    ('BACKGROUND', (0, 0), (-1, 0), colors.lightgrey),
                    ('TEXTCOLOR', (0, 0), (-1, 0), colors.black),
                    ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
                    ('FONTNAME', (0, 0), (-1, 0), 'Times-Bold'),
                    ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
                    ('BACKGROUND', (0, 1), (-1, -1), colors.white),
                    ('GRID', (0, 0), (-1, -1), 1, colors.black),
                    ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
                ]))
                elements.append(t)
                elements.append(Spacer(1, 10))
            table_data.clear()

        for line in lines:
            stripped = line.strip()
            
            if stripped.startswith("|") and stripped.endswith("|"):
                row = [c.strip() for c in stripped.split("|")[1:-1]]
                table_data.append(row)
                continue
            else:
                flush_table_pdf()

            if not stripped:
                elements.append(Spacer(1, 8))
                continue

            # Clean HTML/markdown for ReportLab
            clean_line = re.sub(r'\*\*(.*?)\*\*', r'<b>\1</b>', stripped)

            if stripped.startswith("# "):
                elements.append(Paragraph(stripped[2:], styles["LegalTitle"]))
            elif stripped.startswith("## "):
                elements.append(Paragraph(stripped[3:], styles["LegalHeading"]))
            elif stripped.isupper() and len(stripped) > 3:
                elements.append(Paragraph(stripped, styles["LegalTitle"]))
            else:
                elements.append(Paragraph(clean_line, styles["LegalBody"]))
                
        flush_table_pdf()

        # Footer
        if request.advocate:
            elements.append(Spacer(1, 40))
            elements.append(Paragraph(
                f"Advocate: {request.advocate}", styles["LegalRight"]
            ))

        doc.build(elements)
        file_size = os.path.getsize(str(file_path))

        logger.info(f"PDF exported [{file_size} bytes]")

        return ExportResponse(
            filename=filename,
            file_path=str(file_path),
            format="pdf",
            size_bytes=file_size,
        )

    except Exception as e:
        logger.error(f"PDF export error: {type(e).__name__}")
        raise
