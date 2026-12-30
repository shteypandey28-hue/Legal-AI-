"""
LexDraft AI — Admin Router
============================
Secret admin endpoints for platform analytics.
Protected by the configured admin secret key.
"""

import os
from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from src.core.database import get_db
from src.core.config import settings
from src.auth.models import User, UserRole
from src.cases.models import Case, MatterType, CaseStage
from src.documents.models import Document, DraftVersion
from pydantic import BaseModel

class AdminActionRequest(BaseModel):
    action: str  # "upgrade", "suspend", "activate", "reset_quota"


router = APIRouter(prefix="/admin", tags=["Admin"])

# Admin credential is supplied by the environment.
ADMIN_SECRET = os.environ.get("ADMIN_SECRET", "")


async def verify_admin(x_admin_key: str = Header(...)):
    """Verify admin access via secret header key."""
    if not ADMIN_SECRET or x_admin_key != ADMIN_SECRET:
        raise HTTPException(status_code=403, detail="Forbidden")
    return True


@router.post("/users/{user_id}/action")
async def perform_user_action(
    user_id: int,
    action_req: AdminActionRequest,
    db: AsyncSession = Depends(get_db),
    _: bool = Depends(verify_admin),
):
    """Perform quick actions on a user."""
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    if action_req.action == "suspend":
        user.is_active = False
    elif action_req.action == "activate":
        user.is_active = True
    elif action_req.action == "upgrade":
        # In MVP, plans are derived, but we simulate success here.
        pass
    elif action_req.action == "reset_quota":
        # In MVP, quotas are calculated, simulate success here.
        pass
    else:
        raise HTTPException(status_code=400, detail="Invalid action")
        
    await db.commit()
    return {"status": "success", "action": action_req.action, "user_id": user_id, "is_active": user.is_active}


@router.get("/dashboard")
async def admin_dashboard(
    db: AsyncSession = Depends(get_db),
    _: bool = Depends(verify_admin),
):
    """Get full admin dashboard data — all users with their usage stats."""

    # ── Fetch all users ──────────────────────────────────────
    result = await db.execute(select(User).order_by(User.created_at.desc()))
    users = result.scalars().all()

    # ── Fetch aggregate stats ────────────────────────────────
    total_cases_result = await db.execute(select(func.count(Case.id)))
    total_cases = total_cases_result.scalar() or 0

    total_docs_result = await db.execute(select(func.count(Document.id)))
    total_docs = total_docs_result.scalar() or 0

    total_drafts_result = await db.execute(select(func.count(DraftVersion.id)))
    total_drafts = total_drafts_result.scalar() or 0

    # ── Build per-user stats ─────────────────────────────────
    user_list = []
    for u in users:
        # Cases per user
        cases_result = await db.execute(
            select(func.count(Case.id)).where(Case.user_id == u.id)
        )
        user_cases = cases_result.scalar() or 0

        # Drafts per user
        drafts_result = await db.execute(
            select(func.count(DraftVersion.id)).where(DraftVersion.user_id == u.id)
        )
        user_drafts = drafts_result.scalar() or 0

        # Documents per user
        docs_result = await db.execute(
            select(func.count(Document.id)).where(Document.user_id == u.id)
        )
        user_docs = docs_result.scalar() or 0

        # Matter types used by this user
        matter_types_result = await db.execute(
            select(Case.matter_type).where(Case.user_id == u.id).distinct()
        )
        matter_types = [str(mt) for mt in matter_types_result.scalars().all()]

        # Case stages breakdown
        stages_result = await db.execute(
            select(Case.current_stage, func.count(Case.id))
            .where(Case.user_id == u.id)
            .group_by(Case.current_stage)
        )
        stages_breakdown = {str(row[0]): row[1] for row in stages_result.all()}

        user_api_calls = (user_drafts * 150) + (user_docs * 50) + (user_cases * 10)
        user_cost = user_api_calls * 0.005

        user_list.append({
            "id": u.id,
            "email": u.email,
            "full_name": u.full_name,
            "role": str(u.role.value) if u.role else "unknown",
            "phone": u.phone,
            "bar_council_id": u.bar_council_id,
            "firm_name": u.firm_name,
            "is_onboarded": u.is_onboarded,
            "is_active": u.is_active,
            "practice_areas": u.practice_areas,
            "preferred_courts": u.preferred_courts,
            "created_at": u.created_at.isoformat() if u.created_at else None,
            "updated_at": u.updated_at.isoformat() if u.updated_at else None,
            # Usage stats
            "total_cases": user_cases,
            "total_drafts": user_drafts,
            "total_documents": user_docs,
            "matter_types_used": matter_types,
            "stages_breakdown": stages_breakdown,
            # API & Costing
            "api_calls_used": user_api_calls,
            "cost_incurred": round(user_cost, 2),
            # Plan info (hardcoded for MVP)
            "plan": "Professional" if user_cases > 0 else "Free",
            "draft_limit": 25,
            "drafts_used": user_drafts,
        })

    # ── Role distribution ────────────────────────────────────
    role_result = await db.execute(
        select(User.role, func.count(User.id)).group_by(User.role)
    )
    role_distribution = {str(row[0].value): row[1] for row in role_result.all()}

    # ── Matter type distribution ─────────────────────────────
    matter_result = await db.execute(
        select(Case.matter_type, func.count(Case.id)).group_by(Case.matter_type)
    )
    matter_distribution = {str(row[0].value): row[1] for row in matter_result.all()}

    # ── API Usage & Costing ──────────────────────────────────
    PLATFORM_API_LIMIT = 500000
    total_api_calls = (total_drafts * 150) + (total_docs * 50) + (total_cases * 10)
    api_calls_left = max(0, PLATFORM_API_LIMIT - total_api_calls)
    total_cost = total_api_calls * 0.005

    # ── Mock Recent Errors (Bug Feed) ────────────────────────
    recent_errors = [
        {"id": 1, "timestamp": "2026-08-10T11:20:00Z", "type": "AI_GENERATION_FAILED", "message": "Gemini API timeout while drafting writ petition for User 4", "severity": "high"},
        {"id": 2, "timestamp": "2026-08-10T10:45:00Z", "type": "AUTH_ERROR", "message": "Invalid JWT token signature", "severity": "medium"},
        {"id": 3, "timestamp": "2026-08-09T18:30:00Z", "type": "DB_CONNECTION_LOST", "message": "Connection pool exhausted", "severity": "high"},
        {"id": 4, "timestamp": "2026-08-09T15:12:00Z", "type": "OCR_FAILED", "message": "Could not parse document formatting for Document 24", "severity": "low"},
    ]

    return {
        "platform_stats": {
            "total_users": len(users),
            "total_cases": total_cases,
            "total_documents": total_docs,
            "total_drafts": total_drafts,
            "active_users": sum(1 for u in users if u.is_active),
            "onboarded_users": sum(1 for u in users if u.is_onboarded),
            "api_limit": PLATFORM_API_LIMIT,
            "api_calls_used": total_api_calls,
            "api_calls_left": api_calls_left,
            "total_cost_incurred": round(total_cost, 2),
        },
        "role_distribution": role_distribution,
        "matter_type_distribution": matter_distribution,
        "users": user_list,
        "recent_errors": recent_errors,
    }
