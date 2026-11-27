"""Backend del portafolio: recibe el formulario de contacto y sirve el sitio ya compilado.

Correr en desarrollo (desde la carpeta backend):
    uvicorn app.main:app --reload --port 8000 --no-server-header
"""

import logging

from fastapi import FastAPI, File, Form, Request, UploadFile
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from starlette.concurrency import run_in_threadpool
from starlette.exceptions import HTTPException as StarletteHTTPException
from starlette.middleware.cors import CORSMiddleware
from starlette.middleware.trustedhost import TrustedHostMiddleware

from .config import Settings, settings as default_settings
from .mailer import MailError, build_email, send_email
from .security import BodySizeLimitMiddleware, RateLimiter, SecurityHeadersMiddleware, client_ip, origin_allowed
from .validation import MAX_FILE_BYTES, ValidationError, validate_attachment, validate_message

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
log = logging.getLogger("portafolio")

# adjunto + campos de texto + encabezados multipart
MAX_BODY_BYTES = MAX_FILE_BYTES + 64 * 1024


def error(message: str, status: int) -> JSONResponse:
    return JSONResponse({"ok": False, "error": message}, status_code=status)


def create_app(settings: Settings = default_settings) -> FastAPI:
    # sin /docs ni /openapi.json en público: no hace falta exponer el esquema de la API
    app = FastAPI(title="Portafolio", docs_url=None, redoc_url=None, openapi_url=None)
    limiter = RateLimiter(settings.rate_limit_count, settings.rate_limit_window)

    # el último que se agrega es el primero que recibe el pedido
    app.add_middleware(BodySizeLimitMiddleware, max_bytes=MAX_BODY_BYTES, require_length=not settings.on_vercel)
    if settings.allowed_origins:
        app.add_middleware(
            CORSMiddleware,
            allow_origins=list(settings.allowed_origins),
            allow_methods=["POST"],
            allow_headers=[],
            allow_credentials=False,
            max_age=600,
        )
    app.add_middleware(SecurityHeadersMiddleware, https=settings.https)
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=list(settings.allowed_hosts))

    @app.exception_handler(RequestValidationError)
    async def on_bad_request(_: Request, __: RequestValidationError):
        return error("Los datos enviados no son válidos.", 422)

    @app.exception_handler(StarletteHTTPException)
    async def on_http_error(request: Request, exc: StarletteHTTPException):
        if request.url.path.startswith("/api/"):
            return error("No encontrado." if exc.status_code == 404 else "Pedido no válido.", exc.status_code)
        return JSONResponse({"detail": exc.detail}, status_code=exc.status_code)

    @app.exception_handler(Exception)
    async def on_unexpected(_: Request, exc: Exception):
        log.exception("Error inesperado: %s", type(exc).__name__)
        return error("Ocurrió un error. Probá de nuevo en unos minutos.", 500)

    @app.get("/api/health")
    async def health():
        return {"ok": True}

    @app.post("/api/contact")
    async def contact(
        request: Request,
        nombre: str = Form(""),
        email: str = Form(""),
        telefono: str = Form(""),
        mensaje: str = Form(""),
        sitio_web: str = Form(""),
        adjunto: UploadFile | None = File(None),
    ):
        if not origin_allowed(request, settings.allowed_origins):
            return error("Origen no permitido.", 403)

        if not limiter.allow(client_ip(request, settings.trust_proxy)):
            return error("Mandaste varios mensajes seguidos. Esperá unos minutos y probá de nuevo.", 429)

        # trampa para bots: se responde como si estuviera todo bien, pero no se envía nada
        if sitio_web.strip():
            log.info("Envío descartado por el honeypot")
            return {"ok": True}

        try:
            msg = validate_message(nombre, email, telefono, mensaje)
            attachment = None
            if adjunto is not None and adjunto.filename:
                data = await adjunto.read(MAX_FILE_BYTES + 1)
                attachment = validate_attachment(adjunto.filename, data)
        except ValidationError as exc:
            return error(str(exc), 422)
        finally:
            if adjunto is not None:
                await adjunto.close()

        try:
            await run_in_threadpool(send_email, build_email(msg, attachment, settings), settings)
        except MailError as exc:
            log.error("No se pudo enviar el mail (%s)", exc)
            return error("No se pudo enviar el mensaje. Probá de nuevo en unos minutos.", 502)

        log.info("Mensaje de contacto enviado%s", " con adjunto" if attachment else "")
        return {"ok": True}

    # el sitio compilado (frontend/dist) se sirve desde la raíz, después de las rutas de la API
    # (en Vercel el sitio lo sirve Vercel directamente y esta función solo atiende /api)
    if settings.frontend_dist.is_dir():
        app.mount("/", StaticFiles(directory=settings.frontend_dist, html=True), name="site")
    elif not settings.on_vercel:
        log.warning("No se encontró %s: corré `npm run build` en frontend para servir el sitio.", settings.frontend_dist)

    return app


app = create_app()
