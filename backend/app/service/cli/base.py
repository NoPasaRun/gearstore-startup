import asyncio
import json
import random
from pathlib import Path

import click
from sqlalchemy import text
from modules.car.models import CarBrand, CarGen, CarModel
from modules.detail.models import DetailType
from modules.location.models import City, Region
from modules.product.models import Product
from modules.profile.models import Profile
from service.orm import Base
from service.orm.connection import session_maker
from utils.enums import ProductCondition
from settings import config


def get_data(rel_path: Path) -> dict:
    with open(rel_path, "r") as f:
        return json.loads(f.read())


@click.group()
def cli() -> None:
    pass


@cli.command()
def init_data() -> None:

    async def wrapper():
        async with session_maker() as session:
            random.seed(0)
            for table in Base.metadata.tables:
                await session.execute(text(f"TRUNCATE TABLE {table} cascade"))

            for model, path in (
                (CarBrand, "car/brands.json"),
                (CarModel, "car/models.json"),
                (CarGen, "car/gens.json"),
                (DetailType, "detail/types.json"),
            ):
                items = [
                    model(True, **row) for row in
                    get_data(Path(__file__).parent.resolve() / "data" / path)
                ]
                await model.bulk_insert(session, items)

            city_data = get_data(Path(__file__).parent.resolve() / "data/location/cities.json")

            regions = [Region(name=title) for title in city_data]
            await Region.bulk_insert(session, regions)

            cities = [
                City(
                    name=title,
                    region=region
                )
                for region in regions
                for title in city_data[region.name]
            ]
            await City.bulk_insert(session, cities)

            if config.debug:
                names = ["Ivan", "Nickolay", "Dimon", "Sanya", "Admin", "Kolya"]
                profiles = [
                    *[
                        (p := Profile(
                            name=name,
                            email=f"{name.lower()}@example.com",
                            phone=str(i) * 10,
                            is_phone_visible=name != "Admin",
                            is_admin=name == "Admin",
                            city=random.choice(cities)
                        )) and p.set_password("qwerty123") or p
                        for i, name in enumerate(names, 1)
                    ]
                ]
                await Profile.bulk_insert(session, profiles)

                products = [
                    Product(
                        price=i * 1000,
                        address=f"{i} Street",
                        condition=random.choice([0, 1]),
                        score=random.randint(0, 10),
                        title=f"Title {i}",
                        profile=random.choice(profiles),
                        car_gen=random.choice(car_gens),
                        detail_type=random.choice(types_)
                    )
                    for i in range(1, 101)
                ]
                await Product.bulk_insert(session, products)

    asyncio.run(wrapper())


@cli.command()
def refactor_data():
    async def wrapper():
        async with session_maker() as session:
            pass
    asyncio.run(wrapper())
