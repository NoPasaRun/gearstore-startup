import importlib
from typing import Optional

from pydantic_settings import BaseSettings, SettingsConfigDict
from sqladmin.authentication import AuthenticationBackend


class AdminSettings(BaseSettings):
    backend: str = "service.admin.auth.base"
    client_id: Optional[str] = None
    secret_key: Optional[str] = None

    model_config = SettingsConfigDict(
        env_prefix="ADMIN_",
    )

    @property
    def module(self) -> AuthenticationBackend:
        try:
            backend = importlib.import_module(self.backend)
            return backend.AdminAuth
        except OSError:
            raise ValueError("Backend path is invalid")
        except AttributeError:
            raise NotImplementedError("Backend module must contain an AdminAuth class")


config = AdminSettings()
