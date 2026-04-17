from datetime import datetime

from modules.notification.models import Notification
from modules.subscription.models import Subscription
from service.orm.connection import sync_engine
from service.scheduler.base import scheduler
from sqlalchemy import event, insert
from sqlalchemy.engine.base import Connection
from sqlalchemy.orm import Mapper


def create_notification_sub_alert(profile_id: int):
    with sync_engine.connect() as connection:
        connection.execute(
            insert(Notification).values(
                profile_id=profile_id, text=Subscription.UPDATE_TEXT
            )
        )
        connection.commit()


@event.listens_for(Subscription, "after_insert")
def alarm_on_subscription_expired(
    _: Mapper, __: Connection, target: Subscription
):
    t = target.last_update
    _datetime = datetime(
        year=t.year, month=t.month, day=t.day, hour=t.hour, minute=t.minute + 5
    )
    scheduler.add_job(
        create_notification_sub_alert,
        "date",
        next_run_time=_datetime,
        args=[target.profile_id],
    )
