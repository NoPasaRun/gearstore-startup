import re
from gettext import gettext as _

from pydantic import EmailStr, Field, SecretStr, field_validator
from utils.schemes import BaseConfigModel


class LoginProfile(BaseConfigModel):
    email: EmailStr
    password: SecretStr = Field(min_length=8, max_length=72)


class Phone(BaseConfigModel):
    phone_number: str = Field()

    # noinspection PyNestedDecorators
    @field_validator("phone_number")
    @classmethod
    def validate_number(cls, value: str):
        match = re.match(r"^\d{10}$", value)
        if not match:
            raise ValueError(
                _("Phone number should match template: +7(XXX)XXX-XX-XX"))
        return value


class PhoneConfirm(BaseConfigModel):
    verification_code: str
    verification_id: str
