import json

from modules.chat.schemes import RoomMessage
from modules.notification.schemes import GetNotification
from modules.ws.routes import (
    CHAT_CONNECTED_CLIENTS,
    NOTIFY_CONNECTED_CLIENTS,
    create_notification,
    logger
)

from redis.exceptions import ConnectionError
from service.redis import CacheManager
from utils.enums import WebsocketChannels


redis = CacheManager()
notify_pubsub = redis.pubsub()
chat_pubsub = redis.pubsub()


async def unsubscribe():
    logger.info("Unsubscribe event triggered")
    for pubsub in [notify_pubsub, chat_pubsub]:
        await pubsub.unsubscribe(WebsocketChannels.CHAT)
        await pubsub.unsubscribe(WebsocketChannels.NOTIFICATION)
        await pubsub.close()


async def send_messages():
    await chat_pubsub.subscribe(WebsocketChannels.CHAT)
    try:
        async for message in chat_pubsub.listen():
            if message["type"] == "message":
                row_data = json.loads(message["data"])
                data = RoomMessage.model_validate(row_data)

                if (client_id := data.dest_id) == data.send_id:
                    continue

                if await redis.hexists(
                    WebsocketChannels.CHAT_ACTIVE_CONNECTIONS, str(client_id)
                ):
                    try:
                        if client_id in CHAT_CONNECTED_CLIENTS:
                            await CHAT_CONNECTED_CLIENTS[client_id].send_json(
                                {"status_code": 200, "data": row_data}
                            )
                    except Exception as error:
                        logger.error(error)
                else:
                    await create_notification(message=data)
    except ConnectionError:
        pass


async def send_notifications():
    await notify_pubsub.subscribe(WebsocketChannels.NOTIFICATION)
    try:
        async for message in notify_pubsub.listen():
            if message["type"] == "message":
                data = json.loads(message["data"])

                incoming_notification = GetNotification(**data)
                dest_id = incoming_notification.profile_id

                if await redis.hexists(
                    WebsocketChannels.NOTIFICATION_ACTIVE_CONNECTIONS, str(dest_id)
                ):
                    try:
                        if dest_id in NOTIFY_CONNECTED_CLIENTS:
                            await NOTIFY_CONNECTED_CLIENTS[dest_id].send_json(
                                {"status_code": 200, "data": data}
                            )
                    except Exception as error:
                        logger.error(error)
    except ConnectionError:
        pass
