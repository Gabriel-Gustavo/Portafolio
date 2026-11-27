"""Punto de entrada para Vercel.

Vercel convierte cada archivo de /api en una función serverless. Esta función expone la misma
app de FastAPI que corre en local (backend/app/main.py); vercel.json le manda todo /api/*.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "backend"))

from app.main import app  # noqa: E402  (Vercel busca una variable llamada "app")

__all__ = ["app"]
