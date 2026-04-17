from datetime import timedelta

from pydantic_settings import SettingsConfigDict
from utils.schemes import BaseConfigModel


class JWTSettings(BaseConfigModel):
    token_ttl: timedelta = timedelta(minutes=30)
    secret_key: str = "secret"

    model_config = SettingsConfigDict(
        env_prefix="JWT_",
    )


class AuthSettings(BaseConfigModel):
    session_ttl: timedelta = timedelta(days=1)

    model_config = SettingsConfigDict(
        env_prefix="AUTH_",
    )

    @property
    def cookie_session_id(self):
        return "session_id"

    @property
    def cookie_profile_id(self):
        return "profile_id"

    @property
    def key_template(self):
        return "session_id.{}"


class SMSettings(BaseConfigModel):
    code_ttl: timedelta = timedelta(minutes=3)

    model_config = SettingsConfigDict(
        env_prefix="SMS_",
    )

    @property
    def key_template(self):
        return "verification_id.{ip}:{id}"


class VerificationSettings(BaseConfigModel):
    sms: SMSettings = SMSettings()
    auth: AuthSettings = AuthSettings()
    jwt: JWTSettings = JWTSettings()


config = VerificationSettings()
