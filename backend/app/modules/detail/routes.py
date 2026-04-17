from fastapi import APIRouter, Depends
from modules.detail.models import DetailType
from service.orm.connection import create_session
from service.redis import CacheManager
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

router = APIRouter(prefix="/type", tags=["detail"])
cache_manager = CacheManager()


@router.get("/list/")
@cache_manager.cache(DetailType.DETAIL_TYPE_CACHE_KEY, expire=600)
async def get_all_detail_types(session: AsyncSession = Depends(create_session)):
    return [
        await t.as_dict(extra={"sub_types"})
        for t in await DetailType.filter(
            session,
            DetailType.parent_type_id == None,
            options=(joinedload(DetailType.sub_types),),
        )
    ]
