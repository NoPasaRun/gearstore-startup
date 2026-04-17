from fastapi import APIRouter, Depends
from modules.location.models import Region
from service.orm.connection import create_session
from service.redis import CacheManager
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload


router = APIRouter(prefix="/location", tags=["location"])
cache_manager = CacheManager()


@router.get("/list/")
@cache_manager.cache(Region.REGION_CACHE_KEY, expire=600)
async def get_cities(session: AsyncSession = Depends(create_session)):
    regions = await Region.all(
        session,
        options=(joinedload(Region.cities),)
    )
    return [await r.as_dict(extra={"cities"}) for r in regions]
