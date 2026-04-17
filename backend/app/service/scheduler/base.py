from apscheduler.executors.pool import ProcessPoolExecutor
from apscheduler.jobstores.sqlalchemy import SQLAlchemyJobStore
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from pytz import utc
from service.orm.settings import config

default_job_store = SQLAlchemyJobStore(url=config.sync_only_url)
jobstores = {"default": default_job_store}
executors = {
    "default": {"type": "threadpool", "max_workers": 20},
    "processpool": ProcessPoolExecutor(max_workers=5),
}
job_defaults = {"coalesce": False, "max_instances": 3}
scheduler = AsyncIOScheduler()
scheduler.configure(
    jobstores=jobstores,
    job_defaults=job_defaults,
    timezone=utc
)
