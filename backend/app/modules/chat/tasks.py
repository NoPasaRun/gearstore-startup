from operator import or_
from typing import List, Optional

from modules.chat.models import Message, MessageAttachment
from modules.chat.schemes import CreateAttachment, CreateMessage
from modules.product.models import Product
from service.media.base import MediaStorage
from sqlalchemy.ext.asyncio import AsyncSession
from utils.enums import MediaLoader


class MessageManager:

    @classmethod
    async def save_attachments(
        cls, attachments: List[CreateAttachment]
    ) -> List[MessageAttachment]:

        loader = MediaLoader(MessageAttachment.DEFAULT_LOADER).get_loader()
        storage, message_attachments = (
            MediaStorage(loader(MessageAttachment.MEDIA_PATH)),
            [],
        )
        for attachment in attachments:
            file_id = await storage.save(attachment.get_media_object())
            message_attachments.append(
                MessageAttachment(
                    type=attachment.type, file_id=file_id
                )
            )
        return message_attachments

    @classmethod
    async def save_message(
        cls, session: AsyncSession, form: CreateMessage,
        dest_id: int, send_id: int
    ) -> Optional[Message]:
        message = Message(text=form.text, dest_id=dest_id, send_id=send_id)
        if form.product_id:
            message.product = await Product.get(
                session,
                Product.id == form.product_id,
                or_(
                    Product.profile_id == dest_id,
                    Product.profile_id == send_id
                ),
            )
        message.attachments = await cls.save_attachments(form.attachments)
        if not await message.save(session):
            return
        await session.refresh(
            message,
            attribute_names=["attachments", "product"]
        )
        return message
