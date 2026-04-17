from datetime import datetime, timedelta

from babel.support import Translations
from fastapi import Request
from fastapi.exceptions import HTTPException, RequestValidationError
from fastapi.responses import JSONResponse
from service.logdan.base import Logger
from service.middleware import ReverseRouter
from settings import config
from starlette.middleware.base import BaseHTTPMiddleware
from gettext import gettext as _

logger = Logger(name="api_exception", level="warning")
router = ReverseRouter()

RATE_LIMIT_DURATION = timedelta(minutes=1)
RATE_LIMIT_REQUESTS = 300
REQUEST_COUNTS = dict()


def load_translations(language: str):
    translations = Translations.load(config.root / "translations", [language])
    return translations


@router.middleware(BaseHTTPMiddleware)
async def set_ratelimit(request: Request, call_next):
    client_ip = request.client.host

    request_count, last_request = REQUEST_COUNTS.get(
        client_ip, (0, datetime.min)
    )
    elapsed_time = datetime.now() - last_request

    if elapsed_time > RATE_LIMIT_DURATION:
        request_count = 1
    else:
        if request_count >= RATE_LIMIT_REQUESTS:
            return JSONResponse(
                status_code=429,
                content={
                    "message": _("Rate limit exceeded. Please try again later.")
                },
            )
        request_count += 1

    REQUEST_COUNTS[client_ip] = (request_count, datetime.now())
    return await call_next(request)


@router.middleware(BaseHTTPMiddleware)
async def set_language(request: Request, call_next):
    language = request.headers.get("Accept-Language", "en")
    request.state.translations = load_translations(language)
    return await call_next(request)


@router.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    errors = []
    for error in exc.errors():
        field = error["loc"][-1]
        message = error["msg"]
        logger.warning(str(error))
        if reason := error.get("ctx", dict()).get("reason"):
            message = message.replace(f": {reason}", "")
        if original_error := error.get("ctx", dict()).get("error"):
            if error.get("type") == "json_invalid":
                message = _(f"Not valid json symbol: {field}")
            else:
                message = (
                    original_error.args[0]
                    if hasattr(original_error, "args")
                    else str(original_error)
                )
        if hasattr(request.state, "translations") and request.state.translations:
            message = request.state.translations.gettext(message)
        errors.append({"field": field, "message": message})

    return JSONResponse(
        status_code=422,
        content={"detail": errors},
    )


@router.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    status_code = exc.status_code
    detail = exc.detail

    if hasattr(request.state, "translations") and request.state.translations:
        detail = request.state.translations.gettext(exc.detail)

    return JSONResponse(
        status_code=status_code,
        content={"detail": [{'message': detail}]},
    )


@router.exception_handler(Exception)
async def http_general_exception_handler(request: Request, exc: Exception):
    detail = exc.args[0] if exc.args else _("Server error")

    if hasattr(request.state, "translations") and request.state.translations:
        detail = request.state.translations.gettext(detail)

    return JSONResponse(
        status_code=422,
        content={"detail": detail},
    )
