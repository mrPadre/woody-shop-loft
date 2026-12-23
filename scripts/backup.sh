#!/bin/sh
# Daily Postgres backup with retention
set -e

RETENTION_DAYS="${BACKUP_RETENTION_DAYS:-7}"
STAMP=$(date +%Y%m%d_%H%M%S)
OUT="/backups/woody_${STAMP}.sql.gz"

echo "[backup] dumping ${POSTGRES_DB} -> ${OUT}"
PGPASSWORD="${POSTGRES_PASSWORD}" pg_dump \
  -h postgres \
  -U "${POSTGRES_USER}" \
  -d "${POSTGRES_DB}" \
  | gzip > "${OUT}"

echo "[backup] pruning older than ${RETENTION_DAYS} days"
find /backups -type f -name 'woody_*.sql.gz' -mtime +"${RETENTION_DAYS}" -delete

echo "[backup] done"
# keep container running for restart policy consistency
while true; do sleep 24h; done
