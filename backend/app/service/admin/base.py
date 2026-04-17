from fastapi import FastAPI
from service.admin.settings import config
from service.admin.views import get_generated_view_classes
from service.orm.connection import session_maker
from settings import config as app_config
from sqladmin import Admin


def create_admin(app: FastAPI) -> None:
    admin = Admin(
        app,
        session_maker=session_maker,
        base_url="/admin/",
        authentication_backend=config.module(secret_key=app_config.secret_key),
    )

    for view_class in get_generated_view_classes():
        admin.add_view(view_class)
