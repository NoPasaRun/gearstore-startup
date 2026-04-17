FROM nginx:alpine
RUN apk add --no-cache gettext

COPY config/default.conf.template /etc/nginx/templates/
COPY config/routing.conf /etc/nginx/
COPY entrypoint.sh /

RUN chmod +x /entrypoint.sh
ENTRYPOINT ["/entrypoint.sh"]

CMD ["nginx", "-g", "daemon off;"]