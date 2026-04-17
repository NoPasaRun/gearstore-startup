import json
from collections import defaultdict
from gettext import gettext as _
from operator import and_, or_
from typing import Dict, List

from fastapi import APIRouter, Depends, Query
from fastapi.exceptions import HTTPException
from fastapi.responses import Response
from modules.chat.models import Message
from modules.chat.schemes import (
    CreateMessage,
    GetMessage,
    GetRoom,
    RoomMessage
)
from modules.chat.tasks import MessageManager
from modules.profile.models import BlockedProfile, Profile
from service.orm.connection import create_session
from service.redis.base import CacheManager
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload
from utils.dependencies import authenticated, profile_exists, get_redis
from utils.enums import WebsocketChannels

router = APIRouter(prefix="/chat", tags=["chat"])


@router.get("/room/")
async def get_profile_chats_with_recent_message(
    profile: Profile = Depends(authenticated),
    session: AsyncSession = Depends(create_session)
) -> Dict[int, GetRoom]:
    await session.refresh(
        profile,
        ["blocked_by_profiles", "blocked_for_profiles"]
    )
    rooms = await Message.get_rooms(session, profile.id)
    data: Dict[int, GetRoom] = defaultdict()
    for row in rooms:
        message: Message = row[0]
        remote: Profile = message.get_remote_profile(profile.id)
        room_message = RoomMessage.model_validate(
            await message.as_dict(
                extra={"product", "image", "attachments", "document"}
            ) | {"name": remote.name}
        )

        if data.get(remote.id) is None:
            data[remote.id] = GetRoom.model_validate({
                "blocked": {
                    "remote": profile.is_blocked(remote, remote=True),
                    "local": profile.is_blocked(remote, remote=False),
                },
                "chats": {},
                "message": room_message
            })
        if data[remote.id].message.created_at < room_message.created_at:
            data[remote.id].message = room_message
        data[remote.id].chats[message.product_id] = room_message
    return data


@router.get("/room/{profile_id}/")
async def get_messages_by_dest_id(
    remote: Profile = Depends(profile_exists),
    host: Profile = Depends(authenticated),
    session: AsyncSession = Depends(create_session),
    product_id: int | None = Query(None),
) -> List[GetMessage]:
    outcome = [Message.send_id == host.id, Message.dest_id == remote.id]
    income = [Message.send_id == remote.id, Message.dest_id == host.id]

    messages: List[Message] = await Message.filter(
        session,
        or_(and_(*outcome), and_(*income)),
        Message.product_id == product_id,
        options=(joinedload(Message.attachments),),
        order_by=Message.created_at,
    )

    return [
        GetMessage.model_validate(
            await m.as_dict(extra={"attachments", "document"})
        )
        for m in messages
    ]


@router.post("/block/{profile_id}/")
async def block_profile_chat(
    host: Profile = Depends(authenticated),
    remote: Profile = Depends(profile_exists),
    session: AsyncSession = Depends(create_session),
):
    blocked_chat = BlockedProfile(blocked_id=remote.id, blocker_id=host.id)
    if not await blocked_chat.save(session):
        raise HTTPException(status_code=422, detail=_("Unable to block chat"))
    return Response(status_code=200)


@router.delete("/block/{profile_id}/")
async def unblock_profile_chat(
    host: Profile = Depends(authenticated),
    remote: Profile = Depends(profile_exists),
    session: AsyncSession = Depends(create_session),
):
    blocked_chat = await BlockedProfile.get(
        session,
        BlockedProfile.blocked_id == remote.id,
        BlockedProfile.blocker_id == host.id,
    )
    if blocked_chat and await blocked_chat.delete(session):
        return Response(status_code=200)
    raise HTTPException(status_code=422, detail=_("Unable to unblock chat"))


@router.post("/room/{profile_id}/")
async def create_message(
    form: CreateMessage,
    remote: Profile = Depends(profile_exists),
    profile: Profile = Depends(authenticated),
    session: AsyncSession = Depends(create_session),
    redis: CacheManager = Depends(get_redis)
) -> RoomMessage:
    await session.refresh(
        profile,
        ["blocked_by_profiles", "blocked_for_profiles"]
    )
    if not profile.has_chat_access(remote):
        raise HTTPException(
            status_code=422,
            detail=_("Either you or remote profile blocked chat")
        )

    message = await MessageManager.save_message(
        session, form, dest_id=remote.id, send_id=profile.id
    )
    if not message:
        raise HTTPException(
            status_code=422,
            detail=_("Couldn't create message")
        )

    message_data = await message.as_dict(
        extra={"attachments", "document", "product", "image"}
    )
    await redis.publish(
        WebsocketChannels.CHAT,
        json.dumps(message_data | {"name": profile.name})
    )
    return message_data | {"name": remote.name}
