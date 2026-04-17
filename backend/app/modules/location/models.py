from service.orm.base import Base
from sqlalchemy import ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship


class Region(Base):

    exclude = {"created_at"}
    REGION_CACHE_KEY: str = "region"

    name: Mapped[str] = mapped_column(String(128), nullable=False)
    cities = relationship("City", back_populates="region", uselist=True)


class City(Base):

    exclude = {"created_at", "region_id"}

    name: Mapped[str] = mapped_column(String(128), nullable=False)
    region_id: Mapped[int] = mapped_column(
        ForeignKey("region.id"), nullable=False)

    region = relationship(Region, back_populates="cities", uselist=False)
    profiles = relationship("Profile", back_populates="city", uselist=True)
