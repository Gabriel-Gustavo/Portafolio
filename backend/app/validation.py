"""Validación de los datos del formulario y del archivo adjunto.

Nada de lo que manda el navegador se da por bueno: se revisan largos, formato, caracteres de
control y, en el adjunto, el contenido real del archivo (no solo la extensión ni el tipo que
declara el navegador).
"""

import io
import re
import unicodedata
import zipfile
from dataclasses import dataclass

from email_validator import EmailNotValidError, validate_email

# Vercel acepta hasta 4,5 MB por pedido: el adjunto puede pesar hasta 4 MB
MAX_FILE_BYTES = 4 * 1024 * 1024

NAME_MIN, NAME_MAX = 2, 100
MESSAGE_MIN, MESSAGE_MAX = 10, 5000
EMAIL_MAX = 254
PHONE_RE = re.compile(r"^[0-9+()\s-]{6,25}$")

# extensión -> (tipo MIME, firma de los primeros bytes)
FILE_TYPES = {
    ".pdf": ("application/pdf", (b"%PDF-",)),
    ".png": ("image/png", (b"\x89PNG\r\n\x1a\n",)),
    ".jpg": ("image/jpeg", (b"\xff\xd8\xff",)),
    ".jpeg": ("image/jpeg", (b"\xff\xd8\xff",)),
    ".docx": ("application/vnd.openxmlformats-officedocument.wordprocessingml.document", (b"PK\x03\x04",)),
}


class ValidationError(ValueError):
    """Error con un mensaje apto para mostrarle al usuario."""


@dataclass(frozen=True)
class ContactMessage:
    nombre: str
    email: str
    telefono: str
    mensaje: str


@dataclass(frozen=True)
class Attachment:
    filename: str
    content_type: str
    data: bytes


def _clean_line(value: str) -> str:
    """Texto de una línea: sin caracteres de control (evita inyección de encabezados de mail)."""
    value = unicodedata.normalize("NFC", value or "")
    value = "".join(" " if unicodedata.category(c).startswith("C") else c for c in value)
    return re.sub(r"\s+", " ", value).strip()


def _clean_text(value: str) -> str:
    """Texto de varias líneas: conserva saltos de línea y tabulaciones, quita el resto de controles."""
    value = unicodedata.normalize("NFC", value or "").replace("\r\n", "\n").replace("\r", "\n")
    value = "".join(c for c in value if c in "\n\t" or not unicodedata.category(c).startswith("C"))
    return re.sub(r"\n{4,}", "\n\n\n", value).strip()


def validate_message(nombre: str, email: str, telefono: str, mensaje: str) -> ContactMessage:
    nombre = _clean_line(nombre)
    if not NAME_MIN <= len(nombre) <= NAME_MAX:
        raise ValidationError(f"Escribí tu nombre y apellido (entre {NAME_MIN} y {NAME_MAX} caracteres).")

    email = _clean_line(email)
    if len(email) > EMAIL_MAX:
        raise ValidationError("El email es demasiado largo.")
    try:
        email = validate_email(email, check_deliverability=False).normalized
    except EmailNotValidError:
        raise ValidationError("Revisá el email: no tiene un formato válido.") from None

    telefono = _clean_line(telefono)
    if telefono and not PHONE_RE.fullmatch(telefono):
        raise ValidationError("Revisá el número de contacto: usá solo números, espacios, +, guiones o paréntesis.")

    mensaje = _clean_text(mensaje)
    if not MESSAGE_MIN <= len(mensaje) <= MESSAGE_MAX:
        raise ValidationError(f"El mensaje tiene que tener entre {MESSAGE_MIN} y {MESSAGE_MAX} caracteres.")

    return ContactMessage(nombre=nombre, email=email, telefono=telefono, mensaje=mensaje)


def _safe_filename(original: str, ext: str) -> str:
    base = original.replace("\\", "/").rsplit("/", 1)[-1]
    stem = base[: -len(ext)] if base.lower().endswith(ext) else base
    stem = unicodedata.normalize("NFKD", stem).encode("ascii", "ignore").decode()
    stem = re.sub(r"[^A-Za-z0-9._ -]", "", stem).strip(" .-_")[:80]
    return f"{stem or 'adjunto'}{ext}"


def _is_safe_docx(data: bytes) -> bool:
    """Un .docx real es un ZIP con word/document.xml y sin macros (vbaProject.bin)."""
    try:
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            names = {n.lower() for n in z.namelist()}
    except (zipfile.BadZipFile, ValueError):
        return False
    if "word/document.xml" not in names:
        return False
    return not any(n.endswith("vbaproject.bin") for n in names)


def validate_attachment(filename: str, data: bytes) -> Attachment:
    if len(data) > MAX_FILE_BYTES:
        raise ValidationError("El archivo pesa más de 4 MB. Elegí uno más liviano.")
    if not data:
        raise ValidationError("El archivo adjunto está vacío.")

    name = (filename or "").strip()
    ext = name[name.rfind("."):].lower() if "." in name else ""
    if ext not in FILE_TYPES:
        raise ValidationError("Ese tipo de archivo no se acepta. Usá PDF, Word (.docx) o una imagen PNG o JPG.")

    content_type, signatures = FILE_TYPES[ext]
    if not data.startswith(signatures):
        raise ValidationError("El contenido del archivo no coincide con su extensión.")
    if ext == ".docx" and not _is_safe_docx(data):
        raise ValidationError("El archivo Word no es válido o contiene macros.")

    return Attachment(filename=_safe_filename(name, ext), content_type=content_type, data=data)
