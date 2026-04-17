from datetime import datetime
from gettext import gettext as _
from typing import List, Optional, Dict

from pydantic import model_validator
from service.media.base import MediaObject
from utils.enums import AttachmentType
from utils.schemes import BaseConfigModel
from utils.validators import AttachmentValidators


class CreateAttachment(BaseConfigModel):
    document: str
    type: AttachmentType

    # noinspection PyNestedDecorators
    @model_validator(mode="after")
    @classmethod
    def document_validate_string(cls, form: "CreateAttachment") -> "CreateAttachment":
        if form.type not in [
            AttachmentType.IMAGE,
            AttachmentType.VIDEO,
            AttachmentType.AUDIO,
        ]:
            raise ValueError(_(f"Invalid attachment type"))
        return form

    def get_media_object(self) -> Optional[MediaObject]:
        if self.type in [AttachmentType.VIDEO, AttachmentType.AUDIO]:
            return AttachmentValidators.validate_audiovisual(self.document)
        elif self.type == AttachmentType.IMAGE:
            return AttachmentValidators.validate_image(self.document)
        return None


class RoomProduct(BaseConfigModel):
    id: int
    image: Optional[str]
    price: int
    title: str


class GetMessage(BaseConfigModel):
    created_at: datetime
    text: str
    attachments: List[CreateAttachment] = []
    dest_id: int
    send_id: int
    id: int


class RoomMessage(GetMessage):
    product: Optional[RoomProduct] = None
    name: str


class RoomBlocked(BaseConfigModel):
    remote: bool
    local: bool


class GetRoom(BaseConfigModel):
    message: RoomMessage
    chats: Dict[int, RoomMessage]
    blocked: RoomBlocked


class CreateMessage(BaseConfigModel):
    text: str
    product_id: Optional[int] = None
    attachments: List[CreateAttachment] = []
