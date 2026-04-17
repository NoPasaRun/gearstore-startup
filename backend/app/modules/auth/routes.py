import json
import secrets
from datetime import datetime, timedelta
from gettext import gettext as _
from random import randint

from fastapi import APIRouter, Cookie, Depends, HTTPException, Response, status
from modules.auth.schemes import LoginProfile, Phone, PhoneConfirm
from modules.profile.models import Profile
from service.admin.auth.google import google
from service.logdan import Logger
from service.orm.connection import create_session
from service.redis import CacheManager
from service.redis.settings import config as redis_config
from service.verification import create_jwt_token, set_auth_cookie
from service.verification.settings import config as verify_config

from settings import config as app_config
from sqlalchemy.ext.asyncio import AsyncSession
from starlette.requests import Request
from starlette.responses import RedirectResponse

from utils.dependencies import get_redis, get_profile_id

logger = Logger("auth_info", level="info")
router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login/")
async def login(
    data: LoginProfile,
    session: AsyncSession = Depends(create_session),
    redis: CacheManager = Depends(get_redis)
) -> Response:

    profile = await Profile.get(session, Profile.email == data.email)
    if not (profile and profile.check_password(data.password.get_secret_value())):
        raise HTTPException(
            detail=_("Incorrect email or password"),
            status_code=status.HTTP_403_FORBIDDEN
        )
    return await set_auth_cookie(profile, redis)


@router.get("/google/")
@router.post("/google/")
async def login_google(request: Request):
    token = await google.authorize_access_token(request)
    user = token.get("userinfo")
    if user:
        request.session["user"] = user
    return RedirectResponse(f"/admin/")


@router.get("/logout/")
async def logout(
        session_id: str | None = Cookie(None),
        redis: CacheManager = Depends(get_redis)
) -> Response:
    await redis.delete(str(session_id))
    response = Response(status_code=status.HTTP_200_OK)
    response.delete_cookie(key=verify_config.auth.cookie_session_id, httponly=True)
    response.delete_cookie(key=verify_config.auth.cookie_profile_id, httponly=True)
    return response


async def check_profile_exists(
    profile_id: int, phone: str, session: AsyncSession = Depends(create_session)
):
    if profile := await Profile.get(session, Profile.id == profile_id):
        if profile.last_phone_update + Profile.UPDATE_PHONE_ROLLBACK >= datetime.now():
            raise HTTPException(
                detail=_("You're not allowed to update phone for now."),
                status_code=status.HTTP_403_FORBIDDEN,
            )
    if await Profile.get(session, Profile.phone == phone):
        raise HTTPException(
            detail=_("This phone number has already been registered"),
            status_code=status.HTTP_403_FORBIDDEN,
        )


@router.post("/send-sms/")
async def send_sms(
    form: Phone,
    request: Request,
    session_id: str | None = Cookie(None),
    session: AsyncSession = Depends(create_session),
    redis: CacheManager = Depends(get_redis)
):
    try:
        profile_id = await get_profile_id(redis, session_id)
    except HTTPException:
        pass
    else:
        await check_profile_exists(profile_id, form.phone_number, session)

    ip = request.client.host
    expire_in = int(verify_config.sms.code_ttl.total_seconds())

    if await redis.get(verify_config.sms.key_template.format(ip=ip, id="*")):
        return HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=_(
                "Code has already been sent. "
                "Await {seconds} seconds before receiving another.".format(
                    seconds=expire_in
                )
            )
        )

    code = "".join(map(str, [randint(0, 9) for _ in range(6)]))
    data = {"verification_code": code, "phone_number": form.phone_number}

    if not app_config.debug:
        await redis.publish(redis_config.bluetooth.channel, json.dumps(data))
    else:
        logger.warning("Verification code is: " + code)

    verification_id = secrets.token_urlsafe(16)
    await redis.set(
        verify_config.sms.key_template.format(ip=ip, id=verification_id),
        data,
        ex=expire_in
    )
    return {
        "verification_id": verification_id,
        "exp": datetime.now() + timedelta(seconds=expire_in)
    }


@router.post("/confirm-phone/")
async def confirm_phone(
    form: PhoneConfirm,
    request: Request,
    redis: CacheManager = Depends(get_redis)
):
    ip = request.client.host
    key = verify_config.sms.key_template.format(id=form.verification_id, ip=ip)
    if not (data := await redis.get(key)):
        raise HTTPException(
            detail=_("Code has been expired"),
            status_code=status.HTTP_403_FORBIDDEN
        )
    if data.get("verification_code") == form.verification_code:
        await redis.delete(key)
        return {"jwt_token": create_jwt_token(data)}
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail=_("Verification code is invalid")
    )
