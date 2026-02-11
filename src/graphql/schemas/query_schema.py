import strawberry
from strawberry.types import Info

from src.graphql.resolvers.stickynote_resolver import get_stickynote, get_stickynotes
from src.graphql.resolvers.user_resolver import get_user, get_users
from src.graphql.scalars.stickynotes_scalar import StickyNotes
from src.graphql.scalars.user_scalar import User


@strawberry.type
class Query:

    @strawberry.field
    async def users(self, info: Info) -> list[User]:
        """Get all users."""
        return await get_users(info)

    @strawberry.field
    async def user(self, info: Info, user_id: int) -> User:
        """Get user by id."""
        return await get_user(user_id, info)

    @strawberry.field
    async def stickynotes(self, info: Info) -> list[StickyNotes]:
        """Get all stickynotes."""
        return await get_stickynotes(info)

    @strawberry.field
    async def stickynote(self, info: Info, stickynote_id: int) -> StickyNotes:
        """Get stickynote by id."""
        return await get_stickynote(stickynote_id, info)