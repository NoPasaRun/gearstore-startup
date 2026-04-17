from datetime import timedelta
from email.message import EmailMessage

from service.mailer.base import sender
from service.orm.connection import session_maker
from service.verification import create_jwt_token
from settings import config
from sqlalchemy import text

from gettext import gettext as _


async def deactivate_user(profile_id: int):
    async with session_maker() as session:
        await session.execute(
            text("UPDATE profile SET is_active = false WHERE id = :id"),
            {"id": profile_id},
        )
        await session.commit()


def send_mail(profile, job_id: int, ttl: timedelta):
    jwt_token = create_jwt_token(
        {"profile_id": profile.id, "job_id": job_id}, token_ttl=ttl
    )
    confirmation_link = (
        f"{config.host}/api/profile/confirm-email?jwt_token={jwt_token}"
        .encode("ascii", errors="ignore")
        .decode("utf-8")
    )

    message = EmailMessage()
    message["From"] = sender.email
    message["To"] = profile.email
    message["Subject"] = _("Email confirmation")

    with open(
        config.root / "templates/email_template.html", "r", encoding="utf-8"
    ) as f:
        html_content = f.read().replace(
            "{{ confirmation_link }}", confirmation_link)

    message.set_content(
        _("Your email client does not support HTML. Follow the link: ")
        + confirmation_link
    )
    message.add_alternative(html_content, subtype="html")
    sender.send_email(profile.email, message.as_string())
