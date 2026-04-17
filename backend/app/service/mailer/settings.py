from pydantic_settings import SettingsConfigDict
from utils.schemes import BaseConfigModel


class MailSettings(BaseConfigModel):
    email: str = None
    password: str = None

    model_config = SettingsConfigDict(
        env_prefix="MAIL_",
    )


config = MailSettings()
