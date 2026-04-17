from gettext import gettext as _

from pydantic import (
    EmailStr,
    Field,
    SecretStr,
    field_validator
)
from fastapi import HTTPException
from starlette import status
from service.verification import verify_jwt_token
from utils.schemes import BaseConfigModel


class CreateBusinessProfile(BaseConfigModel):
    inn: str = Field(min_length=1, max_length=32)
    ogrn: str = Field(min_length=1, max_length=32)
    legal_address: str = Field(min_length=1, max_length=512)
    company_name: str = Field(min_length=1, max_length=128)


class CreateProfile(BaseConfigModel):
    name: str = Field(min_length=1, max_length=30)
    city_id: int
    email: EmailStr
    password: SecretStr = Field(min_length=8, max_length=72)
    jwt_token: SecretStr = Field()

    # noinspection PyNestedDecorators
    @field_validator("jwt_token")
    @classmethod
    def validate_jwt_token(cls, value: SecretStr):
        try:
            verify_jwt_token(value.get_secret_value())
            return value
        except ValueError:
            raise HTTPException(
                detail=_("Token is not valid"),
                status_code=status.HTTP_403_FORBIDDEN
            )


# noinspection PyNestedDecorators
class UpdateProfile(BaseConfigModel):
    name: str | None = Field(None, min_length=1, max_length=30)
    city_id: int | None = Field(None)
    is_phone_visible: bool | None = Field(None)
    jwt_token: SecretStr | None = Field(None)

    @field_validator("jwt_token")
    @classmethod
    def validate_jwt_token(cls, value: SecretStr):
        try:
            if not value:
                return
            verify_jwt_token(value.get_secret_value())
            return value
        except ValueError:
            raise HTTPException(
                detail=_("Token is not valid"),
                status_code=status.HTTP_403_FORBIDDEN
            )


class UpdateBusinessProfile(BaseConfigModel):
    inn: str | None = Field(None, min_length=1, max_length=32)
    ogrn: str | None = Field(None, min_length=1, max_length=32)
    legal_address: str | None = Field(None, min_length=1, max_length=512)
    company_name: str | None = Field(None, min_length=1, max_length=128)
