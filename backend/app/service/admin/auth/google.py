from typing import Union

from authlib.integrations.starlette_client import OAuth
from service.admin.settings import config
from settings import config as app_config
from sqladmin.authentication import AuthenticationBackend
from starlette.requests import Request
from starlette.responses import RedirectResponse

oauth = OAuth()
oauth.register(
    "google",
    client_id=config.client_id,
    client_secret=config.secret_key,
    server_metadata_url="https://accounts.google.com/.well-known/openid-configuration",
    client_kwargs={
        "scope": "openid email profile",
        "prompt": "select_account",
    },
    authorize_state=app_config.secret_key,
)
google = oauth.create_client("google")


class AdminAuth(AuthenticationBackend):
    async def login(self, request: Request) -> bool:
        return True

    async def logout(self, request: Request) -> bool:
        request.session.clear()
        return True

    async def authenticate(self, request: Request) -> Union[bool, RedirectResponse]:
        user = request.session.get("user")
        if not user:
            redirect_uri = request.url_for("login_google").replace(scheme="https")
            return await google.authorize_redirect(request, redirect_uri)

        return True
