"""
LexDraft AI — Case Service
===========================
Business logic for case CRUD operations and statistics.
"""

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from typing import Optional
from src.cases.models import Case, CaseStage
from src.cases.schemas import CaseCreate, CaseUpdate, CaseResponse, CaseListResponse, CaseStats
from src.core.exceptions import NotFoundException, ForbiddenException


async def create_case(db: AsyncSession, user_id: int, data: CaseCreate) -> CaseResponse:
    """Create a new legal case."""
    case = Case(user_id=user_id, **data.model_dump())
    db.add(case)
    await db.flush()
    await db.refresh(case)
    return CaseResponse.model_validate(case)


async def get_case(db: AsyncSession, case_id: int, user_id: int) -> CaseResponse:
    """
    Retrieve a single case by ID. Enforces ownership.

    Raises:
        NotFoundException: If case does not exist.
        ForbiddenException: If user does not own the case.
    """
    result = await db.execute(select(Case).where(Case.id == case_id))
    case = result.scalar_one_or_none()

    if not case:
        raise NotFoundException(resource="Case", identifier=str(case_id))
    if case.user_id != user_id:
        raise ForbiddenException(detail="You do not have access to this case")

    return CaseResponse.model_validate(case)


async def list_cases(
    db: AsyncSession,
    user_id: int,
    page: int = 1,
    page_size: int = 20,
    matter_type: Optional[str] = None,
    stage: Optional[str] = None,
    search: Optional[str] = None,
) -> CaseListResponse:
    """List cases for a user with optional filtering and pagination."""
    query = select(Case).where(Case.user_id == user_id)

    # Apply filters
    if matter_type:
        query = query.where(Case.matter_type == matter_type)
    if stage:
        query = query.where(Case.current_stage == stage)
    if search:
        query = query.where(
            Case.case_title.ilike(f"%{search}%")
            | Case.client_name.ilike(f"%{search}%")
            | Case.case_number.ilike(f"%{search}%")
        )

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # Apply pagination and ordering
    query = query.order_by(Case.updated_at.desc())
    query = query.offset((page - 1) * page_size).limit(page_size)

    result = await db.execute(query)
    cases = result.scalars().all()

    return CaseListResponse(
        cases=[CaseResponse.model_validate(c) for c in cases],
        total=total,
        page=page,
        page_size=page_size,
    )


async def update_case(
    db: AsyncSession, case_id: int, user_id: int, data: CaseUpdate
) -> CaseResponse:
    """
    Update a case. Only updates fields that are provided (non-None).

    Raises:
        NotFoundException: If case does not exist.
        ForbiddenException: If user does not own the case.
    """
    result = await db.execute(select(Case).where(Case.id == case_id))
    case = result.scalar_one_or_none()

    if not case:
        raise NotFoundException(resource="Case", identifier=str(case_id))
    if case.user_id != user_id:
        raise ForbiddenException(detail="You do not have access to this case")

    # Update only provided fields
    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(case, field, value)

    await db.flush()
    await db.refresh(case)
    return CaseResponse.model_validate(case)


async def delete_case(db: AsyncSession, case_id: int, user_id: int) -> None:
    """
    Delete a case. Enforces ownership.

    Raises:
        NotFoundException: If case does not exist.
        ForbiddenException: If user does not own the case.
    """
    result = await db.execute(select(Case).where(Case.id == case_id))
    case = result.scalar_one_or_none()

    if not case:
        raise NotFoundException(resource="Case", identifier=str(case_id))
    if case.user_id != user_id:
        raise ForbiddenException(detail="You do not have access to this case")

    await db.delete(case)


async def get_case_stats(db: AsyncSession, user_id: int) -> CaseStats:
    """Get dashboard statistics for the user's cases."""
    # Total cases
    total_result = await db.execute(
        select(func.count()).where(Case.user_id == user_id)
    )
    total = total_result.scalar() or 0

    # Active cases (not closed/decided)
    active_result = await db.execute(
        select(func.count()).where(
            and_(
                Case.user_id == user_id,
                Case.current_stage.notin_([CaseStage.CLOSED, CaseStage.DECIDED]),
            )
        )
    )
    active = active_result.scalar() or 0

    # Stage counts
    drafting_result = await db.execute(
        select(func.count()).where(
            and_(Case.user_id == user_id, Case.current_stage == CaseStage.DRAFTING)
        )
    )
    drafting = drafting_result.scalar() or 0

    filed_result = await db.execute(
        select(func.count()).where(
            and_(Case.user_id == user_id, Case.current_stage == CaseStage.FILED)
        )
    )
    filed = filed_result.scalar() or 0

    decided_result = await db.execute(
        select(func.count()).where(
            and_(Case.user_id == user_id, Case.current_stage == CaseStage.DECIDED)
        )
    )
    decided = decided_result.scalar() or 0

    # By matter type
    type_results = await db.execute(
        select(Case.matter_type, func.count())
        .where(Case.user_id == user_id)
        .group_by(Case.matter_type)
    )
    by_matter_type = {str(row[0].value): row[1] for row in type_results.all()}

    return CaseStats(
        total_cases=total,
        active_cases=active,
        drafting=drafting,
        filed=filed,
        decided=decided,
        by_matter_type=by_matter_type,
    )
