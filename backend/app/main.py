import asyncio
import subprocess
import time
from asyncio import Event
from contextlib import asynccontextmanager
from threading import Lock
from typing import List

import uvicorn
from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from modules import __all_routers__
from modules.ws.tasks import send_messages, send_notifications, unsubscribe
from service.admin import create_admin
from service.logdan import Logger
from service.middleware.routes import router as middleware_router
from service.scheduler.base import scheduler
from settings import config
from starlette.middleware.sessions import SessionMiddleware
from watchdog.events import FileSystemEventHandler
from watchdog.observers import Observer

logger = Logger("handler_debug", level="debug")


class ChangeHandler(FileSystemEventHandler):
    def __init__(self, *commands):
        self.commands = commands
        self.processes: List[subprocess.Popen] = []
        self.__reloading: bool = True
        self.start_up()

    def shutdown(self):
        for process in self.processes:
            process.terminate()
            process.wait()

    def start_up(self):
        with Lock():
            if not self.__reloading:
                return
            logger.info(f"Reload processes: {[p.pid for p in self.processes]}")
            self.shutdown()
            self.processes = [
                subprocess.Popen(command.split()) for command in self.commands
            ]
            self.__reloading = False

    def on_modified(self, event):
        self.__reloading = True
        if event.src_path.endswith(".py"):
            self.start_up()


shutdown_event = Event()


@asynccontextmanager
async def lifespan(_: FastAPI):
    task1 = asyncio.create_task(send_messages())
    task2 = asyncio.create_task(send_notifications())
    yield
    await unsubscribe()
    await asyncio.gather(task1, task2)


def get_api_router() -> APIRouter:
    api_router = APIRouter(prefix="/api")
    for router in __all_routers__:
        api_router.include_router(router)
    return api_router


def create_test_app() -> FastAPI:
    app = FastAPI(lifespan=lifespan)
    app.include_router(get_api_router())
    return app


def create_app() -> FastAPI:
    app = FastAPI(
        title="Gearstore API",
        description="API to access and manipulate gearstore data",
        version="0.2.0",
        docs_url="/api/docs",
        redoc_url="/api/redoc",
        openapi_url="/api/openapi.json",
        lifespan=lifespan
    )

    # noinspection PyTypeChecker
    app.add_middleware(
        CORSMiddleware,
        allow_origins=config.allowed_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    # noinspection PyTypeChecker
    app.add_middleware(
        SessionMiddleware,
        secret_key=config.secret_key
    )
    middleware_router.attach(app)

    app.include_router(get_api_router())
    create_admin(app)
    return app


def run_debug():
    server_command = (
        f"uvicorn main:create_app --host 0.0.0.0 --port 8000 --forwarded-allow-ips * "
        f"--factory --proxy-headers --app-dir {config.root} --workers 4 --ws-max-size 67108864"
    )

    event_handler = ChangeHandler(server_command)
    observer = Observer()

    observer.schedule(event_handler, config.root, recursive=True)
    observer.start()

    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        observer.stop()
        event_handler.shutdown()
    observer.join()


async def main():
    scheduler.start()
    if config.debug:
        run_debug()
    else:
        uvicorn.run(
            "main:create_app",
            host="0.0.0.0",
            port=8000,
            ws="websockets",
            ws_max_size=67108864,
            workers=4,
            factory=True,
            forwarded_allow_ips="*",
            proxy_headers=True
        )


if __name__ == "__main__":
    asyncio.run(main())
