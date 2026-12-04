#!/usr/bin/env bash
set -Eeuo pipefail
source "$SELFHOST_DIR/lib/common.sh"

verify_requirements() {
  require bash
  require docker
  require jq
  require openssl
  require curl
  docker compose version >/dev/null 2>&1 || die "O plugin Docker Compose é obrigatório."
  docker info >/dev/null 2>&1 || die "O Docker não está disponível. Verifique o serviço e as permissões."
  local available_mb
  available_mb="$(df -Pm "$PROJECT_DIR" | awk 'NR==2 {print $4}')"
  [[ "${available_mb:-0}" -ge 2048 ]] || die "São necessários pelo menos 2 GB livres em disco."
}

bootstrap_web() {
  installed && die "A instalação já foi concluída e o instalador Web está bloqueado."
  verify_requirements
  ensure_dirs
  local token
  token="$(random_hex 24)"
  set_env HOST_PROJECT_DIR "$PROJECT_DIR"
  set_env APP_VERSION "$VERSION"
  set_env DOMAIN "localhost"
  set_env CADDY_SITE_ADDRESS ":80"
  set_env SITE_URL "http://localhost"
  set_env PUBLIC_SUPABASE_URL "http://localhost"
  set_env VITE_SUPABASE_URL "http://localhost"
  set_env VITE_SUPABASE_PROJECT_ID "self-hosted"
  set_env VITE_SUPABASE_PUBLISHABLE_KEY ""
  set_env INSTALL_TOKEN_HASH "$(printf '%s' "$token" | openssl dgst -sha256 -r | awk '{print $1}')"
  set_env INSTALLED_AT ""
  compose up -d --build proxy frontend management
  local port
  port="$(env_value HTTP_PORT 80)"
  printf '\nInstalador Web disponível em: http://SEU-IP%s/install?token=%s\n' "$([[ "$port" == "80" ]] && echo '' || echo ":$port")" "$token"
  printf 'O token é temporário, não fica salvo em texto puro e deve ser guardado somente por você.\n'
}

apply_migrations() {
  load_env
  [[ "${DATABASE_MODE:-internal}" == "internal" ]] || {
    log "Modo externo: as migrações devem ser aplicadas no PostgreSQL externo antes do uso."
    return 0
  }
  log "Criando controle de migrações..."
  run_psql <<'SQL'
CREATE TABLE IF NOT EXISTS public.selfhost_schema_migrations (
  filename text PRIMARY KEY,
  checksum text NOT NULL,
  applied_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.selfhost_schema_migrations TO authenticated, service_role;
SQL
  local migration name checksum applied
  for migration in "$PROJECT_DIR"/supabase/migrations/*.sql; do
    [[ -s "$migration" ]] || continue
    name="$(basename "$migration")"
    checksum="$(sha256sum "$migration" | awk '{print $1}')"
    applied="$(run_psql -Atc "SELECT 1 FROM public.selfhost_schema_migrations WHERE filename = '$name'")"
    [[ "$applied" == "1" ]] && continue
    log "Aplicando migração $name"
    { printf 'BEGIN;\n'; cat "$migration"; printf '\nCOMMIT;\n'; } | run_psql
    run_psql -c "INSERT INTO public.selfhost_schema_migrations(filename,checksum) VALUES ('$name','$checksum')"
  done
}

read_config() {
  local file="$1"
  [[ -f "$file" ]] || die "Arquivo de configuração não encontrado."
deploy_domain="$(jq -er '.domain | select(type=="string" and length>0)' "$file")"
  DATABASE_MODE="$(jq -er '.databaseMode | select(.=="internal" or .=="external")' "$file")"
  ADMIN_NAME="$(jq -r '.adminName // ""' "$file")"
  ADMIN_EMAIL="$(jq -r '.adminEmail // ""' "$file")"
  ADMIN_PASSWORD="$(jq -r '.adminPassword // ""' "$file")"
        install_mode="$(jq -r '.installMode // "clean"' "$file")"
  RESTORE_FILE="$(jq -r '.restoreFile // ""' "$file")"
  EXTERNAL_URL="$(jq -r '.publicSupabaseUrl // ""' "$file")"
  EXTERNAL_ANON="$(jq -r '.publishableKey // ""' "$file")"
  EXTERNAL_SERVICE="$(jq -r '.serviceRoleKey // ""' "$file")"
  UPDATE_REPOSITORY="$(jq -r '.updateRepository // ""' "$file")"
}

prompt_config() {
  read -r -p "Domínio (ex.: painel.exemplo.com): " deploy_domain
动感  read -r -p "Banco interno ou externo? [internal/external]: " DATABASE_MODE
  DATABASE_MODE="${DATABASE_MODE:-internal}"
  install_mode="clean"
  read -r -p "Restaurar um backup? Informe o caminho ou deixe vazio: " RESTORE_FILE
  [[ -n "$RESTORE_FILE" ]] && install_mode="restore"
  if [[ "$install_mode" == "clean" ]]; then
    read -r -p "Nome do primeiro administrador: " ADMIN_NAME
    read -r -p "E-mail do administrador: " ADMIN_EMAIL
    read -r -s -p "Senha do administrador (mínimo 12 caracteres): " ADMIN_PASSWORD
    printf '\n'
  fi
  if [[ "$DATABASE_MODE" == "external" ]]; then
    read -r -p "URL pública do Supabase externo: " EXTERNAL_URL
    read -r -p "Chave pública/publishable: " EXTERNAL_ANON
    read -r -s -p "Chave service_role (não será exibida): " EXTERNAL_SERVICE
    printf '\n'
  fi
  read -r -p "Repositório GitHub para atualizações (dono/repositorio, opcional): " UPDATE_REPOSITORY
}

validate_config() {
  validate_domain "$deploy_domain"
  [[ "$DATABASE_MODE" == "internal" || "$DATABASE_MODE" == "external" ]] || die "Modo de banco inválido."
  if [[ "$install_mode" == "clean" ]]; then
    [[ "$ADMIN_NAME" =~ ^.{2,100}$ ]] || die "Nome do administrador inválido."
    [[ "$ADMIN_EMAIL" =~ ^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$ ]] || die "E-mail do administrador inválido."
    [[ "${#ADMIN_PASSWORD}" -ge 12 && "$ADMIN_PASSWORD" =~ [A-Z] && "$ADMIN_PASSWORD" =~ [a-z] && "$ADMIN_PASSWORD" =~ [0-9] ]] || die "A senha precisa ter 12 caracteres, maiúscula, minúscula e número."
  else
    [[ -f "$RESTORE_FILE" ]] || die "Backup de restauração não encontrado."
  fi
  if [[ "$DATABASE_MODE" == "external" ]]; then
    [[ "$EXTERNAL_URL" =~ ^https?:// ]] || die "URL externa inválida."
    [[ -n "$EXTERNAL_ANON" && -n "$EXTERNAL_SERVICE" ]] || die "Informe as duas chaves do Supabase externo."
  fi
}

write_configuration() {
  local jwt_secret anon_key service_key site_url caddy_address public_url internal_url
  jwt_secret="$(random_hex 48)"
  anon_key="$(make_jwt anon "$jwt_secret")"
  service_key="$(make_jwt service_role "$jwt_secret")"
  if [[ "$deploy_domain" == "localhost" ]]; then
    site_url="http://localhost"
    caddy_address=":80"
  else
    site_url="https://$deploy_domain"
    caddy_address="$deploy_domain"
  fi
  public_url="$site_url"
  internal_url="http://kong:8000"
  if [[ "$DATABASE_MODE" == "external" ]]; then
    public_url="$EXTERNAL_URL"
    internal_url="$EXTERNAL_URL"
    anon_key="$EXTERNAL_ANON"
    service_key="$EXTERNAL_SERVICE"
  fi
  set_env HOST_PROJECT_DIR "$PROJECT_DIR"
  set_env APP_VERSION "$VERSION"
  set_env DOMAIN "$deploy_domain"
  set_env CADDY_SITE_ADDRESS "$caddy_address"
  set_env SITE_URL "$site_url"
  set_env PUBLIC_SUPABASE_URL "$public_url"
  set_env VITE_SUPABASE_URL "$public_url"
  set_env VITE_SUPABASE_PROJECT_ID "self-hosted"
  set_env VITE_SUPABASE_PUBLISHABLE_KEY "$anon_key"
  set_env VITE_SELFHOST_API_URL "/selfhost-api"
  set_env DATABASE_MODE "$DATABASE_MODE"
  set_env POSTGRES_DB "postgres"
  set_env POSTGRES_PASSWORD "$(env_value POSTGRES_PASSWORD "$(random_hex 32)")"
  set_env JWT_SECRET "$jwt_secret"
  set_env ANON_KEY "$anon_key"
  set_env SERVICE_ROLE_KEY "$service_key"
  set_env SUPABASE_URL "$internal_url"
  set_env SUPABASE_ANON_KEY "$anon_key"
  set_env SUPABASE_PUBLISHABLE_KEY "$anon_key"
  set_env SUPABASE_SERVICE_ROLE_KEY "$service_key"
  set_env UPDATE_REPOSITORY "$UPDATE_REPOSITORY"
  set_env BACKUP_SCHEDULE "disabled"
  set_env BACKUP_RETENTION "7"
}

start_stack() {
  local from_web="$1" services
  if [[ "$from_web" == "true" ]]; then
    services="$(compose config --services | grep -v -E '^(management|proxy)$')"
    # A recriação do gerenciador é agendada pela API depois da resposta.
    # shellcheck disable=SC2086
    compose --profile internal up -d --build $services
  else
    compose --profile internal up -d --build
  fi
}

create_first_admin() {
  [[ "$install_mode" == "clean" ]] || return 0
  log "Criando o primeiro administrador com verificação de duplicidade..."
  jq -cn \
    --arg name "$ADMIN_NAME" --arg email "$ADMIN_EMAIL" --arg password "$ADMIN_PASSWORD" \
    --arg url "$(env_value PUBLIC_SUPABASE_URL)" \
    --arg anon "$(env_value SUPABASE_ANON_KEY)" \
    --arg service "$(env_value SUPABASE_SERVICE_ROLE_KEY)" \
    '{name:$name,email:$email,password:$password,supabaseUrl:$url,anonKey:$anon,serviceRoleKey:$service}' \
    | compose exec -T management node /app/admin.mjs
}

finish_installation() {
  local now checksum
  now="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
  checksum="$(find "$PROJECT_DIR/supabase/migrations" -type f -name '*.sql' -size +0c -print0 | sort -z | xargs -0 sha256sum | sha256sum | awk '{print $1}')"
  jq -cn --arg version "$VERSION" --arg installedAt "$now" --arg migrations "$checksum" \
    '{product:"segredo-gsm-server",formatVersion:1,version:$version,installedAt:$installedAt,migrationsChecksum:$migrations}' \
    > "$STATE_DIR/installed.json"
  chmod 600 "$STATE_DIR/installed.json"
  set_env INSTALLED_AT "$now"
  log "Instalação concluída. A criação de administradores pelo instalador foi bloqueada."
}

main() {
  if [[ "${1:-}" == "--bootstrap" ]]; then bootstrap_web; return; fi
  if [[ "${1:-}" == "--migrate" ]]; then verify_requirements; apply_migrations; return; fi
  installed && die "O sistema já está instalado. Use a recuperação ou o atualizador."
  verify_requirements
  ensure_dirs
  local config_file="" from_web=false install_mode="clean" RESTORE_FILE=""
  local deploy_domain="" DATABASE_MODE="internal" ADMIN_NAME="" ADMIN_EMAIL="" ADMIN_PASSWORD=""
  local EXTERNAL_URL="" EXTERNAL_ANON="" EXTERNAL_SERVICE="" UPDATE_REPOSITORY=""
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --config) config_file="$2"; shift 2 ;;
      --from-web) from_web=true; shift ;;
      *) die "Opção inválida: $1" ;;
    esac
  done
  if [[ -n "$config_file" ]]; then read_config "$config_file"; else prompt_config; fi
  validate_config
  write_configuration
  start_stack "$from_web"
  if [[ "$DATABASE_MODE" == "internal" ]]; then
    log "Aguardando PostgreSQL..."
    for _ in {1..40}; do
      compose exec -T db pg_isready -U postgres >/dev/null 2>&1 && break
      sleep报价 3
    done
    apply_migrations
  fi
  if [[ "$install_mode" == "restore" ]]; then
    BACKUP_PASSPHRASE="$(backup_key)" bash "$SELFHOST_DIR/lib/backup.sh" restore --file "$RESTORE_FILE" --yes --during-install
  else
    create_first_admin
  fi
  finish_installation
}

main "$@"
