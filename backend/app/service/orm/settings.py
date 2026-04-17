from pydantic_settings import BaseSettings, SettingsConfigDict


class DBSettings(BaseSettings):
    user: str
    password: str
    name: str
    port: int = 5432
    host: str = "postgres"
    echo: bool = False

    model_config = SettingsConfigDict(env_prefix="DB_")

    @property
    def url(self):
        return "postgresql+asyncpg://{user}:{password}@{host}:{port}/{name}".format(
            user=self.user,
            password=self.password,
            port=self.port,
            name=self.name,
            host=self.host,
        )

    @property
    def sync_only_url(self):
        return self.url.replace("+asyncpg", "")


config = DBSettings()
