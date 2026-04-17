from pydantic_settings import SettingsConfigDict
from utils.schemes import BaseConfigModel


class BluetoothSettings(BaseConfigModel):
    channel: str = "bluetooth_trigger"

    model_config = SettingsConfigDict(
        env_prefix="BLUETOOTH_",
    )


class RedisSettings(BaseConfigModel):
    port: int = 6379
    host: str = "redis"
    bluetooth: BluetoothSettings = BluetoothSettings()

    model_config = SettingsConfigDict(
        env_prefix="REDIS_",
    )

    @property
    def url(self):
        return "redis://{host}:{port}".format(host=self.host, port=self.port)


config = RedisSettings()
