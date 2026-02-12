from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    pass


# Register models
from .user_model import User  # noqa: E402, F401
from .stickynotes_model import StickyNotes  # noqa: E402, F401