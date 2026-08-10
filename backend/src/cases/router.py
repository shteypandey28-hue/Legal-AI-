"""
LexDraft AI — Case Router
===========================
API endpoints for case management (CRUD + statistics).
"""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional
from src.core.database import get_db
from src.auth.dependencies import get_current_user
from src.auth.models import User
from src.cases.schemas import (
    CaseCreate, CaseUpdate, CaseResponse, CaseListResponse, CaseStats
)
from src.cases import service as case_service

router = APIRouter(prefix="/cases", tags=["Cases"])


@router.post("", response_model=CaseResponse, status_code=201)
async def create_case(
    data: CaseCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Create a new legal case."""
    return await case_service.create_case(db, user.id, data)


@router.get("", response_model=CaseListResponse)
async def list_cases(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    matter_type: Optional[str] = None,
    stage: Optional[str] = None,
    search: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """List all cases for the current user with filtering and pagination."""
    return await case_service.list_cases(
        db, user.id, page, page_size, matter_type, stage, search
    )


@router.get("/stats", response_model=CaseStats)
async def get_case_stats(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Get dashboard statistics for the user's cases."""
    return await case_service.get_case_stats(db, user.id)


@router.get("/{case_id}", response_model=CaseResponse)
async def get_case(
    case_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Retrieve a single case by ID."""
    return await case_service.get_case(db, case_id, user.id)


@router.put("/{case_id}", response_model=CaseResponse)
async def update_case(
    case_id: int,
    data: CaseUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Update an existing case."""
    return await case_service.update_case(db, case_id, user.id, data)


@router.delete("/{case_id}", status_code=204)
async def delete_case(
    case_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Delete a case and all associated data."""
    await case_service.delete_case(db, case_id, user.id)
