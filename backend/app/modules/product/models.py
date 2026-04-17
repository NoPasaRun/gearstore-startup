from datetime import timedelta
from typing import List, Tuple

from service.media.base import MediaStorage
from service.orm.base import Base
from service.redis.base import CacheManager
from sqlalchemy import (
    ARRAY,
    Enum,
    Float,
    ForeignKey,
    String,
    Text,
    func,
    literal_column,
    select,
    text
)
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import Mapped, mapped_column, relationship
from utils.enums import MediaLoader, ProductCondition, OrderBy
from utils.string import slugify

cache_manager = CacheManager()


class Product(Base):

    exclude = {
        "loader", "car_gen_id", "detail_type_id",
        "profile_id", "filenames"
    }

    MEDIA_PATH: str = "products"
    IMAGE_LIMIT: int = 8
    DEFAULT_LOADER: str = MediaLoader.FILE_LOADER
    PROFILE_PRODUCT_CACHE_KEY: str = "profile.product"
    PRODUCT_CACHE_KEY: str = "product"
    PRODUCT_SLUGS_CACHE_KEY: str = "slugs"

    price: Mapped[int] = mapped_column(nullable=False, index=True)
    address: Mapped[str] = mapped_column(String(1024), nullable=True)
    condition: Mapped[ProductCondition] = mapped_column(
        Enum(ProductCondition), nullable=False
    )
    score: Mapped[int] = mapped_column(
        nullable=False, server_default=text("0"), index=True
    )
    title: Mapped[str] = mapped_column(String(512), nullable=False)
    avito_url: Mapped[str] = mapped_column(Text, nullable=True)
    oem_number: Mapped[str] = mapped_column(String(50), nullable=True)
    description: Mapped[str] = mapped_column(Text, nullable=True)
    filenames: Mapped[List[str]] = mapped_column(
        ARRAY(String), nullable=False, default=[]
    )
    loader: Mapped[MediaLoader] = mapped_column(
        Enum(MediaLoader), default=DEFAULT_LOADER
    )

    profile_id: Mapped[int] = mapped_column(
        ForeignKey("profile.id"), nullable=False)
    car_gen_id: Mapped[int] = mapped_column(
        ForeignKey("car_gen.id"), nullable=False)
    detail_type_id: Mapped[int] = mapped_column(
        ForeignKey("detail_type.id"), nullable=False
    )

    profile = relationship("Profile", back_populates="products", uselist=False)
    car_gen = relationship("CarGen", uselist=False, back_populates="products")
    detail_type = relationship(
        "DetailType", uselist=False, back_populates="products")
    complaints = relationship(
        "ProductComplaint", uselist=True, back_populates="product", cascade="all,delete"
    )
    messages = relationship("Message", uselist=True, back_populates="product")

    @property
    def slug(self):
        return "-".join([slugify(self.title), str(self.id)])

    @classmethod
    def ranked_products_cte(cls, filters: tuple = (), joins: tuple = ()):
        sql = select(
            cls.id,
            cls.profile_id,
            literal_column("1.0").label("weight"),
            func.row_number()
            .over(partition_by=cls.profile_id, order_by=cls.id)
            .label("rn"),
            func.count().over(partition_by=cls.profile_id).label("cnt"),
        )
        for join in joins:
            sql = sql.join(*(join if hasattr(join, "__iter__") else (join,)))
        return sql.where(*filters).cte("ranked")

    @classmethod
    def base_order_by_cte(cls, filters: tuple = (), joins: tuple = ()):
        ranked = cls.ranked_products_cte(filters, joins)
        normalized = select(
            ranked.c.id,
            ranked.c.profile_id,
            ((ranked.c.rn.cast(Float) / ranked.c.cnt) / ranked.c.weight).label(
                "sort_key"
            ),
        ).cte("normalized")
        return normalized

    async def clear_product_cache(self):
        keys = [
            scanned_key
            for key in [
                f"{self.PROFILE_PRODUCT_CACHE_KEY}:*",
                f"{self.PRODUCT_CACHE_KEY}:*"
            ]
            async for scanned_key in cache_manager.scan_iter(key)
        ]
        await cache_manager.delete(*keys)

    async def delete(self, session: AsyncSession):
        await self.clear_product_cache()
        storage = MediaStorage(self.loader.get_loader()(self.MEDIA_PATH))
        for filename in self.filenames:
            await storage.delete(filename)
        return await super().delete(session)

    async def save(self, session: AsyncSession):
        result = await super().save(session)
        await self.clear_product_cache()
        return result

    @property
    async def images(self):
        storage = MediaStorage(self.loader.get_loader()(self.MEDIA_PATH))
        return [await storage.get_url(filename) for filename in self.filenames]

    @property
    async def image(self):
        images = await self.images
        return images[0] if images else None

    async def image_by_filename(self, filename: str):
        storage = MediaStorage(self.loader.get_loader()(self.MEDIA_PATH))
        return await storage.get_url(filename)

    @classmethod
    def get_sort_by_filter(cls, filters: Tuple, order_by: OrderBy):
        if order_by.value in OrderBy.price_range():
            return cls.price
        elif order_by.value in OrderBy.time_range():
            return cls.created_at
        elif order_by.value in OrderBy.score_range():
            return cls.score
        else:
            normalized = cls.base_order_by_cte(filters)
            return normalized.c.sort_key


class ProductComplaint(Base):

    CREATE_INTERVAL = timedelta(minutes=5)

    product_id: Mapped[int] = mapped_column(
        ForeignKey("product.id"), nullable=False)
    profile_id: Mapped[int] = mapped_column(
        ForeignKey("profile.id"), nullable=False)
    reason: Mapped[str] = mapped_column(Text, nullable=False)

    product = relationship(Product, back_populates="complaints", uselist=False)
    profile = relationship(
        "Profile", back_populates="complaints", uselist=False)
