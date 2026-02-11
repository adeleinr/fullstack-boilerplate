from datetime import datetime
from typing import Optional
import strawberry


@strawberry.type
class StickyNotes:
    id: int
    text: Optional[str] = ""
    created_datetime: Optional[datetime] = None
    user_id: Optional[int] = None


@strawberry.type
class StickyNotesNotFound:
    message: str = "Couldn't find sticky notes with the supplied id"


@strawberry.type
class StickyNotesDeleted:
    message: str = "Sticky Notes deleted"