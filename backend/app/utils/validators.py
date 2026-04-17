import base64
import binascii
import io
import os
import re
import threading
import uuid
from gettext import gettext as _
from typing import List, Optional

import ffmpeg
from fastapi import HTTPException
from PIL import Image as PILImage
from PIL import UnidentifiedImageError
from pydantic import field_validator
from service.media.base import MediaImage, MediaObject
from starlette import status


# noinspection PyNestedDecorators
class AttachmentValidators:

    @field_validator("images", check_fields=False)
    @classmethod
    def validate_images(cls, data: List) -> list[MediaImage]:
        try:
            image_rows = [re.sub("^data:image/.+;base64,", "", line)
                          for line in data]
            return [
                MediaImage(PILImage.open(
                    io.BytesIO(base64.b64decode(image_data))))
                for image_data in image_rows
            ]
        except UnidentifiedImageError:
            raise HTTPException(
                detail=_(f"Invalid images"),
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            )
        except binascii.Error:
            raise HTTPException(
                detail=_(f"Not base64 string"),
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            )

    @field_validator("image", check_fields=False)
    @classmethod
    def validate_image(cls, data: str | None) -> Optional[MediaImage]:
        if not data:
            return
        try:
            image_data = re.sub("^data:image/.+;base64,", "", data)
            return MediaImage(PILImage.open(io.BytesIO(base64.b64decode(image_data))))
        except UnidentifiedImageError:
            raise HTTPException(
                detail=_(f"Invalid images"),
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            )
        except binascii.Error:
            raise HTTPException(
                detail=_(f"Not base64 string"),
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            )

    @classmethod
    def save_tmp_audiovisual(cls, filename: str, data: bytes):
        with open(filename, "wb") as f:
            f.write(data)

    @classmethod
    def validate_audiovisual(cls, data: str | None) -> Optional[MediaObject]:
        if not data:
            return
        try:
            string_data = re.sub("^data:(audio|video)/.+;base64,", "", data)
            media_data = base64.b64decode(string_data)
            filename: str = f"/tmp/tmp_{uuid.uuid4()}"

            (
                thread := threading.Thread(
                    target=cls.save_tmp_audiovisual, args=[
                        filename, media_data]
                )
            ).start()
            thread.join()

            output = ffmpeg.probe(filename)
            os.remove(filename)

            result = re.search(
                r"(webm|mpg|ogg|mp4|avi|mov|mp3|m4a|aac|oga|flac|aiff)",
                output["format"]["format_name"],
            )
            return MediaObject(data=media_data, extension=result.group(1))
        except ffmpeg.Error:
            raise HTTPException(
                detail=_(f"Video nor audio is valid"),
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            )
        except IndexError:
            raise HTTPException(
                detail=_(f"Client or server error"),
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
