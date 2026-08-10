"""
LexDraft AI — Auth Models
=========================
User ORM model for authentication and authorization.
"""

from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, DateTime, Boolean, Enum as SQLEnum
from src.core.database import Base
import enum


class UserRole(str, enum.Enum):
    """User roles within the platform."""
    ADVOCATE = "advocate"
    SENIOR_ADVOCATE = "senior_advocate"
    JUNIOR_ADVOCATE = "junior_advocate"
    LEGAL_CLERK = "legal_clerk"
    ADMIN = "admin"
    LEGAL_PROFESSIONAL = "legal_professional"
    LAW_STUDENT = "law_student"
    OTHER = "other"


class User(Base):
    """User account model."""

    __tablename__ = "users"

    id = Column(Integer, primary_key=True, autoincrement=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    role = Column(SQLEnum(UserRole), default=UserRole.ADVOCATE, nullable=False)
    bar_council_id = Column(String(100), nullable=True)
    verification_id = Column(String(100), nullable=True)
    phone = Column(String(20), nullable=True)
    firm_name = Column(String(255), nullable=True)
    is_onboarded = Column(Boolean, default=False, nullable=False)
    preferred_courts = Column(String(500), nullable=True)
    practice_areas = Column(String(500), nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
