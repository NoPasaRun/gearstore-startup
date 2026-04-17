import io
import os
import uuid
from abc import ABC, abstractmethod
from pathlib import Path

import aiofiles
import aiofiles.os
from PIL.Image import Image
from service.logdan.base import Logger

media_logger = Logger(name=__name__, level="debug")


class MediaObject(ABC):

    def __init__(self, data: bytes, extension: str):
        self.__data = data
        self.__extension = extension

    def get_format(self) -> str:
        return self.__extension

    def get_bytes(self) -> bytes:
        return self.__data


class MediaImage(MediaObject):

    def __init__(self, image: Image):
        super(MediaImage, self).__init__(b"", image.format.lower())
        self.__image = image

    def get_bytes(self) -> bytes:
        bytes_array = io.BytesIO()
        self.__image.save(bytes_array, format=self.__image.format)
        return bytes_array.getvalue()


class BaseLoader(ABC):

    @classmethod
    def generate_filename(cls) -> str:
        return str(uuid.uuid4())

    @abstractmethod
    async def save(self, file: MediaObject) -> str | None: ...

    @abstractmethod
    async def delete(self, filename: str, *args) -> str: ...

    @abstractmethod
    async def load(self, file_id: str) -> bytes | None: ...

    @abstractmethod
    async def get_url(self, filename: str) -> str: ...


class FileLoader(BaseLoader):

    default_location: Path = Path("/media").resolve()

    def __init__(self, rel_path: str):
        self.location = self.default_location / rel_path
        if not os.path.exists(self.location):
            os.makedirs(self.location)

    async def save(self, file: MediaObject) -> str | None:
        filename = f"{self.generate_filename()}.{file.get_format()}"
        try:
            async with aiofiles.open(self.location / filename, "wb") as f:
                await f.write(file.get_bytes())
        except Exception as e:
            media_logger.error(str(e))
        return filename

    async def delete(self, filename: str, *args) -> None:
        if (self.location / filename).exists():
            await aiofiles.os.remove(self.location / filename)

    async def load(self, filename: str) -> bytes | None:
        try:
            async with aiofiles.open(self.location / filename, "rb") as f:
                return await f.read()
        except Exception as e:
            media_logger.error(str(e))

    async def get_url(self, filename: str) -> str:
        return str(self.location / filename)


class MediaStorage:

    def __init__(self, loader: BaseLoader):
        self.__loader = loader

    async def save(self, file: MediaObject) -> str | None:
        return await self.__loader.save(file)

    async def delete(self, filename: str) -> None:
        await self.__loader.delete(filename)

    async def load(self, file_id: str) -> bytes | None:
        return await self.__loader.load(file_id)

    async def get_url(self, filename: str) -> str:
        return await self.__loader.get_url(filename)
