#!/usr/bin/env bash
set -Eeuo pipefail

SELFHOST_DIR="${SELFHOST_DIR:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"
PROJECT_DIR="${PROJECT_DIR:-$(cd "$SELFHOST_DIR/.." && pwd)}"
ENV_FILE="$SELFHOST_DIR/.env"
STATE_DIR="$SELFHOST_DIR/state"
BACKUP_DIR="$SELFHOST_DIR/backups"
UPDATE_DIR="$SELFHOST_DIR/updates"
COMPOSE_FILE="$SELFHOST_DIR/docker-compose.yml"
VERSION="$(cat "$SELFHOST_DIR/VERSION" 2>/dev/null || echo '1.0.0')"
export COMPOSE_PROJECT_NAME=segredo-gsm

log() { printf '[%s] %s\n' "$(date -u +%H:%M:%S)" "$*" >&2; }
die() { printf 'ERRO: %s\n' "$*" >&2; exit 1; }
require() { command -v "$1" >/dev/null 2>&1 || die "Dependência ausente: $1"; }

compose() {
  docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" "$@"
}

load_env() {
  [[ -f "$ENV_FILE" ]] || die "Configuração não encontrada. Execute o instalador primeiro."
  set -a
  # shellcheck disable=SC1090
  source "$ENV_FILE"
  set +a
}

env_value() {
  local key="$1" default="${2:-}"
  if [[ -f "$ENV_FILE" ]]; then
    local value
    value="$(sed -n "s/^${key}=//p" "$ENV_FILE" | tail -n 1)"
    printf '%s' "${value:-$default}"
  else
    printf '%s' "$default"
  fi
}

set_env() {
  local key="$1" value="$2" tmp
  [[ "$value" != *$'\n'* && "$value" != *$'\r'* ]] || die "Valor inválido para $key"
  touch "$ENV_FILE"
  chmod 600 "$ENV_FILE"
  tmp="$(mktemp)"
  awk -v key="$key" '$0 !~ "^"key"=" {print}' "$ENV_FILE" > "$tmp"
  printf '%s=%s\n' "$key" "$value" >> "$tmp"
  cat "$tmp" > "$ENV_FILE"
  rm -f "$tmp"
}

random_hex() { openssl rand -hex "${1:-32}"; }

b64url() {
  openssl base64 -A | tr '+/' '-_' | tr -d '='
}

make_jwt() {
  local role="$1" secret="$2" header payload signature exp
  exp=$(( $(date +%s) + 315360000 ))
  header='{"alg":"HS256","typ":"JWT"}'
  payload="$(jq -cn --arg role "$role" --argjson exp "$exp" '{iss:"supabase",ref:"self-hosted",role:$role,iat:(now|floor),exp:$exp}')"
  signature="$(printf '%s.%s' "$(printf '%s' "$header" | b64url)" "$(printf '%s' "$payload" | b64url)" | openssl dgst -sha256 -hmac "$secret" -binary | b64url)"
  printf '%s.%s.%s' "$(printf '%s' "$header" | b64url)" "$(printf '%s' "$payload" | b64url)" "$signature"
}

installed() { [[ -f "$STATE_DIR/installed.json" ]]; }

validate_domain() {
  local domain="$1"
  [[ "$domain" =~ ^([A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)*[A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?$ ]] || die "Domínio inválido: $domain"
}

backup_key() {
  mkdir -p "$STATE_DIR"
  chmod 700 "$STATE_DIR"
  if [[ ! -f "$STATE_DIR/backup-key" ]]; then
    random_hex 48 > "$STATE_DIR/backup-key"
    chmod 600 "$STATE_DIR/backup-key"
  fi
  cat "$STATE_DIR/backup-key"
}

ensure_dirs() {
  mkdir -p "$STATE_DIR" "$BACKUP_DIR" "$UPDATE_DIR"
  chmod 700 "$STATE_DIR" "$BACKUP_DIR" "$UPDATE_DIR"
}

wait_http() {
  local url="$1" attempts="${2:-40}" i
  for ((i=1; i<=attempts; i++)); do
    if curl -kfsS --max-time 5 "$url" >/dev/null 2>&1; then return 0; fi
    sleep 3
  done
  return 1
}

run_psql() {
  compose exec -T db psql -v ON_ERROR_STOP=1 -U postgres -d "${POSTGRES_DB:-postgres}" "$@"
}
