from service.logdan import Logger
from service.orm.settings import config
from sqlalchemy import create_engine
from sqlalchemy.ext.asyncio import (AsyncSession, async_sessionmaker,
                                    create_async_engine)
from sqlalchemy.pool import AsyncAdaptedQueuePool

db_logger = Logger("db_exception", level="error")


engine = create_async_engine(
    config.url,
    echo=config.echo,
    poolclass=AsyncAdaptedQueuePool,
    pool_size=20,
    max_overflow=40,
    pool_timeout=10,
    pool_recycle=1800,
)
sync_engine = create_engine(config.url, echo=config.echo)
session_maker = async_sessionmaker(
    bind=engine, expire_on_commit=False, class_=AsyncSession
)


async def create_session() -> AsyncSession:
    async with session_maker() as session:
        yield session
