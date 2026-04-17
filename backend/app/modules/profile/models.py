from datetime import datetime, timedelta

import bcrypt
from service.orm.base import Base
from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    String,
    UniqueConstraint
)
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import expression
from gettext import gettext as _


class Profile(Base):
    exclude = {
        "password_hash", "is_admin",
        "is_active", "created_at", "phone",
        "last_phone_update", "email"
    }

    UPDATE_PHONE_ROLLBACK: timedelta = timedelta(days=14)
    CONFIRM_MAIL_ALERT_TEXT: str = _("{days} until deactivation!")
    MAIL_EXP_DAYS: timedelta = timedelta(days=7)

    name: Mapped[str] = mapped_column(String(32), nullable=False)
    email: Mapped[str] = mapped_column(
        String(128), nullable=False, unique=True)
    password_hash: Mapped[str] = mapped_column(String(256), nullable=False)
    phone: Mapped[str] = mapped_column(String(32), nullable=False, unique=True)
    is_phone_visible: Mapped[bool] = mapped_column(
        nullable=False, server_default=expression.true()
    )
    last_phone_update: Mapped[datetime] = mapped_column(
        DateTime(), nullable=False, default=datetime.now
    )
    is_admin: Mapped[bool] = mapped_column(
        nullable=False, server_default=expression.false()
    )
    is_active: Mapped[bool] = mapped_column(
        nullable=False, server_default=expression.true()
    )

    city_id: Mapped[int] = mapped_column(ForeignKey("city.id"), nullable=True)
    city = relationship("City", back_populates="profiles", uselist=False)
    complaints = relationship(
        "ProductComplaint", uselist=True, back_populates="profile"
    )

    send_messages = relationship(
        "Message",
        back_populates="sender",
        cascade="all,delete",
        uselist=True,
        foreign_keys="Message.send_id",
    )
    receive_messages = relationship(
        "Message",
        back_populates="receiver",
        cascade="all,delete",
        uselist=True,
        foreign_keys="Message.dest_id",
    )
    blocked_by_profiles = relationship(
        "BlockedProfile",
        back_populates="blocked_profile",
        uselist=True,
        foreign_keys="BlockedProfile.blocked_id",
    )
    blocked_for_profiles = relationship(
        "BlockedProfile",
        back_populates="blocker_profile",
        uselist=True,
        foreign_keys="BlockedProfile.blocker_id",
    )

    products = relationship(
        "Product", back_populates="profile", cascade="all,delete", uselist=True
    )
    business_profile = relationship(
        "BusinessProfile", back_populates="profile", uselist=False, cascade="all,delete"
    )
    notifications = relationship(
        "Notification", cascade="all,delete", back_populates="profile", uselist=True
    )
    subscription = relationship(
        "Subscription", cascade="all,delete", back_populates="profile", uselist=False
    )
    cars = relationship(
        "CarInGarage", back_populates="profile", cascade="all,delete", uselist=True
    )

    async def update(self, session: AsyncSession) -> bool:
        old: Profile = await self.get(session, Profile.id == self.id)
        if not old or old.phone != self.phone:
            self.last_phone_update: datetime = datetime.now()
        return await super().update(session)

    def set_password(self, password: str):
        self.password_hash: str = bcrypt.hashpw(
            password.encode(), bcrypt.gensalt()
        ).decode()

    def check_password(self, password: str):
        return bcrypt.checkpw(password.encode(), self.password_hash.encode())

    async def as_dict(self, remote: bool = True, **kwargs) -> dict:
        extra = kwargs.pop('extra', set())
        if not remote:
            extra |= {'email', 'phone'}
        elif self.is_phone_visible:
            extra.add('phone')
        return await super().as_dict(extra=extra, **kwargs)

    def is_blocked(self, by: 'Profile', remote: bool = True) -> bool:
        if remote:
            return by.id in map(lambda obj: obj.blocker_id, self.blocked_by_profiles)
        return by.id in map(lambda obj: obj.blocked_id, self.blocked_for_profiles)

    def has_chat_access(self, by: 'Profile') -> bool:
        return not (
            self.is_blocked(by) or self.is_blocked(by, remote=False)
        )


class BusinessProfile(Base):

    exclude = {"created_at", "profile_id", "id"}

    inn: Mapped[str] = mapped_column(String(32), nullable=False)
    ogrn: Mapped[str] = mapped_column(String(32), nullable=False)
    company_name: Mapped[str] = mapped_column(String(128), nullable=False)
    legal_address: Mapped[str] = mapped_column(String(512), nullable=False)

    profile_id: Mapped[int] = mapped_column(
        ForeignKey("profile.id"), unique=True)
    profile = relationship(
        Profile, back_populates="business_profile", uselist=False)


class BlockedProfile(Base):

    blocker_id: Mapped[int] = mapped_column(
        ForeignKey("profile.id"), nullable=False)
    blocked_id: Mapped[int] = mapped_column(
        ForeignKey("profile.id"), nullable=False)

    # noinspection PyTypeChecker
    blocked_profile = relationship(
        Profile, back_populates="blocked_by_profiles", foreign_keys=[blocked_id]
    )
    # noinspection PyTypeChecker
    blocker_profile = relationship(
        Profile, back_populates="blocked_for_profiles", foreign_keys=[blocker_id]
    )

    __table_args__ = (
        UniqueConstraint("blocker_id", "blocked_id",
                         name="uq_blocked_profile"),
        CheckConstraint("blocked_id != blocker_id",
                        name="check_blocked_not_self"),
    )
