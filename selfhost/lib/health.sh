#!/usr/bin/env bash
set -Eeuo pipefail
source "$SELFHOST_DIR/lib/common.sh"
load_env
ensure_dirs

services="$(compose ps --format json 2>/dev/null | jq -Rsc 'split("\n") | map(select(length>0) | try (fromjson | {Service,State,Health}) // empty)')"
frontend_status="offline"
database_status="not-applicable"
storage_status="not-applicable"
if curl -kfsS --max-time 8 "${SITE_URL}/" >/dev/null 2>&1; then frontend_status="online"; fi
if [[ "${DATABASE_MODE:-internal}" == "internal" ]]; then
  database_status="offline"
  storage_status="offline"
  compose exec -T db pg_isready -U postgres -d "${POSTGRES_DB:-postgres}" >/dev/null 2>&1 && database_status="online"
  curl -fsS --max-time 5 http://localhost:"${HTTP_PORT:-80}"/storage/v1/status >/dev/null 2>&1 && storage_status="online"
fi
jq -cn --arg version "$VERSION" --arg checkedAt "$(date -u +%Y-%m-%dT%H:%M:%SZ)" \
  --arg frontend "$frontend_status" --arg database "$database_status" --arg storage "$storage_status" \
  --argjson services "$services" \
  '{version:$version,checkedAt:$checkedAt,frontend:$frontend,database:$database,storage:$storage,services:$services}'
