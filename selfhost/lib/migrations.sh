#!/usr/bin/env bash
set -Eeuo pipefail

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
