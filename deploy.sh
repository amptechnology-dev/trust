#!/bin/bash
set -e

cd "$(dirname "$0")"

DOMAIN="drkkcmt.com"
WWW_DOMAIN="www.drkkcmt.com"
EMAIL="devs.amptechnology@gmail.com"
CONTAINER="trust-app"
APP_PORT="3021"
API_HOST="officebackend.amptechnology.in"
BACKEND_DIR="/root/amp_portal_backend"
CERT_PATH="$BACKEND_DIR/certbot/conf/live/$DOMAIN/fullchain.pem"
NGINX_CONF="$BACKEND_DIR/nginx/conf.d/$DOMAIN.conf"

echo "=== Deploying $DOMAIN ==="

[ -f .env ] || { echo "ERROR: .env not found in $(pwd)"; exit 1; }
docker ps --format '{{.Names}}' | grep -qx nginx || { echo "ERROR: nginx is not running"; exit 1; }

docker compose pull
docker compose up -d --remove-orphans

wait_for_app() {
  for i in $(seq 1 30); do
    if docker exec nginx wget -q -T 3 --spider "http://$CONTAINER:$APP_PORT"; then
      echo "App is ready"
      return 0
    fi
    sleep 2
  done
  echo "ERROR: app not responding"
  docker logs --tail 50 "$CONTAINER" || true
  exit 1
}

reload_nginx() {
  if ! docker exec nginx nginx -t; then
    echo "ERROR: invalid nginx config, restoring previous one"
    if [ -f "$NGINX_CONF.bak" ]; then
      mv "$NGINX_CONF.bak" "$NGINX_CONF"
    else
      rm -f "$NGINX_CONF"
    fi
    exit 1
  fi
  docker exec nginx nginx -s reload
}

write_http_config() {
cat > "$NGINX_CONF" << NGINXEOF
server {
    listen 80;
    server_name $DOMAIN $WWW_DOMAIN;

    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }

    location / {
        return 200 'OK';
    }
}
NGINXEOF
}

write_https_config() {
cat > "$NGINX_CONF" << NGINXEOF
server {
    listen 80;
    server_name $DOMAIN $WWW_DOMAIN;

    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }

    location / {
        return 301 https://$DOMAIN\$request_uri;
    }
}

server {
    listen 443 ssl;
    server_name $WWW_DOMAIN;

    ssl_certificate /etc/letsencrypt/live/$DOMAIN/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/$DOMAIN/privkey.pem;

    return 301 https://$DOMAIN\$request_uri;
}

server {
    listen 443 ssl;
    server_name $DOMAIN;

    ssl_certificate /etc/letsencrypt/live/$DOMAIN/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/$DOMAIN/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;

    client_max_body_size 50m;

    location /backend-api/ {
        proxy_pass https://$API_HOST/api/;
        proxy_http_version 1.1;
        proxy_ssl_server_name on;
        proxy_set_header Host $API_HOST;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cookie_domain ~\.?amptechnology\.in\$ $DOMAIN;
        proxy_cookie_path /api /backend-api;
    }

    location / {
        proxy_pass http://$CONTAINER:$APP_PORT;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }
}
NGINXEOF
}

wait_for_app

if [ -f "$NGINX_CONF" ]; then
  cp "$NGINX_CONF" "$NGINX_CONF.bak"
fi

if [ ! -f "$CERT_PATH" ]; then
  echo "First time: requesting SSL certificate..."
  write_http_config
  reload_nginx

  docker run --rm \
    -v "$BACKEND_DIR/certbot/www:/var/www/certbot" \
    -v "$BACKEND_DIR/certbot/conf:/etc/letsencrypt" \
    certbot/certbot certonly \
    --webroot --webroot-path=/var/www/certbot \
    --cert-name "$DOMAIN" \
    --email "$EMAIL" --agree-tos --no-eff-email --non-interactive \
    -d "$DOMAIN" -d "$WWW_DOMAIN"
fi

write_https_config
reload_nginx

echo "=== https://$DOMAIN is live ==="