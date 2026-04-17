from importlib import import_module
from pathlib import Path
from typing import Callable

from fastapi import APIRouter
from service.logdan import Logger
from service.orm import Base

logger = Logger(__name__, level="error")


def auto_import(package: str, condition: Callable, obj_name: str = None):
    imported_objects = []

    for path in Path(__file__).parent.glob(f"*/{package}.py"):
        module_name = f"modules.{path.parent.name}.{package}"
        try:
            module = import_module(module_name)
            if not obj_name:
                modules = [
                    condition(getattr(module, attr_name)) for attr_name in dir(module)
                ]
            else:
                modules = [condition(getattr(module, obj_name))]
        except (ImportError, AttributeError):
            continue
        else:
            imported_objects.extend([obj for obj in modules if obj])
    return imported_objects


__all_models__ = auto_import(
    "models", lambda obj: hasattr(
        obj, "__bases__") and Base in obj.__bases__ and obj
)
__all_routers__ = auto_import(
    "routes", lambda obj: isinstance(obj, APIRouter) and obj, "router"
)
__all__ = ["Base", "__all_models__", "__all_routers__"]
