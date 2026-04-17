from service.orm.base import Base
from sqlalchemy import ForeignKey, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship


class CarBrand(Base):
    name: Mapped[str] = mapped_column(String(64), nullable=False, unique=True)

    car_models = relationship(
        "CarModel", back_populates="car_brand", cascade="all,delete", uselist=True
    )


class CarModel(Base):

    exclude = {"car_brand_id", "created_at"}

    car_brand_id: Mapped[int] = mapped_column(
        ForeignKey(CarBrand.id), nullable=False)
    name: Mapped[str] = mapped_column(String(64), nullable=False, index=True)

    __table_args__ = (UniqueConstraint("car_brand_id", "name"),)

    car_brand = relationship(
        CarBrand, back_populates="car_models", uselist=False)
    car_gens = relationship(
        "CarGen", back_populates="car_model", cascade="all,delete", uselist=True
    )


class CarGen(Base):

    exclude = {"car_model_id", "created_at"}

    car_model_id: Mapped[int] = mapped_column(
        ForeignKey(CarModel.id), nullable=False)
    name: Mapped[str] = mapped_column(String(64), nullable=False, index=True)

    __table_args__ = (UniqueConstraint("car_model_id", "name"),)

    car_model = relationship(
        CarModel, back_populates="car_gens", uselist=False)
    cars = relationship("CarInGarage", back_populates="car_gen", uselist=True)

    products = relationship("Product", back_populates="car_gen", uselist=True)
