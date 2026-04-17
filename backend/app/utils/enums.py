from enum import StrEnum, Enum

from service.media.base import FileLoader


class ProductCondition(int, Enum):
    USED = 0
    NEW = 1


class OrderBy(int, Enum):
    PRICE_MAX = 0
    PRICE_MIN = 1
    TIME_MAX = 2
    TIME_MIN = 3
    SCORE_MAX = 4
    SCORE_MIN = 5
    MIXED = 6

    @classmethod
    def price_range(cls):
        return [0, 1]

    @classmethod
    def time_range(cls):
        return [2, 3]

    @classmethod
    def score_range(cls):
        return [4, 5]

    @property
    def desc(self):
        return self.value % 2 != 0


class MediaLoader(StrEnum):
    FILE_LOADER = "FileLoader"

    def get_loader(self):
        if self.value == MediaLoader.FILE_LOADER:
            return FileLoader
        return None


class AttachmentType(StrEnum):
    VIDEO = "video"
    AUDIO = "audio"
    IMAGE = "image"


class WebsocketChannels(StrEnum):
    CHAT = "websocket_chat_channel"
    NOTIFICATION = "websocket_notification_channel"

    CHAT_ACTIVE_CONNECTIONS = CHAT + ".active_connections"
    NOTIFICATION_ACTIVE_CONNECTIONS = NOTIFICATION + ".active_connections"


class HandlerType(StrEnum):
    MIDDLEWARE = "middleware"
    EXCEPTION = "exception_handler"
