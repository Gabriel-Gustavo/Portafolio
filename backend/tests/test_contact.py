import io
import zipfile
from dataclasses import replace

import pytest
from fastapi.testclient import TestClient

from app import main
from app.config import settings as base_settings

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


def test_archivo_apenas_mayor_a_5mb(client, sent):
    big = b"%PDF-" + b"0" * (5 * 1024 * 1024)
    r = client.post("/api/contact", data=VALID, files={"adjunto": ("cv.pdf", big)})
    assert r.status_code == 422 and "5 MB" in r.json()["error"]
    assert not sent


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
