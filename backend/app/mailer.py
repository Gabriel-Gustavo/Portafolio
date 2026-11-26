"""Arma y envía el mail del formulario por SMTP con TLS."""

import logging
import smtplib
import ssl
from email.message import EmailMessage
from email.utils import formataddr, make_msgid

from .config import Settings
from .validation import Attachment, ContactMessage

log = logging.getLogger("portafolio.mail")


class MailError(RuntimeError):
    pass


def build_email(msg: ContactMessage, attachment: Attachment | None, settings: Settings) -> EmailMessage:
    email = EmailMessage()
    # el remitente es siempre tu cuenta; el email del visitante va solo en Reply-To
    email["From"] = formataddr(("Portafolio", settings.smtp_user))
    email["To"] = settings.mail_to
    email["Reply-To"] = formataddr((msg.nombre, msg.email))
    email["Subject"] = f"Nuevo mensaje desde tu portafolio: {msg.nombre}"
    email["Message-ID"] = make_msgid(domain="portafolio.local")
    # solo texto plano: lo que escribe el visitante nunca se interpreta como HTML
    email.set_content(
        f"Nombre y apellido: {msg.nombre}\n"
        f"Email: {msg.email}\n"
        f"Número de contacto: {msg.telefono or '(no indicó)'}\n"
        f"Adjunto: {attachment.filename if attachment else '(sin adjunto)'}\n"
        "\n"
        f"Mensaje:\n{msg.mensaje}\n"
    )
    if attachment:
        maintype, subtype = attachment.content_type.split("/", 1)
        email.add_attachment(attachment.data, maintype=maintype, subtype=subtype, filename=attachment.filename)
    return email


def send_email(email: EmailMessage, settings: Settings) -> None:
    if settings.mail_dry_run:
        log.warning("MAIL_DRY_RUN activo: el mail no se envió.\n%s", email.get_body(("plain",)).get_content())
        return
    if not (settings.smtp_user and settings.smtp_password and settings.mail_to):
        raise MailError("Falta configurar SMTP_USER, SMTP_PASSWORD o MAIL_TO.")
    context = ssl.create_default_context()
    try:
        if settings.smtp_port == 465:
            with smtplib.SMTP_SSL(settings.smtp_host, settings.smtp_port, context=context, timeout=20) as s:
                s.login(settings.smtp_user, settings.smtp_password)
                s.send_message(email)
        else:
            with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=20) as s:
                s.starttls(context=context)
                s.login(settings.smtp_user, settings.smtp_password)
                s.send_message(email)
    except (smtplib.SMTPException, OSError) as exc:
        raise MailError(type(exc).__name__) from exc
