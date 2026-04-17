from service.orm.base import Base
from sqlalchemy import ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship


class Notification(Base):
    profile_id: Mapped[int] = mapped_column(ForeignKey("profile.id"), nullable=False)
    text: Mapped[str] = mapped_column(String(256), nullable=False)
    url: Mapped[str] = mapped_column(String(512), nullable=True)

    profile = relationship(
        "Profile", back_populates="notifications", uselist=False)
