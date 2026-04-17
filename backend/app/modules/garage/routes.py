from gettext import gettext as _

from fastapi import APIRouter, Depends, HTTPException
from modules.car.models import CarGen, CarModel
from modules.garage.models import CarInGarage
from modules.profile.models import Profile
from service.orm.connection import create_session
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload
from starlette import status
from starlette.responses import Response
from utils.dependencies import authenticated, car_exists

router = APIRouter(prefix="/garage", tags=["garage"])


@router.get("/")
async def get_cars_in_garage(
    account: Profile = Depends(authenticated),
    session: AsyncSession = Depends(create_session),
):
    cars_in_garage = await CarInGarage.filter(
        session,
        account.id == CarInGarage.profile_id,
        options=(
            joinedload(CarInGarage.car_gen)
            .joinedload(CarGen.car_model)
            .joinedload(CarModel.car_brand),
        ),
        order_by=CarInGarage.created_at,
    )
    return [
        await cig.car_gen.as_dict(extra={"car_model", "car_brand"})
        for cig in cars_in_garage
    ]


@router.post("/{car_id}/")
async def add_car_to_garage(
    car_gen: CarGen = Depends(car_exists),
    account: Profile = Depends(authenticated),
    session: AsyncSession = Depends(create_session),
) -> Response:
    obj = CarInGarage(profile_id=account.id, car_gen_id=car_gen.id)
    if not await obj.save(session):
        raise HTTPException(
            detail=_("This car can't be added to profile's garage"),
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        )
    return Response(status_code=status.HTTP_201_CREATED)


@router.delete("/{car_id}/")
async def delete_car_from_garage(
    car_gen: CarGen = Depends(car_exists),
    account: Profile = Depends(authenticated),
    session: AsyncSession = Depends(create_session),
) -> Response:
    car_in_garage = await CarInGarage.get(
        session,
        Profile.id == account.id,
        CarGen.id == car_gen.id,
        joins=(CarInGarage.profile, CarInGarage.car_gen),
    )
    if car_in_garage and (await car_in_garage.delete(session)):
        return Response(status_code=status.HTTP_204_NO_CONTENT)
    raise HTTPException(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        detail=_("This car can't be deleted from profile's garage"),
    )
