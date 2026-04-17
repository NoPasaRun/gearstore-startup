from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class APPSettings(BaseSettings):
    domain: str = "localhost"
    secret_key: str = "secret"
    debug: bool = True

    model_config = SettingsConfigDict(env_prefix="APP_")

    @property
    def allowed_origins(self):
        return [
            f"https://{self.domain}",
            f"http://frontend:3000",
        ]

    @property
    def url(self):
        return self.allowed_origins[int(self.debug)]

    @property
    def root(self):
        return Path(__file__).parent.resolve()


config = APPSettings()
