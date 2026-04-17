VENV = .venv
BACKEND = backend/app
TRANSLATION = $(BACKEND)/translations

server migrate migration bluetooth down: export_env
	@true

.PHONY: export_env
export_env:
	@echo "Загрузка $(STAGE).env..."
	$(eval include $(STAGE).env)
	$(eval export $(shell sed -n 's/^\([^=]\+\)=.*/\1/p' $(STAGE).env))

server:
	@if [ "$(STAGE)" = "prod" ]; then \
		docker compose --profile prod up --build -d && \
		./nginx/generate-prod.sh; \
	else \
		docker compose --profile dev up -d --build; \
	fi

down:
	@if [ "$(STAGE)" = "prod" ]; then \
		docker compose --profile prod down; \
	else \
		docker compose --profile dev down; \
	fi

bluetooth:
	./backend/bluetooth/generate-bluetooth.sh

migrate:
	$(VENV)/bin/python3 -m alembic upgrade head

migration:
	$(VENV)/bin/alembic revision --autogenerate -m $(filter-out $@,$(MAKECMDGOALS))

translations:
	msgcat $(TRANSLATION)/messages.pot $(TRANSLATION)/generated.pot -o $(TRANSLATION)/combined.pot
	pybabel init -i $(TRANSLATION)/combined.pot -d $(TRANSLATION) -l $(filter-out $@,$(MAKECMDGOALS))
	pybabel compile -d $(TRANSLATION)
	rm $(TRANSLATION)/combined.pot

%:
	@:
