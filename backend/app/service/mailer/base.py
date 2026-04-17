import smtplib
import ssl
from typing import Optional

from service.logdan.base import Logger
from service.mailer.settings import config

ssl_context = ssl.SSLContext(ssl.PROTOCOL_TLS)
mail_logger = Logger(name="mail_logger", level="error")


class MailSender:

    def __init__(self, email: str, password: str):
        self.email = email
        self.password = password
        self.__server: Optional[smtplib.SMTP] = None

    @property
    def server(self) -> smtplib.SMTP_SSL | None:
        try:
            status = self.__server.noop()[0]
        except smtplib.SMTPServerDisconnected:
            status = -1
        except AttributeError:
            status = 0
        return self.__server if status == 250 else None

    @server.setter
    def server(self, obj: smtplib.SMTP):
        if isinstance(obj, smtplib.SMTP):
            self.__server = obj

    def get_or_reset(self) -> smtplib.SMTP:
        if self.server is not None:
            return self.server
        self.server = smtplib.SMTP("smtp.mail.ru", 587)

        self.__server.starttls(context=ssl_context)
        self.__server.login(self.email, self.password)

        return self.server

    def send_email(self, receiver_email: str, message: str):
        try:
            server = self.get_or_reset()
            server.sendmail(self.email, receiver_email, message)
        except Exception as e:
            mail_logger.error(str(e))


sender = MailSender(email=config.email, password=config.password)
