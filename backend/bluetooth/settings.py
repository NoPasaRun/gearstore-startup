import subprocess

from pydantic_settings import BaseSettings, SettingsConfigDict


class RedisSettings(BaseSettings):

    model_config = SettingsConfigDict(
        env_prefix="REDIS_",
    )

    container: str = "gearstore-redis"
    port: int = 6379

    def get_redis_ip(self):
        try:
            result = subprocess.run(
                "docker inspect -f {{range.NetworkSettings.Networks}}"
                "{{.IPAddress}}{{end}}".split() + [self.container],
                capture_output=True, text=True, check=True
            )
            return result.stdout.strip()
        except subprocess.CalledProcessError:
            return ValueError("No running redis")

    @property
    def url(self):
        return "redis://{host}:{port}".format(
            host=self.get_redis_ip(), port=self.port
        )


class BluetoothSettings(BaseSettings):
    channel: str = "bluetooth_trigger"
    file_path: str = "/tmp/bluetooth_data"
    device_address: str = "XX.XX.XX.XX"
    redis: RedisSettings = RedisSettings()

    model_config = SettingsConfigDict(
        env_prefix="BLUETOOTH_",
    )


config = BluetoothSettings()
