import functools
import json
from typing import Dict, Optional, Any

from redis.asyncio import ConnectionPool, Redis
from service.logdan.base import Logger
from service.redis.settings import config

logger = Logger(name=__name__, level="info")


class CacheManager(Redis):
    __instance: Optional['CacheManager'] = None

    def __init__(self):
        pool = ConnectionPool.from_url(config.url, decode_responses=True, max_connections=40)
        super().__init__(connection_pool=pool)

    def __new__(cls, *args, **kwargs):
        if cls.__instance is None:
            cls.__instance = super().__new__(cls)
        return cls.__instance

    async def get(self, key: str) -> Optional[Dict]:
        data = await super().get(key)
        return json.loads(data) if data else None

    async def set(self, key: str, value: Any, **kwargs):
        await super().set(
            key,
            json.dumps(value) if isinstance(
                value, (str, dict, list)) else value,
            **kwargs,
        )

    async def delete(self, *keys):
        logger.info(f"delete cache keys: {', '.join(map(str, keys))}")
        if len(keys) > 0:
            await super().delete(*keys)

    def cache(self, key_pattern: str, *arguments, expire: int = 300):
        def decorator(func):
            @functools.wraps(func)
            async def wrapper(*args, **kwargs):
                info = ":".join({f"{a}={(val := kwargs.get(a)) and hash(val)}" for a in arguments})
                key = f"{key_pattern}:{info}"
                cached_data = await self.get(key)

                if cached_data is not None:
                    return cached_data

                result = await func(*args, **kwargs)
                await self.set(key, result, ex=expire)

                return result

            return wrapper

        return decorator
