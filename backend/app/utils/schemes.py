import hashlib
from inspect import Parameter, signature
from typing import Callable

from fastapi import Depends, Query
from pydantic import BaseModel


class BaseConfigModel(BaseModel):

    @classmethod
    def as_query_model(cls) -> Callable:
        def dependency(**kwargs):
            return cls(**kwargs)

        params = {}
        for name, field in cls.model_fields.items():
            annotation = field.annotation
            default = field.default if field.default is not None else None
            extra = field.json_schema_extra or {}

            params[name] = Parameter(
                name=name,
                kind=Parameter.KEYWORD_ONLY,
                default=Query(default, **extra),
                annotation=annotation,
            )

        dependency.__signature__ = signature(dependency).replace(
            parameters=tuple(params.values())
        )
        return Depends(dependency)

    def as_dict(self):
        data = dict()
        for name in self.model_fields.keys():
            data[name] = str(getattr(self, name))
        return data

    def __hash__(self):
        data = ".".join([f"{k}={v}" for k, v in self.as_dict().items()])
        return int(hashlib.sha256(data.encode('utf-8')).hexdigest(), 16)
