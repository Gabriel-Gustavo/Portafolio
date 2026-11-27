import io
import zipfile
from dataclasses import replace

import pytest
from fastapi.testclient import TestClient

from app import main
from app.config import settings as base_settings
from app.security import BodySizeLimitMiddleware, client_ip
from app.validation import MAX_FILE_BYTES

ORIGIN = "http://localhost:5173"
VALID = {"nombre": "Ana Pérez", "email": "ana@example.com", "telefono": "+54 9 11 1234-5678", "mensaje": "Hola, tengo una búsqueda abierta."}


@pytest.fixture
def sent(monkeypatch):
    mails = []
    monkeypatch.setattr(main, "send_email", lambda email, settings: mails.append(email))
    return mails


@pytest.fixture
def client(sent):
    s = replace(base_settings, allowed_origins=(ORIGIN,), allowed_hosts=("testserver",), rate_limit_count=3, mail_dry_run=True)
    return TestClient(main.create_app(s), headers={"Origin": ORIGIN})


def docx_bytes(macro=False):
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as z:
        z.writestr("word/document.xml", "<w:document/>")
        if macro:
            z.writestr("word/vbaProject.bin", b"x")
    return buf.getvalue()


def test_envio_valido(client, sent):
    r = client.post("/api/contact", data=VALID)
    assert r.status_code == 200 and r.json() == {"ok": True}
    assert len(sent) == 1
    assert sent[0]["Reply-To"] == "Ana Pérez <ana@example.com>"


def test_con_pdf(client, sent):
    r = client.post("/api/contact", data=VALID, files={"adjunto": ("../../cv final.pdf", b"%PDF-1.7 contenido", "text/html")})
    assert r.status_code == 200
    part = next(sent[0].iter_attachments())
    assert part.get_filename() == "cv final.pdf"
    assert part.get_content_type() == "application/pdf"


def test_docx_ok_y_con_macros(client):
    assert client.post("/api/contact", data=VALID, files={"adjunto": ("cv.docx", docx_bytes())}).status_code == 200
    assert client.post("/api/contact", data=VALID, files={"adjunto": ("cv.docx", docx_bytes(macro=True))}).status_code == 422


@pytest.mark.parametrize("name,content", [
    ("virus.exe", b"MZ\x90\x00"),
    ("foto.png", b"<script>alert(1)</script>"),
    ("cv.pdf", b"MZ disfrazado de pdf"),
    ("pagina.html", b"<html></html>"),
])
def test_rechaza_archivos_peligrosos(client, sent, name, content):
    r = client.post("/api/contact", data=VALID, files={"adjunto": (name, content)})
    assert r.status_code == 422
    assert not sent


def test_archivo_apenas_mayor_al_limite(client, sent):
    big = b"%PDF-" + b"0" * MAX_FILE_BYTES
    r = client.post("/api/contact", data=VALID, files={"adjunto": ("cv.pdf", big)})
    assert r.status_code == 422 and "4 MB" in r.json()["error"]
    assert not sent


def test_adjunto_de_casi_4mb_entra(client, sent):
    ok = b"%PDF-" + b"0" * (MAX_FILE_BYTES - 10)
    assert client.post("/api/contact", data=VALID, files={"adjunto": ("cv.pdf", ok)}).status_code == 200


def test_pedido_enorme_se_corta_antes_de_leerlo(client):
    big = b"%PDF-" + b"0" * (6 * 1024 * 1024)
    r = client.post("/api/contact", data=VALID, files={"adjunto": ("cv.pdf", big)})
    assert r.status_code == 413


@pytest.mark.parametrize("field,value", [
    ("email", "no-es-un-mail"),
    ("nombre", "A"),
    ("mensaje", "corto"),
    ("telefono", "llamame<script>"),
    ("nombre", "x" * 101),
])
def test_validaciones(client, sent, field, value):
    r = client.post("/api/contact", data={**VALID, field: value})
    assert r.status_code == 422 and r.json()["error"]
    assert not sent


def test_sin_inyeccion_de_encabezados(client, sent):
    r = client.post("/api/contact", data={**VALID, "nombre": "Ana\r\nBcc: victima@example.com"})
    assert r.status_code == 200
    assert "\n" not in sent[0]["Subject"] and sent[0]["Bcc"] is None


def test_honeypot(client, sent):
    r = client.post("/api/contact", data={**VALID, "sitio_web": "http://spam.example"})
    assert r.status_code == 200
    assert not sent


def test_origen_ajeno(client, sent):
    r = client.post("/api/contact", data=VALID, headers={"Origin": "https://sitio-malicioso.example"})
    assert r.status_code == 403
    assert not sent


def test_limite_de_envios(client):
    codes = [client.post("/api/contact", data=VALID).status_code for _ in range(4)]
    assert codes == [200, 200, 200, 429]


def test_encabezados_de_seguridad(client):
    h = client.get("/api/health").headers
    assert "default-src 'self'" in h["content-security-policy"]
    assert h["x-content-type-options"] == "nosniff"
    assert h["x-frame-options"] == "DENY"
    assert "server" not in h


def test_host_no_permitido(sent):
    s = replace(base_settings, allowed_hosts=("midominio.com",))
    r = TestClient(main.create_app(s)).get("/api/health")
    assert r.status_code == 400


def test_sin_documentacion_publica(client):
    assert client.get("/docs").status_code == 404
    assert client.get("/openapi.json").status_code == 404


# ---------- comportamiento en Vercel ----------

def vercel_client(sent_list):
    s = replace(base_settings, allowed_origins=(), allowed_hosts=("*.vercel.app",), on_vercel=True,
                trust_proxy=True, https=True, rate_limit_count=2)
    return TestClient(main.create_app(s), base_url="https://portafolio.vercel.app")


def test_vercel_mismo_sitio_y_https(sent):
    c = vercel_client(sent)
    r = c.post("/api/contact", data=VALID, headers={"Origin": "https://portafolio.vercel.app"})
    assert r.status_code == 200 and len(sent) == 1
    assert "max-age" in r.headers["strict-transport-security"]


def test_vercel_rechaza_otro_sitio(sent):
    c = vercel_client(sent)
    r = c.post("/api/contact", data=VALID, headers={"Origin": "https://otro.vercel.app"})
    assert r.status_code == 403 and not sent


def test_vercel_limite_por_ip_real(sent):
    c = vercel_client(sent)
    h = {"Origin": "https://portafolio.vercel.app", "X-Real-IP": "200.1.1.1"}
    codes = [c.post("/api/contact", data=VALID, headers=h).status_code for _ in range(3)]
    assert codes == [200, 200, 429]
    # otro visitante no queda bloqueado por el anterior
    h2 = {**h, "X-Real-IP": "200.2.2.2"}
    assert c.post("/api/contact", data=VALID, headers=h2).status_code == 200


def test_client_ip_sin_proxy_ignora_encabezados():
    class R:
        headers = {"x-real-ip": "1.2.3.4"}
        class client: host = "9.9.9.9"
    assert client_ip(R, trust_proxy=False) == "9.9.9.9"
    assert client_ip(R, trust_proxy=True) == "1.2.3.4"


def test_sin_content_length_solo_se_acepta_en_vercel():
    import asyncio
    from starlette.requests import Request
    from starlette.responses import PlainTextResponse

    async def run(require):
        mw = BodySizeLimitMiddleware(None, max_bytes=10, require_length=require)
        scope = {"type": "http", "method": "POST", "path": "/api/contact", "headers": [], "query_string": b""}
        async def nxt(_): return PlainTextResponse("ok")
        return (await mw.dispatch(Request(scope), nxt)).status_code

    assert asyncio.run(run(True)) == 411
    assert asyncio.run(run(False)) == 200


def test_entrada_de_vercel_importa_la_app():
    import importlib.util, pathlib
    path = pathlib.Path(__file__).resolve().parents[2] / "api" / "index.py"
    spec = importlib.util.spec_from_file_location("vercel_index", path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    assert mod.app.title == "Portafolio"
