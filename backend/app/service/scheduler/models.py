from service.orm import Base
from sqlalchemy import Column, Float, LargeBinary, String


class Job(Base):

    __tablename__ = "apscheduler_jobs"

    id = Column(String(191), primary_key=True)
    created_at = None
    next_run_time = Column(Float, index=True)
    job_state = Column(LargeBinary, nullable=False)
