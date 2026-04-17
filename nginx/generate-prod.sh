#!/bin/bash

set -e

TEMPLATE="nginx/config/prod.conf.template"
TARGET="/etc/nginx/sites-available/${APP_DOMAIN}.conf"
ENABLED="/etc/nginx/sites-enabled/${APP_DOMAIN}.conf"
ROUTING_SRC="nginx/config/routing.conf"
ROUTING_DST="/etc/nginx/routing.conf"

REQUIRED="APP_DOMAIN FRONTEND_HOST FRONTEND_PORT BACKEND_HOST BACKEND_PORT TELEGRAM_HOST TELEGRAM_PORT MEDIA_ROOT"
for var in $REQUIRED; do
    if [ -z "${!var}" ]; then
        echo "Ошибка: $var не задана"
        exit 1
    fi
done

echo "Копирование $ROUTING_SRC → $ROUTING_DST"
sudo cp "$ROUTING_SRC" "$ROUTING_DST"

echo "Генерация $TARGET"
sudo touch "$TARGET"
sudo chmod 666 "$TARGET"
envsubst '${APP_DOMAIN} ${FRONTEND_HOST} ${FRONTEND_PORT} ${BACKEND_HOST} ${BACKEND_PORT} ${TELEGRAM_HOST} ${TELEGRAM_PORT} ${MEDIA_ROOT}' \
    < "$TEMPLATE" \
    > "$TARGET"

sudo chown root:root "$TARGET"
sudo chmod 644 "$TARGET"

[ -L "$ENABLED" ] && sudo rm "$ENABLED"
sudo ln -s "$TARGET" "$ENABLED"

sudo  systemctl reload nginx && echo "Готово!"