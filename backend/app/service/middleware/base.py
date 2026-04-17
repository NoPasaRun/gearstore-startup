from dataclasses import dataclass
from typing import Any, Callable, List

from fastapi import FastAPI
from utils.enums import HandlerType


@dataclass
class Route:
    type: HandlerType
    func: Callable
    param: Any


class ReverseRouter:

    class RouteProxy:

        type: HandlerType
        router: "ReverseRouter"

        def __init__(self, param):
            self.param = param

        def __call__(self, func: Callable):
            self.router.add(Route(self.type, func, self.param))

    def __getattr__(self, type_: str):
        if type_ not in iter(HandlerType):
            raise ValueError(f"Invalid handler type: {type_}")
        namespace = {key: getattr(self.RouteProxy, key)
                     for key in dir(self.RouteProxy)}
        return type(
            self.RouteProxy.__name__,
            (),
            namespace | {"type": HandlerType(type_), "router": self},
        )

    def __init__(self):
        self.__routes: List[Route] = []

    def add(self, route: Route):
        self.__routes.append(route)

    def attach(self, app: FastAPI):
        for route in self.__routes:
            apply_function = getattr(app, f"add_{route.type.value}")
            if route.type == HandlerType.MIDDLEWARE:
                apply_function(route.param, dispatch=route.func)
            else:
                apply_function(route.param, route.func)
