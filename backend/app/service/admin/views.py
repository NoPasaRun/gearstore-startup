import pickle
from datetime import datetime
from typing import Any, List

from modules import __all_models__
from service.scheduler.models import Job
from sqladmin import ModelView
from wtforms.validators import Optional


# noinspection PyUnresolvedReferences
class BaseAdminView(ModelView):
    form_include_pk = True
    form_excluded_columns = ["id", "created_at"]

    @property
    def column_list(self):
        return self.model.__table__.columns

    @property
    def form_args(self) -> dict[str, Any]:
        return {
            c.name: dict(validators=[Optional()])
            for c in self.model.__table__.columns
            if c.default or c.server_default
        }


class JobAdminView(ModelView, model=Job):
    column_list = [Job.id, Job.next_run_time, Job.job_state]
    column_labels = {
        Job.id: "Task ID",
        Job.next_run_time: "Next Run Time",
        Job.job_state: "Job Details",
    }
    column_formatters = {
        Job.next_run_time: lambda model, attr: (
            datetime.fromtimestamp(model.next_run_time).strftime(
                "%Y-%m-%d %H:%M:%S")
            if model.next_run_time
            else "Not scheduled"
        ),
        Job.job_state: lambda model, attr: str(pickle.loads(model.job_state)),
    }


JobAdminView: type[ModelView]


def get_generated_view_classes() -> List[type[ModelView]]:
    views_classes: List[type[ModelView]] = []
    for cls in __all_models__:
        class ModelAdminView(BaseAdminView, model=cls):
            column_list = cls.__table__.columns

        ModelAdminView.__name__ = ModelAdminView.__qualname__ = (
            f"{cls.__name__}GeneratedAdminView"
        )
        ModelAdminView: type[ModelView]

        views_classes.append(ModelAdminView)
    views_classes.append(JobAdminView)

    return views_classes
