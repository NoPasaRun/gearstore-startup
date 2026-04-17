from datetime import datetime, timedelta
from typing import List

from service.orm.base import Base
from sqlalchemy import ARRAY, ForeignKey, Interval, Numeric, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from gettext import gettext as _


class Pack(Base):
    price: Mapped[float] = mapped_column(
        Numeric(precision=8, scale=2), nullable=False)
    title: Mapped[str] = mapped_column(String(64), nullable=False)
    offers: Mapped[List] = mapped_column(ARRAY(String), nullable=True)
    duration: Mapped[timedelta] = mapped_column(Interval(), nullable=False)

    subscriptions = relationship(
        "Subscription", back_populates="pack", cascade="all,delete", uselist=True
    )


class Subscription(Base):
    UPDATE_TEXT: str = _("Subscription is over. Please, update)")

    profile_id: Mapped[int] = mapped_column(
        ForeignKey("profile.id"), nullable=False, unique=True
    )
    pack_id: Mapped[int] = mapped_column(ForeignKey(Pack.id), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        nullable=False, server_default=func.now()
    )
    last_update: Mapped[datetime] = mapped_column(
        nullable=False, server_default=func.now()
    )

    profile = relationship(
        "Profile", back_populates="subscription", uselist=False)
    pack = relationship(Pack, back_populates="subscriptions", uselist=False)

    @property
    def is_active(self) -> bool:
        return (datetime.now() - self.last_update) < self.pack.duration
