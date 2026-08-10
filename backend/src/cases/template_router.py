"""
LexDraft AI — Template Router
=============================
API endpoints for managing Court Templates.
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List
from src.core.database import get_db
from src.auth.dependencies import get_current_user
from src.auth.models import User
from src.cases.template_models import CourtTemplate
from src.cases.template_schemas import CourtTemplateCreate, CourtTemplateUpdate, CourtTemplateResponse

router = APIRouter(prefix="/templates", tags=["Templates"])


@router.get("", response_model=List[CourtTemplateResponse])
async def list_templates(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """List all available court templates."""
    result = await db.execute(select(CourtTemplate).order_by(CourtTemplate.name))
    return result.scalars().all()


@router.get("/{template_id}", response_model=CourtTemplateResponse)
async def get_template(
    template_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Get a specific court template by ID."""
    template = await db.get(CourtTemplate, template_id)
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    return template


@router.post("", response_model=CourtTemplateResponse, status_code=201)
async def create_template(
    data: CourtTemplateCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Create a new court template."""
    # Check if name exists
    existing = await db.execute(select(CourtTemplate).where(CourtTemplate.name == data.name))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Template with this name already exists")
        
    template = CourtTemplate(**data.model_dump())
    db.add(template)
    await db.commit()
    await db.refresh(template)
    return template


@router.put("/{template_id}", response_model=CourtTemplateResponse)
async def update_template(
    template_id: int,
    data: CourtTemplateUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Update an existing court template."""
    template = await db.get(CourtTemplate, template_id)
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
        
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(template, key, value)
        
    await db.commit()
    await db.refresh(template)
    return template


@router.delete("/{template_id}", status_code=204)
async def delete_template(
    template_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Delete a court template."""
    template = await db.get(CourtTemplate, template_id)
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
        
    await db.delete(template)
    await db.commit()
    return None
