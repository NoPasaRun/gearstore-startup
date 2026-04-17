from typing import Optional

from utils.schemes import BaseConfigModel


class GetNotification(BaseConfigModel):
    profile_id: int
    text: str
    url: Optional[str] = None
