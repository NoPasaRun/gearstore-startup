import json
import asyncio
import subprocess
from settings import config
from redis.asyncio import ConnectionPool, Redis


async def main():
    redis = Redis(
        connection_pool=ConnectionPool.from_url(
            config.redis.url,
            decode_responses=True,
            max_connections=40
        )
    )
    pubsub = redis.pubsub()
    await pubsub.subscribe(config.channel)

    async for message in pubsub.listen():
        if message["type"] == "message":
            try:
                with open(config.file_path, "w", encoding="utf-8") as f:
                    data = json.loads(message["data"])
                    phone, code = data.get("phone_number", ""), data.get("verification_code", "")
                    if not phone or not code:
                        continue
                    f.write(f"+7{phone}:" + " - ".join(map("".join, zip(code[::2], code[1::2]))))
                process = subprocess.Popen([
                    "obexftp", "--nopath", "--noconn", "--uuid", "none",
                    "-b", config.device_address, "--channel",
                    "5", "-p", config.file_path
                ])
                process.wait()
            except subprocess.CalledProcessError as e:
                print(f"Ошибка отправки файла: {e}")


if __name__ == "__main__":
    asyncio.run(main())
