"""Protecciones HTTP: encabezados de seguridad, límite de tamaño, control de origen y límite de envíos."""

import threading
import time
from collections import deque
from urllib.parse import urlsplit

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse

# Solo se cargan recursos del propio sitio, más las fuentes de Google y los logos de la marquesina.
CSP = "; ".join([
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' https://fonts.googleapis.com",
    "font-src https://fonts.gstatic.com",
    "img-src 'self' data: https://cdn.jsdelivr.net https://cdn.simpleicons.org",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
])


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, https: bool = False):
        super().__init__(app)
        self.https = https

    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        h = response.headers
        h["Content-Security-Policy"] = CSP if self.https else CSP.replace("; upgrade-insecure-requests", "")
        h["X-Content-Type-Options"] = "nosniff"
        h["X-Frame-Options"] = "DENY"
        h["Referrer-Policy"] = "strict-origin-when-cross-origin"
        h["Permissions-Policy"] = "camera=(), microphone=(), geolocation=(), payment=(), usb=()"
        h["Cross-Origin-Opener-Policy"] = "same-origin"
        h["Cross-Origin-Resource-Policy"] = "same-origin"
        if self.https:
            h["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        path = request.url.path
        if path.startswith("/api/"):
            h["Cache-Control"] = "no-store"
        elif path.startswith("/assets/") and response.status_code == 200:
            # los archivos de /assets llevan un hash en el nombre: cambian de nombre en cada build
            h["Cache-Control"] = "public, max-age=31536000, immutable"
        elif h.get("content-type", "").startswith("text/html"):
            h["Cache-Control"] = "no-cache"
        if "server" in h:
            del h["server"]
        return response


class BodySizeLimitMiddleware(BaseHTTPMiddleware):
    """Corta los pedidos a /api más grandes que el máximo antes de leerlos."""

    def __init__(self, app, max_bytes: int, require_length: bool = True):
        super().__init__(app)
        self.max_bytes = max_bytes
        # en Vercel la plataforma ya limita el pedido (4,5 MB) y puede no reenviar Content-Length
        self.require_length = require_length

    async def dispatch(self, request: Request, call_next):
        if request.method == "POST" and request.url.path.startswith("/api/"):
            length = request.headers.get("content-length")
            if length is None:
                if self.require_length:
                    return JSONResponse({"error": "Falta el tamaño del pedido."}, status_code=411)
            elif not length.isdigit() or int(length) > self.max_bytes:
                return JSONResponse({"error": "El envío es demasiado grande (máximo 4 MB de adjunto)."}, status_code=413)
        return await call_next(request)


def client_ip(request: Request, trust_proxy: bool) -> str:
    """IP del visitante. Detrás de un proxy confiable (Vercel) viene en sus encabezados."""
    if trust_proxy:
        real = request.headers.get("x-real-ip") or request.headers.get("x-forwarded-for", "").split(",")[0]
        if real.strip():
            return real.strip()
    return request.client.host if request.client else "desconocida"


def origin_allowed(request: Request, allowed_origins: tuple[str, ...]) -> bool:
    """Acepta el pedido si viene del mismo sitio o de un origen configurado."""
    origin = request.headers.get("origin")
    if not origin:
        # sin Origin: usamos Referer si está; los navegadores siempre mandan Origin en un POST con fetch
        referer = request.headers.get("referer")
        if not referer:
            return False
        parts = urlsplit(referer)
        origin = f"{parts.scheme}://{parts.netloc}"
    origin = origin.rstrip("/")
    if origin in allowed_origins:
        return True
    # mismo sitio: el Origin coincide con el dominio pedido (o con el que reenvía el proxy de Vercel)
    hosts = {request.headers.get("host", ""), request.headers.get("x-forwarded-host", "")} - {""}
    return urlsplit(origin).netloc in hosts


class RateLimiter:
    """Ventana deslizante en memoria: N envíos por IP cada X segundos.

    Sirve para un solo proceso. Si el sitio corre con varios procesos o servidores, hay que
    cambiarlo por uno compartido (por ejemplo Redis) o limitar en el proxy.
    """

    def __init__(self, limit: int, window: int):
        self.limit = limit
        self.window = window
        self._hits: dict[str, deque[float]] = {}
        self._lock = threading.Lock()

    def allow(self, key: str) -> bool:
        now = time.monotonic()
        with self._lock:
            hits = self._hits.setdefault(key, deque())
            while hits and now - hits[0] > self.window:
                hits.popleft()
            if len(hits) >= self.limit:
                return False
            hits.append(now)
            if len(self._hits) > 10_000:  # evita que la tabla crezca sin fin
                for k in [k for k, v in self._hits.items() if not v or now - v[-1] > self.window]:
                    del self._hits[k]
            return True
