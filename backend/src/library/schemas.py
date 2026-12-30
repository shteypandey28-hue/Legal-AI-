from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from src.library.models import LibraryCategory, LegalStatus

class LibraryItemBase(BaseModel):
    title: str
    category: LibraryCategory
    sub_category: Optional[str] = None
    authoritative_text: str
    ai_explanation: Optional[str] = None
    status: LegalStatus = LegalStatus.CURRENT
    metadata_json: Optional[Dict[str, Any]] = None

class LibraryItemCreate(LibraryItemBase):
    pass

class LibraryItemResponse(LibraryItemBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class LibrarySearchRequest(BaseModel):
    query: str
    category: Optional[LibraryCategory] = None
    status: Optional[LegalStatus] = None

class LibraryBookmarkResponse(BaseModel):
    id: int
    library_item_id: int
    created_at: datetime

    class Config:
        from_attributes = True

class LibraryNoteCreate(BaseModel):
    note_content: str

class LibraryNoteResponse(BaseModel):
    id: int
    library_item_id: int
    note_content: str
    is_private: bool
    created_at: datetime

    class Config:
        from_attributes = True
