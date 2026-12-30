from sqlalchemy import Column, Integer, String, Text, ForeignKey, Enum as SQLEnum, JSON, DateTime, Boolean
from sqlalchemy.orm import relationship
from src.core.database import Base
from datetime import datetime, timezone
import enum

class LibraryCategory(str, enum.Enum):
    CONSTITUTION = "Constitution"
    ACT = "Act"
    RULE = "Rule"
    GOVERNMENT_ORDER = "Government Order"
    JUDGMENT = "Judgment"
    LEGAL_PRINCIPLE = "Legal Principle"
    LEGAL_PROCEDURE = "Legal Procedure"

class LegalStatus(str, enum.Enum):
    CURRENT = "CURRENT"
    AMENDED = "AMENDED"
    REPEALED = "REPEALED"
    REPLACED = "REPLACED"
    SUPERSEDED = "SUPERSEDED"
    HISTORICAL = "HISTORICAL / LEGACY"
    REQUIRES_VERIFICATION = "REQUIRES VERIFICATION"

class LibraryItem(Base):
    """Authoritative legal resources for the global library."""
    __tablename__ = "library_items"

    id = Column(Integer, primary_key=True, autoincrement=True)
    title = Column(String(500), nullable=False)
    category = Column(SQLEnum(LibraryCategory), nullable=False, index=True)
    sub_category = Column(String(255), nullable=True) # e.g. "Service Rules", "Supreme Court"
    
    # Text content (structured text for articles/rules, facts/ratio for judgments)
    authoritative_text = Column(Text, nullable=False)
    
    # AI/Summary explanations (kept strictly separate)
    ai_explanation = Column(Text, nullable=True)
    
    status = Column(SQLEnum(LegalStatus), default=LegalStatus.CURRENT, nullable=False)
    
    # Specific fields based on category
    metadata_json = Column(JSON, nullable=True) 
    # Can contain: citation, court, judge, date, department, go_number, act_number, related_ids
    
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    bookmarks = relationship("LibraryBookmark", back_populates="library_item", cascade="all, delete-orphan")
    notes = relationship("LibraryNote", back_populates="library_item", cascade="all, delete-orphan")


class LibraryBookmark(Base):
    """User bookmarks for library items."""
    __tablename__ = "library_bookmarks"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    library_item_id = Column(Integer, ForeignKey("library_items.id"), nullable=False, index=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)

    library_item = relationship("LibraryItem", back_populates="bookmarks")


class LibraryNote(Base):
    """User private notes for library items."""
    __tablename__ = "library_notes"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    library_item_id = Column(Integer, ForeignKey("library_items.id"), nullable=False, index=True)
    note_content = Column(Text, nullable=False)
    is_private = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)

    library_item = relationship("LibraryItem", back_populates="notes")
