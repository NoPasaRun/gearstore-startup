import asyncio
import re
from datetime import datetime
from typing import Any, Callable, Iterable, List, Optional, Set

from service.orm.connection import db_logger
from sqlalchemy import (
    BigInteger,
    TextClause,
    bindparam,
    delete,
    func,
    select,
    update
)
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import (
    DeclarativeBase,
    Mapped,
    declared_attr,
    mapped_column
)
from sqlalchemy.orm.decl_api import DeclarativeAttributeIntercept
from sqlalchemy_utils import generic_repr


def classname_to_tablename(class_name: str) -> str:
    return re.sub(r"(?<!^)(?=[A-Z])", "_", class_name).lower()


def raise_if_error(function: Callable) -> Callable:

    default_value = None
    if function.__name__ == "filter":
        default_value = Queryset()

    async def wrapper(self, session: AsyncSession, *args, **kwargs):
        try:
            return await function(self, session, *args, **kwargs)
        except Exception as err:
            db_logger.error(str(err))
            await session.rollback()
            return default_value

    return wrapper


class Queryset(list):
    def __init__(self, iterable: Optional[List] = None, count: int = 0):
        super().__init__(self)
        if iterable:
            self.extend(iterable)
        self.__count = count

    @property
    def count(self, **kwargs):
        return self.__count


class ExtendedBaseAttributes(DeclarativeAttributeIntercept):

    def __new__(cls, name, bases, attrs):
        if not (args := attrs.get("__table_args__")):
            args = attrs["__table_args__"] = dict()
        if isinstance(args, dict):
            args["extend_existing"] = True
        else:
            attrs["__table_args__"] += ({"extend_existing": True},)
        return super().__new__(cls, name, bases, attrs)


@generic_repr
class Base(DeclarativeBase, metaclass=ExtendedBaseAttributes):
    __abstract__ = True

    exclude: Set = {"created_at"}
    __table_args__ = {"extend_existing": True}

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    created_at: Mapped[datetime] = mapped_column(
        nullable=False, server_default=func.now(), index=True
    )

    def __hash__(self):
        return self.id

    def __init__(self, *_, **kwargs):
        super().__init__()
        for key, value in kwargs.items():
            setattr(self, key, value)

    def __new__(cls, new: Optional[bool] = None, **kwargs):
        self = super().__new__(cls)
        self.__new = new
        return self

    @property
    def new(self) -> bool:
        if self.__new is None:
            return not self.id
        return self.__new

    # noinspection PyMethodParameters
    @declared_attr
    def __tablename__(cls) -> str:
        return classname_to_tablename(cls.__name__)

    @classmethod
    async def get(cls, session: AsyncSession, *filters, **kwargs) -> "Base":
        query = await cls.filter(session, *filters, **kwargs)
        return query[0] if query else None

    @classmethod
    async def all(cls, session: AsyncSession, **kwargs) -> List["Base"]:
        return await cls.filter(session, **kwargs)

    @classmethod
    @raise_if_error
    async def execute(cls, session: AsyncSession, sql: TextClause):
        result = await session.execute(sql)
        return result.unique().fetchall()

    @classmethod
    @raise_if_error
    async def filter(
        cls,
        session: AsyncSession,
        *filters: List,
        having=tuple(),
        options=tuple(),
        joins=tuple(),
        order_by: Any = None,
        offset: int = None,
        limit: int = None,
        group_by=tuple(),
    ) -> Queryset["Base"]:
        sql = select(func.count().over().label("count"), cls)
        if options:
            sql = sql.options(*options)
        for join in joins:
            sql = sql.join(*(join if hasattr(join, "__iter__") else (join,)))
        if having:
            sql = sql.having(*having)
        if order_by is not None:
            sql = sql.order_by(order_by)
        if offset is not None:
            sql = sql.offset(offset)
        if limit is not None:
            sql = sql.limit(limit)
        if group_by:
            sql = sql.group_by(*group_by)
        data = (await session.execute(sql.where(*filters))).unique().fetchall()
        queryset = Queryset([row[1] for row in data],
                            data[0][0] if data else 0)

        return queryset

    # noinspection PyTypeChecker
    @classmethod
    def columns(cls) -> Set[str]:
        str_columns: Iterable = filter(lambda val: str(val), iter(cls.__table__.columns))
        return set([column.key for column in str_columns])

    @raise_if_error
    async def update(self, session: AsyncSession) -> bool:
        sql = (
            update(self.__class__)
            .values(**{col: getattr(self, col) for col in self.columns()})
            .where(self.id == self.__class__.id)
        )
        await session.execute(sql)
        await session.commit()
        return True

    @raise_if_error
    async def insert(self, session: AsyncSession) -> bool:
        session.add(self)
        await session.commit()
        return True

    async def save(self, session: AsyncSession) -> bool:
        if not self.new:
            result = await self.update(session)
        else:
            result = await self.insert(session)
        if result:
            await session.refresh(self)
        return result

    @classmethod
    @raise_if_error
    async def bulk_delete(cls, session: AsyncSession, *filters: List) -> bool:
        sql = delete(cls).filter(*filters)
        await session.execute(sql)
        await session.commit()
        return True

    @classmethod
    @raise_if_error
    async def bulk_update(cls, session: AsyncSession, values: List) -> bool:
        if not values:
            raise ValueError("values is empty")
        try:
            sql = (
                update(cls)
                .execution_options(synchronize_session=False)
                .filter(bindparam("id") == cls.id)
                .values(**{col: bindparam(col) for col in values[0]})
            )
            await session.execute(sql, values)
            await session.commit()
            return True
        except KeyError:
            raise ValueError(
                "values wrong dimensions, you stupid piece of shit."
                "Don't use bulk if you do not understand it."
            )

    @classmethod
    @raise_if_error
    async def bulk_insert(cls, session: AsyncSession, objects: List["Base"]) -> bool:
        non_insert: Iterable["Base"] = filter(lambda o: not o.new, objects)
        for obj in non_insert:
            await obj.update()
            objects.remove(obj)
        session.add_all(objects)
        await session.commit()
        return True

    @raise_if_error
    async def delete(self, session: AsyncSession) -> bool:
        await session.delete(self)
        await session.commit()
        return True

    def set_update_values(self, **kwargs):
        for key, value in kwargs.items():
            setattr(self, key, value)

    @classmethod
    def is_obj(cls, value) -> bool:
        return Base in value.__class__.__bases__

    async def as_dict(self, extra: Set = None, only: Set = None, exclude: Set = None):
        data, extra, only, exclude = (
            dict(), extra or set(), only or set(), exclude or set()
        )

        for col in filter(
            lambda c: c not in (self.exclude - extra - only) | exclude,
            only or (self.columns() | extra),
        ):
            if not hasattr(self, col):
                continue
            value = getattr(self, col)
            if asyncio.iscoroutine(value):
                value = await value
            if isinstance(value, (tuple, list)):
                value = [
                    (
                        await sub_value.as_dict(extra=extra, only=only)
                        if self.is_obj(sub_value)
                        else sub_value
                    )
                    for sub_value in value
                ]
            elif isinstance(value, datetime):
                value = value.strftime("%Y-%m-%d %H:%M:%S")
            elif self.is_obj(value):
                value = await value.as_dict(extra=extra, only=only)
            data[col] = value
        return data
