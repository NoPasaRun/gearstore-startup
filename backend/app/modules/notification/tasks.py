import re
from typing import Optional

from modules.chat.schemes import RoomMessage
from modules.notification.models import Notification
from sqlalchemy.ext.asyncio import AsyncSession
from gettext import gettext as _


class NotificationManager:

    NOTIFICATION_UNREAD_TEMPLATE = _(
        "Unread messages: {count}!"
    )

    @staticmethod
    def build_chat_notification(message: RoomMessage) -> str:
        return (
            f'/room/?chat_id={message.send_id}&'
            f'product_id={message.product and message.product.id}&'
            f'profile_id={message.dest_id}'
        )

    @classmethod
    async def get_existing_unread_notification(
        cls, session: AsyncSession, message: RoomMessage
    ) -> Optional[Notification]:
        return await Notification.get(
            session,
            Notification.url == cls.build_chat_notification(message)
        )

    @classmethod
    async def save_unread_notification(
        cls, session: AsyncSession, message: RoomMessage
    ) -> Optional[Notification]:
        if obj := await cls.get_existing_unread_notification(session, message):
            match = re.search(r"\d+", str(obj.text))
            notification_count = int(match.group()) if match else None
            if notification_count:
                obj.text = cls.NOTIFICATION_UNREAD_TEMPLATE.format(
                    count=notification_count + 1,
                )
        else:
            obj = Notification(
                profile_id=message.dest_id,
                text=cls.NOTIFICATION_UNREAD_TEMPLATE.format(count=1),
                url=cls.build_chat_notification(message),
            )
        if await obj.save(session):
            return obj

    @classmethod
    async def save_interest_in_notification(
        cls, session: AsyncSession, message: RoomMessage
    ) -> Optional[Notification]:
        obj = Notification(
            profile_id=message.dest_id,
            text=_("Someone interested about your product!"),
            url=cls.build_chat_notification(message),
        )
        if await obj.save(session):
            return obj
