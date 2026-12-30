from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_
from typing import List, Optional
from src.core.database import get_db
from src.auth.dependencies import get_current_user
from src.auth.models import User
from src.library.models import LibraryItem, LibraryCategory, LibraryBookmark, LibraryNote, LegalStatus
from src.library.schemas import LibraryItemResponse, LibraryBookmarkResponse, LibraryNoteCreate, LibraryNoteResponse

router = APIRouter(prefix="/library", tags=["Library"])

@router.get("/items", response_model=List[LibraryItemResponse])
async def list_library_items(
    category: Optional[LibraryCategory] = None,
    search: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = select(LibraryItem)
    if category:
        query = query.where(LibraryItem.category == category)
    if search:
        query = query.where(
            or_(
                LibraryItem.title.ilike(f"%{search}%"),
                LibraryItem.authoritative_text.ilike(f"%{search}%")
            )
        )
    result = await db.execute(query.limit(50))
    return result.scalars().all()

@router.get("/items/{item_id}", response_model=LibraryItemResponse)
async def get_library_item(
    item_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = await db.execute(select(LibraryItem).where(LibraryItem.id == item_id))
    item = result.scalar_one_or_none()
    if not item:
        raise HTTPException(status_code=404, detail="Library item not found")
    return item

@router.post("/bookmarks/{item_id}", response_model=LibraryBookmarkResponse)
async def toggle_bookmark(
    item_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Check if exists
    result = await db.execute(
        select(LibraryBookmark).where(
            LibraryBookmark.user_id == current_user.id,
            LibraryBookmark.library_item_id == item_id
        )
    )
    existing = result.scalar_one_or_none()
    
    if existing:
        await db.delete(existing)
        await db.commit()
        # Return a deleted representation or empty
        return LibraryBookmarkResponse(id=existing.id, library_item_id=item_id, created_at=existing.created_at)
    else:
        new_bookmark = LibraryBookmark(user_id=current_user.id, library_item_id=item_id)
        db.add(new_bookmark)
        await db.commit()
        await db.refresh(new_bookmark)
        return new_bookmark

@router.get("/bookmarks", response_model=List[LibraryItemResponse])
async def get_my_bookmarks(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = select(LibraryItem).join(LibraryBookmark).where(LibraryBookmark.user_id == current_user.id)
    result = await db.execute(query)
    return result.scalars().all()

@router.post("/notes/{item_id}", response_model=LibraryNoteResponse)
async def add_note(
    item_id: int,
    note: LibraryNoteCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_note = LibraryNote(
        user_id=current_user.id,
        library_item_id=item_id,
        note_content=note.note_content
    )
    db.add(new_note)
    await db.commit()
    await db.refresh(new_note)
    return new_note

@router.get("/notes/{item_id}", response_model=List[LibraryNoteResponse])
async def get_notes_for_item(
    item_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = await db.execute(
        select(LibraryNote).where(
            LibraryNote.user_id == current_user.id,
            LibraryNote.library_item_id == item_id
        )
    )
    return result.scalars().all()
