#!/bin/sh

envsubst '${APP_DOMAIN} ${FRONTEND_HOST} ${FRONTEND_PORT} ${BACKEND_HOST} ${BACKEND_PORT} ${TELEGRAM_HOST} ${TELEGRAM_PORT} ${MEDIA_ROOT}' \
    < /etc/nginx/templates/default.conf.template \
    > /etc/nginx/conf.d/default.conf

exec nginx -g 'daemon off;'