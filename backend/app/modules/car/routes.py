from gettext import gettext as _

from fastapi import APIRouter, Depends
from fastapi.exceptions import HTTPException
from modules.car.models import CarBrand, CarGen, CarModel
from service.orm.connection import create_session
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload
from starlette import status
from utils.dependencies import car_brand_exists, car_model_exists

router = APIRouter(prefix="/car", tags=["car"])


@router.get("/brand/list/")
async def get_car_brands(
    session: AsyncSession = Depends(create_session)
):
    car_brands = await CarBrand.filter(
        session,
        order_by=CarBrand.name,
        group_by=tuple(getattr(CarBrand, name) for name in CarBrand.columns()),
    )
    return [await cb.as_dict() for cb in car_brands]


@router.get("/brand/{brand_id}/model/list/")
async def get_car_models(
    brand: CarBrand = Depends(car_brand_exists),
    session: AsyncSession = Depends(create_session),
):
    car_models = await CarModel.filter(
        session,
        CarModel.car_brand_id == brand.id,
        order_by=CarModel.name,
        options=(joinedload(CarModel.car_brand),),
    )
    return [await cm.as_dict(extra={"car_brand"}) for cm in car_models]


@router.get("/model/{model_id}/gen/list/")
async def get_car_gens(
    model: CarModel = Depends(car_model_exists),
    session: AsyncSession = Depends(create_session),
):
    car_gens = await CarGen.filter(
        session,
        CarGen.car_model_id == model.id,
        options=(joinedload(CarGen.car_model).joinedload(CarModel.car_brand),),
        order_by=CarGen.name,
    )

    if not car_gens:
        raise HTTPException(
            detail=_("This brand doesn't exist or this model does not belong to this brand"),
            status_code=status.HTTP_404_NOT_FOUND,
        )

    return [await cg.as_dict(extra={"car_model", "car_brand"}) for cg in car_gens]
