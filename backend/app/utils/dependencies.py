from gettext import gettext as _
from typing import Optional

from fastapi import Cookie, Depends, HTTPException, Path, status
from modules.car.models import CarBrand, CarGen, CarModel
from modules.detail.models import DetailType
from modules.location.models import City, Region
from modules.notification.models import Notification
from modules.product.models import Product
from modules.profile.models import Profile
from service.orm.connection import create_session
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from service.redis import CacheManager
from service.verification.settings import config


async def get_redis():
    return CacheManager()


async def get_profile_id(
    redis: CacheManager = Depends(get_redis),
    session_id: str | None = Cookie(None)
) -> int:
    if session_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=_("Client auth token not found"),
        )
    profile_id = await redis.get(config.auth.key_template.format(session_id))
    if isinstance(profile_id, str) and profile_id.isdigit():
        return int(profile_id)
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail=_("Server auth token not found"),
    )


async def authenticated(
    profile_id: int = Depends(get_profile_id),
    session: AsyncSession = Depends(create_session),
) -> Profile:
    return await profile_exists(profile_id, session)


async def profile_exists(
    profile_id: int | None = Path(ge=0),
    session: AsyncSession = Depends(create_session),
):
    profile = await Profile.get(
        session,
        profile_id == Profile.id,
        options=(
            joinedload(Profile.city).joinedload(City.region),
            joinedload(Profile.business_profile),
        ),
    )
    if profile is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=_("Profile not found")
        )
    return profile


async def authenticated_admin(profile: Profile = Depends(authenticated)) -> Profile:
    if not profile.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=_("Development admin panel only for admins"),
        )
    return profile


async def product_exists(
    product_id: int | None = Path(ge=0),
    session: AsyncSession = Depends(create_session),
):
    obj = await Product.get(
        session,
        Product.id == product_id,
        options=(
            joinedload(Product.car_gen)
            .joinedload(CarGen.car_model)
            .joinedload(CarModel.car_brand),
            joinedload(Product.detail_type),
            joinedload(Product.profile).joinedload(Profile.business_profile),
            joinedload(Product.profile).joinedload(Profile.city),
        ),
    )
    if not obj:
        raise HTTPException(
            detail=_("Product not found"),
            status_code=status.HTTP_404_NOT_FOUND,
        )
    return obj


async def car_brand_exists(
    brand_id: int | None = Path(ge=0),
    session: AsyncSession = Depends(create_session),
):
    obj = await CarBrand.get(session, CarBrand.id == brand_id)
    if not obj:
        raise HTTPException(
            detail=_("Car brand not found"),
            status_code=status.HTTP_404_NOT_FOUND,
        )
    return obj


async def car_model_exists(
    model_id: int | None = Path(ge=0),
    session: AsyncSession = Depends(create_session),
):
    obj = await CarModel.get(session, CarModel.id == model_id)
    if not obj:
        raise HTTPException(
            detail=_("Car model not found"),
            status_code=status.HTTP_404_NOT_FOUND,
        )
    return obj


async def car_exists(
    car_id: int | None = Path(ge=0),
    session: AsyncSession = Depends(create_session),
):
    obj = await CarGen.get(session, CarGen.id == car_id)
    if not obj:
        raise HTTPException(
            detail=_("Car not found"),
            status_code=status.HTTP_404_NOT_FOUND,
        )
    return obj


async def detail_type_exists(
    detail_type_id: Optional[int] = None,
    session: AsyncSession = Depends(create_session),
):
    return await DetailType.get(session, DetailType.id == detail_type_id)


async def notification_exists(
    notification_id: int | None = Path(ge=0),
    session: AsyncSession = Depends(create_session),
):
    obj = await Notification.get(session, Notification.id == notification_id)
    if not obj:
        raise HTTPException(
            detail=_("Notification not found"),
            status_code=status.HTTP_404_NOT_FOUND,
        )
    return obj
