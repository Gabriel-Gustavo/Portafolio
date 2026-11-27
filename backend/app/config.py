"""Configuración leída de variables de entorno (o del archivo backend/.env)."""

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BACKEND_DIR / ".env")


def _bool(name: str, default: bool) -> bool:
    return os.getenv(name, str(default)).strip().lower() in {"1", "true", "yes", "si", "sí"}


def _list(name: str, default: str) -> list[str]:
    return [v.strip().rstrip("/") for v in os.getenv(name, default).split(",") if v.strip()]


# Vercel define VERCEL=1 en sus funciones. Ahí los valores por defecto cambian para que solo haga
# falta cargar las variables de Gmail: envío real, HTTPS, dominios *.vercel.app y la IP real del
# visitante desde los encabezados del proxy de Vercel.
ON_VERCEL = bool(os.getenv("VERCEL"))


def _default_hosts() -> str:
    if not ON_VERCEL:
        return "localhost,127.0.0.1"
    hosts = ["*.vercel.app"]
    if os.getenv("VERCEL_PROJECT_PRODUCTION_URL"):  # dominio propio, si lo configurás en Vercel
        hosts.append(os.environ["VERCEL_PROJECT_PRODUCTION_URL"])
    return ",".join(hosts)


@dataclass(frozen=True)
class Settings:
    smtp_host: str = os.getenv("SMTP_HOST", "smtp.gmail.com")
    smtp_port: int = int(os.getenv("SMTP_PORT", "465"))
    smtp_user: str = os.getenv("SMTP_USER", "")
    smtp_password: str = os.getenv("SMTP_PASSWORD", "")
    mail_to: str = os.getenv("MAIL_TO", "")
    mail_dry_run: bool = _bool("MAIL_DRY_RUN", not ON_VERCEL)
    allowed_origins: tuple[str, ...] = tuple(_list("ALLOWED_ORIGINS", "" if ON_VERCEL else "http://localhost:5173,http://127.0.0.1:5173"))
    allowed_hosts: tuple[str, ...] = tuple(_list("ALLOWED_HOSTS", _default_hosts()))
    rate_limit_count: int = int(os.getenv("RATE_LIMIT_COUNT", "5"))
    rate_limit_window: int = int(os.getenv("RATE_LIMIT_WINDOW", "600"))
    https: bool = _bool("HTTPS", ON_VERCEL)
    # detrás de un proxy confiable (Vercel), la IP del visitante viene en X-Real-IP / X-Forwarded-For
    trust_proxy: bool = _bool("TRUST_PROXY", ON_VERCEL)
    # Vercel manda el tamaño del pedido; en otros entornos se exige para cortar pedidos enormes antes de leerlos
    on_vercel: bool = ON_VERCEL
    frontend_dist: Path = Path(os.getenv("FRONTEND_DIST", str(BACKEND_DIR.parent / "frontend" / "dist")))


settings = Settings()
