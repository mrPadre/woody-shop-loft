#!/usr/bin/env bash
# One-time server prep for WOODY SHOP (woody-shop.ru).
# Safe to run on a host with other apps — only touches /opt/woody-shop + shared 'web' network.
set -euo pipefail

APP_DIR="/opt/woody-shop"
DOMAIN="woody-shop.ru"
ENV_FILE="$APP_DIR/.env.production"

echo "=== 1) Docker network 'web' (shared reverse proxy) ==="
if ! docker network inspect web >/dev/null 2>&1; then
  docker network create web
  echo "created network web"
else
  echo "network web already exists"
fi

echo "=== 2) App directory ==="
mkdir -p "$APP_DIR"
# clone if repo URL passed: ./setup-server.sh git@github.com:org/woody-loft-shop.git
if [[ "${1:-}" != "" && ! -d "$APP_DIR/.git" ]]; then
  git clone "$1" "$APP_DIR"
fi

if [[ -d "$APP_DIR/.git" ]]; then
  cd "$APP_DIR"
  git remote set-url origin "$(git remote get-url origin)" 2>/dev/null || true
  git fetch origin
  git checkout main 2>/dev/null || true
  git pull --ff-only || true
fi

echo "=== 3) Check ports 80/443 (do NOT kill other projects) ==="
for port in 80 443; do
  if ss -ltn "( sport = :$port )" | grep -q ":$port"; then
    echo "WARNING: port $port already in use:"
    ss -ltnp | grep ":$port" || true
    echo "If another nginx/caddy holds 80/443, stop this compose nginx or reuse the existing proxy."
  else
    echo "port $port is free"
  fi
done

echo "=== 4) env.production (only if missing) ==="
if [[ ! -f "$ENV_FILE" ]]; then
  if [[ -f "$APP_DIR/.env.production.example" ]]; then
    cp "$APP_DIR/.env.production.example" "$ENV_FILE"
  else
    cat > "$ENV_FILE" <<'ENVEOF'
DOMAIN=woody-shop.ru
POSTGRES_USER=woody
POSTGRES_PASSWORD=
POSTGRES_DB=woody_db
MINIO_ROOT_USER=minioadmin
MINIO_ROOT_PASSWORD=
MINIO_BUCKET=woody-media
DATABASE_URL=postgresql://woody:${POSTGRES_PASSWORD}@postgres:5432/woody_db
S3_ENDPOINT=http://minio:9000
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=
S3_BUCKET=woody-media
S3_REGION=us-east-1
NEXT_PUBLIC_SITE_URL=https://woody-shop.ru
AUTH_SECRET=
ADMIN_EMAIL=
ADMIN_PASSWORD=
BACKUP_RETENTION_DAYS=7
ENVEOF
  fi
  chmod 600 "$ENV_FILE"
  echo "created $ENV_FILE — FILL SECRETS before up:"
  echo "  POSTGRES_PASSWORD, MINIO_ROOT_PASSWORD, S3_SECRET_KEY,"
  echo "  AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD"
else
  echo "$ENV_FILE already exists (left untouched)"
fi

echo "=== 5) Build & start only if secrets filled ==="
if grep -q 'PASSWORD=$' "$ENV_FILE" || grep -q 'AUTH_SECRET=$' "$ENV_FILE" || grep -q 'AUTH_SECRET=change-me' "$ENV_FILE"; then
  echo "SKIP docker compose up — set secrets in $ENV_FILE first"
  echo "Then run:"
  echo "  cd $APP_DIR && docker compose -f docker-compose.prod.yaml --env-file .env.production up -d --build"
else
  cd "$APP_DIR"
  docker compose -f docker-compose.prod.yaml --env-file .env.production up -d --build
  sleep 15
  docker compose -f docker-compose.prod.yaml --env-file .env.production exec -T app npx prisma db push --skip-generate || true
  echo "stack is up"
fi

echo "=== 6) Certbot (only after DNS A/AAAA for $DOMAIN points here) ==="
echo "First cert (uses woody-nginx:80 + webroot):"
echo "  docker run --rm \\"
echo "    -v woody-loft-shop_certbot-certs:/etc/letsencrypt \\"
echo "    -v woody-loft-shop_certbot-webroot:/var/www/certbot \\"
echo "    certbot/certbot certonly --webroot -w /var/www/certbot \\"
echo "    -d $DOMAIN -d www.$DOMAIN --email admin@$DOMAIN --agree-tos --no-eff-email"
echo "Then enable SSL: cp nginx/conf.d/ssl.conf.example nginx/conf.d/ssl.conf && reload nginx"

echo "=== Done. Other services on this host were not modified ==="
