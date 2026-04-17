from gettext import gettext as _

from fastapi import APIRouter, Depends
from fastapi.exceptions import HTTPException
from modules.notification.models import Notification
from modules.profile.models import Profile
from service.orm.connection import create_session
from sqlalchemy.ext.asyncio import AsyncSession
from starlette import status
from starlette.responses import Response
from utils.dependencies import authenticated, notification_exists

router = APIRouter(prefix="/notification", tags=["notification"])


@router.get("/")
async def get_profile_notifications(
    profile: Profile = Depends(authenticated),
    session: AsyncSession = Depends(create_session),
):
    notifications = await Notification.filter(
        session, Notification.profile_id == profile.id
    )
    return [await n.as_dict() for n in notifications]


@router.delete("/{notification_id}/")
async def delete_notification(
    notification: Notification = Depends(notification_exists),
    profile: Profile = Depends(authenticated),
    session: AsyncSession = Depends(create_session),
):
    if notification.profile_id != profile.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=_("Not enough permissions")
        )
    if await notification.delete(session):
        return Response(status_code=status.HTTP_204_NO_CONTENT)
    return Response(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY)
