"""
LexDraft AI — Auth Dependencies
================================
FastAPI dependencies for extracting and validating the current user.
"""

from fastapi import Depends, Header
from sqlalchemy.ext.asyncio import AsyncSession
from src.core.database import get_db
from src.core.security import decode_access_token
from src.core.exceptions import UnauthorizedException
from src.auth.models import User
from src.auth import service as auth_service
from typing import Optional


async def get_current_user(
    authorization: Optional[str] = Header(None),
    db: AsyncSession = Depends(get_db),
) -> User:
    """
    FastAPI dependency to extract and validate the current user from JWT.

    Usage:
        @router.get("/protected")
        async def protected_route(user: User = Depends(get_current_user)):
            ...
    """
    if not authorization:
        raise UnauthorizedException(detail="Authorization header required")

    # Extract Bearer token
    parts = authorization.split()
    if len(parts) != 2 or parts[0].lower() != "bearer":
        raise UnauthorizedException(detail="Invalid authorization format. Use: Bearer <token>")

    token = parts[1]
    payload = decode_access_token(token)

    if not payload:
        raise UnauthorizedException(detail="Invalid or expired token")

    user_id = payload.get("sub")
    if not user_id:
        raise UnauthorizedException(detail="Invalid token payload")

    user = await auth_service.get_user_by_id(db, int(user_id))
    return user
