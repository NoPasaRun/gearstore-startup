from modules.profile.models import Profile
from service.orm.connection import session_maker

from sqladmin.authentication import AuthenticationBackend
from starlette.requests import Request

from service.verification import create_auth_session
from service.verification.settings import config
from utils.dependencies import get_redis, get_profile_id


class AdminAuth(AuthenticationBackend):
    async def login(self, request: Request) -> bool:
        form = await request.form()
        email, password = form["username"], form["password"]
        async with session_maker() as session:
            profile = await Profile.get(session, Profile.email == email)
        auth_condition = (
            profile and profile.check_password(password) and profile.is_admin
        )
        if not auth_condition:
            return False
        request.session.update(
            {
                config.auth.cookie_session_id: await create_auth_session(
                    await get_redis(), str(profile.id)
                )
            }
        )
        return True

    async def logout(self, request: Request) -> bool:
        request.session.clear()
        return True

    async def authenticate(self, request: Request) -> bool:
        session_id = request.session.get(config.auth.cookie_session_id)
        return bool(await get_profile_id(await get_redis(), session_id))
