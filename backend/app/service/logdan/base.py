import logging
from typing import Any

from settings import config


class LevelFilter(object):
    def __init__(self, level):
        self.__level = level

    def filter(self, log_record):
        return self.__level in [0, log_record.levelno]


FORMAT = logging.Formatter(
    "%(levelname)-8s | %(asctime)-s | %(message)-100s | %(filename)-30s | %(lineno)-d",
    datefmt="%d-%m-%Y %H:%M:%S",
)
LEVEL_MAPPER = {
    "debug": logging.DEBUG,
    "info": logging.INFO,
    "warning": logging.WARNING,
    "warn": logging.WARN,
    "error": logging.ERROR,
    "critical": logging.CRITICAL,
}


def init_handlers():
    handlers = [
        (logging.FileHandler(config.root / "logs/info.log"), logging.INFO),
        (logging.FileHandler(config.root / "logs/warning.log"), logging.WARNING),
        (logging.FileHandler(config.root / "logs/error.log"), logging.ERROR),
        (logging.StreamHandler(), None),
    ]
    for i, (handler, lev) in enumerate(handlers):
        if lev is not None:
            handler.setLevel(lev)
            handler.addFilter(LevelFilter(lev))
        handler.setFormatter(FORMAT)
        handlers[i] = handler
    return handlers


HANDLERS = init_handlers()


class Logger:

    def __new__(cls, name: str, level: Any = logging.INFO) -> logging.Logger:
        if isinstance(level, str):
            level = LEVEL_MAPPER.get(level.lower(), logging.INFO)
        obj = logging.getLogger(name)
        obj.setLevel(level)
        for handler in HANDLERS:
            obj.addHandler(handler)
        return obj


if __name__ == "__main__":
    logger = Logger(__name__, "info")
    logger.info("Test log")
