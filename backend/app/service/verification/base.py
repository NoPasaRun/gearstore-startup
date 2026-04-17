import secrets
from typing import Dict

from fastapi.responses import JSONResponse
from datetime import datetime, timedelta
from gettext import gettext as _

import jwt

from modules.profile.models import Profile
from service.redis import CacheManager
from service.verification.settings import config


# noinspection PyUnresolvedReferences
def verify_jwt_token(jwt_token):
    try:
        return jwt.decode(jwt_token, config.jwt.secret_key, algorithms=["HS256"])
    except jwt.ExpiredSignatureError:
        raise ValueError(_("Token has been expired."))
    except jwt.InvalidTokenError:
        raise ValueError(_("Invalid token."))


# noinspection PyUnresolvedReferences
def create_jwt_token(data: dict, token_ttl: timedelta = config.jwt.token_ttl):
    data["exp"] = (datetime.now() + token_ttl).timestamp()
    return jwt.encode(data, config.jwt.secret_key, algorithm="HS256")


async def create_auth_session(redis: CacheManager, data: str | Dict) -> str:
    session_id = secrets.token_urlsafe(16)
    await redis.set(
        config.auth.key_template.format(session_id),
        data,
        ex=int(config.auth.session_ttl.total_seconds())
    )
    return session_id


async def set_auth_cookie(profile: Profile, redis: CacheManager) -> JSONResponse:
    response = JSONResponse(content=await profile.as_dict(remote=False), status_code=200)
    response.set_cookie(
        key=config.auth.cookie_session_id,
        value=await create_auth_session(redis, str(profile.id)),
        httponly=True,
        max_age=int(config.auth.session_ttl.total_seconds()),
        secure=True
    )
    response.set_cookie(
        key=config.auth.cookie_profile_id,
        value=str(profile.id),
        httponly=True,
        max_age=int(config.auth.session_ttl.total_seconds()),
        secure=True
    )
    return response
