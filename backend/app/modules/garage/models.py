from service.orm.base import Base
from sqlalchemy import ForeignKey, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship


class CarInGarage(Base):
    profile_id: Mapped[int] = mapped_column(
        ForeignKey("profile.id"), nullable=False)
    car_gen_id: Mapped[int] = mapped_column(
        ForeignKey("car_gen.id"), nullable=False)

    car_gen = relationship("CarGen", back_populates="cars", uselist=False)
    profile = relationship("Profile", back_populates="cars", uselist=False)

    __table_args__ = (UniqueConstraint("profile_id", "car_gen_id"),)
