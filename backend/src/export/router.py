"""
LexDraft AI — Export Router
=============================
API endpoints for document export (DOCX/PDF).
"""

from fastapi import APIRouter, Depends
from fastapi.responses import FileResponse
from sqlalchemy.ext.asyncio import AsyncSession
from src.core.database import get_db
from src.auth.dependencies import get_current_user
from src.auth.models import User
from src.export.schemas import ExportRequest, ExportResponse
from src.export import service as export_service

router = APIRouter(prefix="/export", tags=["Export"])


@router.post("", response_model=ExportResponse)
async def export_document(
    request: ExportRequest,
    user: User = Depends(get_current_user),
):
    """Export content to DOCX or PDF format."""
    return await export_service.export_document(request)


@router.get("/download/{filename}")
async def download_export(
    filename: str,
    user: User = Depends(get_current_user),
):
    """Download an exported file."""
    import os
    from src.core.config import settings

    file_path = os.path.join(settings.UPLOAD_DIR, "exports", filename)
    if not os.path.exists(file_path):
        from src.core.exceptions import NotFoundException
        raise NotFoundException(resource="Export file", identifier=filename)

    media_type = (
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        if filename.endswith(".docx")
        else "application/pdf"
    )

    return FileResponse(
        path=file_path,
        filename=filename,
        media_type=media_type,
    )
