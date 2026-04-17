FROM python:3.11

RUN apt-get update
RUN apt-get install -y ffmpeg

RUN python -m pip install poetry && \
    poetry config virtualenvs.create false

COPY pyproject.toml ./
RUN poetry lock
RUN poetry install

WORKDIR src

ENTRYPOINT alembic upgrade head && python main.py
