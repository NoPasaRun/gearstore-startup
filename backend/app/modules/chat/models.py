from datetime import datetime
from operator import or_

from service.media.base import MediaStorage
from service.orm.base import Base
from sqlalchemy import Enum, ForeignKey, Text, func, select
from sqlalchemy.orm import Mapped, joinedload, mapped_column, relationship
from utils.enums import AttachmentType, MediaLoader


class Message(Base):

    exclude = set()

    dest_id: Mapped[int] = mapped_column(
        ForeignKey("profile.id"), nullable=False)
    send_id: Mapped[int] = mapped_column(
        ForeignKey("profile.id"), nullable=False)
    text: Mapped[str] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        nullable=False, server_default=func.now()
    )
    product_id: Mapped[int] = mapped_column(
        ForeignKey("product.id", ondelete="SET NULL"), nullable=True
    )

    product = relationship(
        "Product", back_populates="messages"
    )
    # noinspection PyTypeChecker
    sender = relationship(
        "Profile", back_populates="send_messages", foreign_keys=[send_id]
    )
    # noinspection PyTypeChecker
    receiver = relationship(
        "Profile", back_populates="receive_messages", foreign_keys=[dest_id]
    )
    attachments = relationship(
        "MessageAttachment",
        back_populates="message",
        cascade="all,delete",
        uselist=True,
    )

    @classmethod
    async def get_rooms(cls, session, from_id: int):
        chat_key = func.concat(
            func.least(Message.send_id, Message.dest_id), '-',
            func.greatest(Message.send_id, Message.dest_id), '-',
            Message.product_id
        )

        query = select(Message).distinct(
            chat_key
        ).where(
            or_(Message.send_id == from_id, Message.dest_id == from_id)
        ).order_by(
            chat_key,
            Message.created_at.desc(),
        ).options(
            joinedload(Message.receiver),
            joinedload(Message.sender),
            joinedload(Message.product),
            joinedload(Message.attachments)
        )
        return await cls.execute(session, query)

    def get_remote_profile(self, from_id: int):
        return self.sender if self.send_id != from_id else self.receiver


class MessageAttachment(Base):
    exclude = {"message_id", "file_id", "loader"}
    DEFAULT_LOADER: str = MediaLoader.FILE_LOADER
    MEDIA_PATH: str = "attachments"

    type: Mapped[AttachmentType] = mapped_column(
        Enum(AttachmentType), nullable=False)
    message_id: Mapped[int] = mapped_column(ForeignKey(Message.id))
    message = relationship(
        Message, back_populates="attachments", uselist=False)
    file_id: Mapped[str] = mapped_column(Text, unique=True, nullable=False)
    loader: Mapped[MediaLoader] = mapped_column(
        Enum(MediaLoader), default=DEFAULT_LOADER
    )

    @property
    async def document(self):
        loader = MediaLoader(self.loader).get_loader()
        storage = MediaStorage(loader(self.MEDIA_PATH))
        return await storage.get_url(self.file_id)
