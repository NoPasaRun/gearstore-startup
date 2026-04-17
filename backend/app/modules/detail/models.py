from typing import List

from service.orm.base import Base
from sqlalchemy import ForeignKey, String, text
from sqlalchemy.orm import Mapped, mapped_column, relationship


class DetailType(Base):

    exclude = {"parent_type_id", "created_at", "score"}
    DETAIL_TYPE_CACHE_KEY = "detail_type"

    name: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    score: Mapped[int] = mapped_column(
        nullable=False, server_default=text("0"), index=True
    )
    parent_type_id: Mapped[int] = mapped_column(
        ForeignKey("detail_type.id"), nullable=True
    )
    parent_type = relationship(
        "DetailType",
        back_populates="sub_types",
        uselist=False,
        cascade="save-update",
        single_parent=True,
        remote_side="DetailType.id",
    )
    sub_types = relationship(
        "DetailType", back_populates="parent_type", uselist=True)
    products = relationship(
        "Product", back_populates="detail_type", uselist=True)

    @classmethod
    def get_sub_type_ids(cls, type_: "DetailType"):
        ids = []
        for sub_type in type_.sub_types:
            ids += [sub_type.id, *cls.get_sub_type_ids(sub_type)]
        return ids

    async def refresh_sub_types(self, session) -> None:
        for sub_type in self.sub_types:
            await session.refresh(sub_type, attribute_names=["sub_types"])
            await sub_type.refresh_sub_types(session)

    @classmethod
    async def filter(cls, session, *args, **kwargs) -> List["DetailType"]:
        instances = await super().filter(session, *args, **kwargs)
        for instance in instances:
            await instance.refresh_sub_types(session)
        return instances
