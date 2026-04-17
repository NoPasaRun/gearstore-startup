import asyncio
from datetime import datetime
from gettext import gettext as _
from typing import List, Any, Dict, Literal, Optional
from sqlalchemy import or_, text

from fastapi import APIRouter, Body, Depends
from fastapi.exceptions import HTTPException
from modules.car.models import CarGen, CarModel, CarBrand
from modules.detail.models import DetailType
from modules.product.models import Product, ProductComplaint
from modules.product.schemes import (
    CreateProduct, FilterProduct,
    UpdateProduct, UpdateProductImage
)
from modules.profile.models import Profile
from service.logdan.base import Logger
from service.media.base import MediaObject, MediaStorage
from service.orm.connection import create_session
from service.redis.base import CacheManager
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload
from starlette import status
from starlette.responses import Response
from utils.dependencies import authenticated, product_exists
from utils.enums import MediaLoader, OrderBy
from utils.string import slugify

logger = Logger(name="product_warning", level="warn")
router = APIRouter(prefix="/product", tags=["product"])
cache_manager = CacheManager()


async def save_product_image(image: MediaObject):
    loader = MediaLoader(value=Product.DEFAULT_LOADER).get_loader()
    storage = MediaStorage(loader(Product.MEDIA_PATH))

    if image is not None:
        return await storage.save(image)
    return None


@router.get("/slug/")
@cache_manager.cache(Product.PRODUCT_SLUGS_CACHE_KEY)
async def get_all_slugs(
    session: AsyncSession = Depends(create_session),
):
    rows = await Product.execute(
        session, text(f"SELECT id, title from {Product.__tablename__}")
    )
    return ["-".join((slugify(row[1]), str(row[0]))) for row in rows]


@router.post("/")
async def create_profile_product(
    form: CreateProduct,
    profile: Profile = Depends(authenticated),
    session: AsyncSession = Depends(create_session),
):
    filenames = [await save_product_image(image) for image in form.images][
                : Product.IMAGE_LIMIT
                ]
    form.images = None

    obj = Product(
        **form.model_dump(exclude_none=True),
        profile_id=profile.id,
        filenames=filenames
    )

    if not await obj.save(session):
        raise HTTPException(
            detail=_("This product can't be created"),
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        )
    return Response(status_code=status.HTTP_201_CREATED)


@router.patch("/{product_id}/")
async def edit_profile_product(
        data: UpdateProduct,
        product: Product = Depends(product_exists),
        profile: Profile = Depends(authenticated),
        session: AsyncSession = Depends(create_session),
):
    obj = await Product.get(session, Product.id == product.id)
    if obj.profile_id != profile.id:
        raise HTTPException(
            detail=_("You have not enough permissions"),
            status_code=status.HTTP_403_FORBIDDEN,
        )
    obj.set_update_values(**data.model_dump(exclude_none=True))

    if not await obj.save(session):
        raise HTTPException(
            detail=_("Can't update this product"),
            status_code=status.HTTP_404_NOT_FOUND,
        )
    return await obj.as_dict(
        extra={"images", "car_brand", "car_model", "car_gen", "detail_type", "slug"}
    )


@router.delete("/{product_id}/")
async def delete_profile_product(
        product: Product = Depends(product_exists),
        profile: Profile = Depends(authenticated),
        session: AsyncSession = Depends(create_session),
):
    if product.profile_id != profile.id:
        raise HTTPException(
            detail=_("You have not enough permissions"),
            status_code=status.HTTP_403_FORBIDDEN,
        )
    if not await product.delete(session):
        raise HTTPException(
            detail=_("Can't delete this product"),
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        )
    return Response(status_code=status.HTTP_204_NO_CONTENT)


async def get_filtered_products(
    session: AsyncSession,
    filter: FilterProduct,
    profile: Optional[Profile] = None,
    with_extra_data: bool = False
):
    filters: List[Any] = [
        getattr(cls, attr) == getattr(filter, attr)
        for cls, attrs in zip(
            [Product, CarGen, CarModel, Profile], (
                ["car_gen_id", "condition", "profile_id"],
                ["car_model_id"],
                ["car_brand_id"],
                ["city_id"]
            ))
        for attr in attrs
        if getattr(filter, attr) is not None
    ]
    detail_type = await DetailType.get(
        session,
        DetailType.id == filter.detail_type_id,
        options=(joinedload(DetailType.sub_types),),
    )
    if detail_type is not None:
        filters.append(or_(
            Product.detail_type_id == detail_type.id,
            Product.detail_type_id.in_(
                DetailType.get_sub_type_ids(detail_type)
            )
        ))
    if filter.use_garage and profile:
        filters.append(Product.car_gen_id.in_([c.car_gen_id for c in profile.cars]))
    if filter.max_price is not None:
        filters.append(Product.price <= filter.max_price)
    if filter.min_price is not None:
        filters.append(Product.price >= filter.min_price)
    if filter.oem_number is not None:
        filters.append(Product.oem_number.like(
            filter.oem_number + "%")
        )
    options = (
        joinedload(Product.profile),
        joinedload(Product.detail_type),
        joinedload(Product.car_gen)
        .joinedload(CarGen.car_model)
        .joinedload(CarModel.car_brand),
    ) if with_extra_data else tuple()
    sort_by = Product.get_sort_by_filter(tuple(filters), filter.order_by)
    joins = (
        Product.profile, Product.detail_type,
        (CarGen, Product.car_gen_id == CarGen.id),
        (CarModel, CarGen.car_model_id == CarModel.id),
        (CarBrand, CarModel.car_brand_id == CarBrand.id)
    )

    if filter.order_by is OrderBy.MIXED:
        normalized = Product.base_order_by_cte(tuple(filters), joins)
        joins = ((normalized, normalized.c.id == Product.id),) + joins

    return await Product.filter(
        session,
        *filters,
        order_by=sort_by.desc() if filter.order_by.desc else sort_by.asc(),
        offset=(filter.page - 1) * filter.count,
        limit=filter.count,
        joins=joins,
        options=options
    )


@router.get("/list/")
@cache_manager.cache(Product.PRODUCT_CACHE_KEY, "filter")
async def get_all_products(
    filter: FilterProduct = FilterProduct.as_query_model(),
    session: AsyncSession = Depends(create_session)
):
    products = await get_filtered_products(session, filter)
    return {
        "products": [await p.as_dict(extra={"images", "slug"}) for p in products],
        "count": products.count,
    }


@router.get("/my/")
@cache_manager.cache(Product.PROFILE_PRODUCT_CACHE_KEY, "filter", "profile")
async def get_profile_products(
    profile: Profile = Depends(authenticated),
    session: AsyncSession = Depends(create_session),
    filter: FilterProduct = FilterProduct.as_query_model()
):
    filter.profile_id, _ = profile.id, await session.refresh(profile, "cars")
    products = await get_filtered_products(
        session, filter, profile=profile, with_extra_data=True
    )
    return {
        "products": [
            await p.as_dict(
                extra={
                    "images",
                    "car_gen",
                    "detail_type",
                    "profile",
                    "car_model",
                    "car_brand",
                    "slug"
                }
            )
            for p in products
        ],
        "count": products.count
    }


@router.get("/{product_id}/")
@cache_manager.cache(Product.PRODUCT_CACHE_KEY, "product")
async def get_product(product: Product = Depends(product_exists)):
    data = await product.as_dict(
        extra={"images", "car_brand", "car_model", "car_gen", "detail_type", "slug"}
    )
    data["profile"] = await product.profile.as_dict(
        extra={"business_profile", "city"}
    )

    return data


@router.post("/complaint/{product_id}/")
async def add_complaint(
    product: Product = Depends(product_exists),
    profile: Profile = Depends(authenticated),
    session: AsyncSession = Depends(create_session),
    reason: str = Body(...),
) -> Response:
    last_complaint = await ProductComplaint.get(
        session, ProductComplaint.profile_id == profile.id,
        order_by=ProductComplaint.created_at.desc()
    )
    if last_complaint is not None:
        next_update_time = last_complaint.created_at + ProductComplaint.CREATE_INTERVAL
        if next_update_time > datetime.utcnow():
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=_("Too many complaints"),
            )

    complaint = ProductComplaint(
        profile=profile, product=product, reason=reason
    )
    if await complaint.save(session):
        return Response(status_code=status.HTTP_201_CREATED)
    raise HTTPException(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        detail=_("Can't add complaint to this product"),
    )


@router.post("/image/{product_id}/")
async def add_product_image(
    form: UpdateProductImage,
    product: Product = Depends(product_exists),
    profile: Profile = Depends(authenticated),
    session: AsyncSession = Depends(create_session),
) -> Dict[Literal["images"], List[str]]:
    if profile.id != product.profile_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=_("You can't add image to other products"),
        )
    if len(product.filenames) + len(form.images) > Product.IMAGE_LIMIT:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=_("Can't add images to this product. Limit has been exceeded"),
        )
    filenames = await asyncio.gather(
        *[save_product_image(image) for image in form.images]
    )
    product.filenames.extend(filenames)

    if await product.save(session):
        return {"images": await product.images}
    raise HTTPException(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        detail=_("Can't add image to this product"),
    )


@router.delete("/image/{product_id}/")
async def delete_product_image(
    filename: str = Body(...),
    product: Product = Depends(product_exists),
    profile: Profile = Depends(authenticated),
    session: AsyncSession = Depends(create_session),
) -> Dict[Literal["images"], List[str]]:
    if profile.id != product.profile_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=_("You can't delete image from other products"),
        )
    if len(product.filenames) <= 1:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=_(
                "Can't delete image from this product. "
                "One image must exist at least"
            ),
        )
    if filename in product.filenames:
        product.filenames.remove(filename)

    if await product.save(session):
        return {"images": await product.images}
    raise HTTPException(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        detail=_("Can't delete images from this product"),
    )
