import json
from gettext import gettext as _
from typing import Dict, Callable

from fastapi import APIRouter, Depends
from websockets import ConnectionClosedError, ConnectionClosedOK

from modules.chat.schemes import RoomMessage
from modules.notification.tasks import NotificationManager
from modules.profile.models import Profile
from service.logdan import Logger
from service.orm.connection import session_maker
from service.redis import CacheManager
from starlette.websockets import WebSocket, WebSocketDisconnect
from utils.dependencies import authenticated
from utils.enums import WebsocketChannels

router = APIRouter(prefix="/ws")
CHAT_CONNECTED_CLIENTS: Dict[int, WebSocket] = {}
NOTIFY_CONNECTED_CLIENTS: Dict[int, WebSocket] = {}
logger = Logger(level="error", name="chat_exception")


async def create_notification(message: RoomMessage):
    redis = CacheManager()
    notification_cache_key = f"pending_notification:{message.id}"

    result = await redis.setnx(notification_cache_key, 1)
    if not result:
        return
    await redis.expire(notification_cache_key, 1)
    async with session_maker() as session:
        if obj := await NotificationManager.save_unread_notification(
            session, message=message
        ):
            await redis.publish(
                WebsocketChannels.NOTIFICATION, json.dumps(await obj.as_dict())
            )
            return True
        return obj


def communicate(channel_name: str, channel_connections: Dict[int, WebSocket]):
    def outer(func: Callable):
        async def inner(websocket: WebSocket, profile: Profile = Depends(authenticated)):
            redis = CacheManager()
            await websocket.accept()

            channel_connections[profile.id] = websocket
            await redis.hset(channel_name, str(profile.id), "1")
            try:
                await func(websocket, profile)
            except (
                    WebSocketDisconnect,
                    RuntimeError,
                    ConnectionClosedOK,
                    ConnectionClosedError,
            ):
                await redis.hdel(channel_name, str(profile.id))
                if profile.id in channel_connections:
                    channel_connections.pop(profile.id)
        return inner
    return outer


@router.websocket("/chat/")
@communicate(
    WebsocketChannels.CHAT_ACTIVE_CONNECTIONS,
    CHAT_CONNECTED_CLIENTS
)
async def communicate_chat(
    websocket: WebSocket,
    _: Profile = Depends(authenticated)
):
    while True:
        _ = await websocket.receive_json()


@router.websocket("/notify/")
@communicate(
    WebsocketChannels.NOTIFICATION_ACTIVE_CONNECTIONS,
    NOTIFY_CONNECTED_CLIENTS
)
async def communicate_notification(
    websocket: WebSocket,
    _: Profile = Depends(authenticated)
):
    while True:
        _ = await websocket.receive_json()
