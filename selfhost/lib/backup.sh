#!/usr/bin/env bash
set -Eeuo pipefail
source "$SELFHOST_DIR/lib/common.sh"
source "$SELFHOST_DIR/lib/migrations.sh"

export_storage() {
  local destination="$1"
  if [[ "${DATABASE_MODE:-internal}" == "internal" ]]; then
    docker run --rm -v "segredo-gsm_storage-data:/source:ro" alpine:3.21 \
      tar -C /source -czf - . > "$destination"
  else
    compose exec -T management node /app/storage.mjs export > "$destination"
  fi
}

export_database() {
  local destination="$1"
  if [[ "${DATABASE_MODE:-internal}" == "internal" ]]; then
    compose exec -T db pg_dump -U postgres -d "${POSTGRES_DB:-postgres}" \
      --format=custom --no-owner --no-privileges > "$destination"
  else
    [[ -n "${EXTERNAL_DATABASE_URL:-}" ]] || die "Configure EXTERNAL_DATABASE_URL para backup do banco externo."
    pg_dump "$EXTERNAL_DATABASE_URL" --format=custom --no-owner --no-privileges > "$destination"
  fi
}

create_backup() {
  local scope="full" interactive=false automatic=false passphrase=""
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --scope) scope="$2"; shift 2 ;;
      --interactive) interactive=true; shift ;;
      --automatic) automatic=true; shift ;;
      *) die "Opção inválida no backup: $1" ;;
    esac
  done
  [[ "$scope" == "full" || "$scope" == "database" || "$scope" == "files" ]] || die "Tipo de backup inválido."
  load_env
  ensure_dirs
  if [[ "$interactive" == true ]]; then
    read -r -p "Tipo [full/database/files]: " scope
    scope="${scope:-full}"
    read -r -s -p "Senha da criptografia (vazio usa a chave protegida do servidor): " passphrase
    printf '\n'
  fi
  passphrase="${BACKUP_PASSPHRASE:-$passphrase}"
  [[ -n "$passphrase" ]] || passphrase="$(backup_key)"
  [[ "${#passphrase}" -ge 12 ]] || die "A senha do backup precisa ter pelo menos 12 caracteres."

  local id work archive metadata created migrations
  id="$(date -u +%Y%m%dT%H%M%SZ)-$(random_hex 3)"
  work="$(mktemp -d "$BACKUP_DIR/work.XXXXXX")"
  trap 'rm -rf "${work:-}"' EXIT
  created="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
  migrations="$(find "$PROJECT_DIR/supabase/migrations" -type f -name '*.sql' -size +0c -print0 | sort -z | xargs -0 sha256sum | jq -Rsc 'split("\n") | map(select(length>0) | {checksum:(split(" ")[0]),file:(split(" ")[1] | split("/")[-1])})')"
  if [[ "$scope" == "full" || "$scope" == "database" ]]; then
    log "Exportando banco com usuários, IDs, pedidos, saldos e relacionamentos..."
    export_database "$work/database.dump"
  fi
  if [[ "$scope" == "full" || "$scope" == "files" ]]; then
    log "Exportando arquivos do armazenamento..."
    export_storage "$work/storage.tar.gz"
  fi
  jq -cn --arg product "segredo-gsm-server" --arg version "$VERSION" --arg createdAt "$created" \
    --arg id "$id" --arg scope "$scope" --argjson migrations "$migrations" \
    '{product:$product,formatVersion:1,appVersion:$version,id:$id,createdAt:$createdAt,scope:$scope,includesAuth:($scope!="files"),includesPasswordHashes:($scope!="files"),migrations:$migrations,contents:[(if $scope!="files" then "database.dump" else empty end),(if $scope!="database" then "storage.tar.gz" else empty end)]}' \
    > "$work/manifest.json"
  (cd "$work" && sha256sum database.dump storage.tar.gz manifest.json 2>/dev/null > checksums.sha256)
  archive="$BACKUP_DIR/$id.sgb"
  tar -C "$work" -czf - . | openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -salt -pass fd:3 -out "$archive" 3<<< "$passphrase"
  chmod 600 "$archive"
  sha256sum "$archive" > "$archive.sha256"
  jq -cn --arg id "$id" --arg scope "$scope" --arg createdAt "$created" --arg version "$VERSION" \
    --arg file "$(basename "$archive")" --arg sha256 "$(sha256sum "$archive" | awk '{print $1}')" \
    --arg automatic "$automatic" --argjson bytes "$(stat -c %s "$archive")" \
    '{id:$id,scope:$scope,createdAt:$createdAt,appVersion:$version,file:$file,sha256:$sha256,bytes:$bytes,encrypted:true,automatic:($automatic=="true")}' \
    > "$BACKUP_DIR/$id.json"
  chmod 600 "$BACKUP_DIR/$id.json"
  jq -c '.' "$BACKUP_DIR/$id.json"
}

decrypt_backup() {
  local file="$1" passphrase="$2" destination="$3"
    [[ -f "$file" ]] || die "Backup não encontrado: $file"
  if [[ -f "$file.sha256" ]]; then
    (cd "$(dirname "$file")" && sha256sum -c "$(basename "$file").sha256") >/dev/null || die "A integridade SHA-256 do arquivo falhou."
  fi
  openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -pass fd:3 -in "$file" 3<<< "$passphrase" \
    | tar -xzf - -C "$destination" || die "Não foi possível abrir o backup. Confira a senha e a integridade."
  [[ -f "$destination/manifest.json" && -f "$destination/checksums.sha256" ]] || die "Manifesto obrigatório ausente."
  (cd "$destination" && sha256sum -c checksums.sha256) >/dev/null || die "O conteúdo interno não passou na integridade."
  local product format
  product="$(jq -er '.product' "$destination/manifest.json")"
  format="$(jq -er '.formatVersion' "$destination/manifest.json")"
  [[ "$product" == "segredo-gsm-server" && "$format" == "1" ]] || die "Backup incompatível com este sistema."
}

restore_backup() {
  local file="" interactive=false assume_yes=false check_only=false during_install=false passphrase=""
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --file) file="$2"; shift 2 ;;
      --interactive) interactive=true; shift ;;
      --yes) assume_yes=true; shift ;;
      --check) check_only=true; shift ;;
      --during-install) during_install=true; shift ;;
      *) die "Opção inválida na restauração: $1" ;;
    esac
  done
  load_env
  ensure_dirs
  if [[ "$interactive" == true ]]; then
    list_backups
    read -r -p "Arquivo ou ID do backup: " file
    read -r -s -p "Senha do backup (vazio usa a chave do servidor): " passphrase
    printf '\n'
  fi
  [[ -n "$file" ]] || die "Informe o arquivo ou ID do backup."
  [[ -f "$file" ]] || file="$BACKUP_DIR/$file.sgb"
  passphrase="${BACKUP_PASSPHRASE:-$passphrase}"
  [[ -n "$passphrase" ]] || passphrase="$(backup_key)"
  local work pre_backup=""
  work="$(mktemp -d "$BACKUP_DIR/restore.XXXXXX")"
  trap 'rm -rf "$work"' EXIT
  decrypt_backup "$file" "$passphrase" "$work"
  jq '{product,formatVersion,appVersion,createdAt,scope,contents,migrations}' "$work/manifest.json"
  [[ "$check_only" == false ]] || { rm -rf "$work"; return 0; }
  jq -e '.contents | index("database.dump")' "$work/manifest.json" >/dev/null || die "A restauração completa exige um backup do banco."
  if [[ "$assume_yes" == false ]]; then
    read -r -p "Digite RESTAURAR para substituir os dados DESTE servidor: " confirmation
    [[ "$confirmation" == "RESTAURAR" ]] || die "Restauração cancelada."
  fi
  if [[ "$during_install" == false ]]; then
    log "Criando backup de segurança antes da restauração..."
    pre_backup="$(BACKUP_PASSPHRASE="$(backup_key)" create_backup full --automatic | jq -r '.id')"
  fi
  log "Pausando gravações durante a restauração..."
  compose stop frontend storage edge-ai-assistant edge-cron-jobs edge-dhrufusion-account edge-dhrufusion-orders edge-dhrufusion-services edge-dhrufusion-sync edge-elevenlabs-tts edge-voice-session-token >/dev/null 2>&1 || true
  if [[ "${DATABASE_MODE:-internal}" == "internal" ]]; then
    compose start db >/dev/null
    compose exec -T db pg_restore -U postgres -d "${POSTGRES_DB:-postgres}" \
      --clean --if-exists --no-owner --no-privileges < "$work/database.dump"
  else
    [[ -n "${EXTERNAL_DATABASE_URL:-}" ]] || die "Configure EXTERNAL_DATABASE_URL para restaurar o banco externo."
    pg_restore "$EXTERNAL_DATABASE_URL" --clean --if-exists --no-owner --no-privileges < "$work/database.dump"
  fi
  if [[ -f "$work/storage.tar.gz" ]]; then
    if [[ "${DATABASE_MODE:-internal}" == "internal" ]]; then
      docker run --rm -v "segredo-gsm_storage-data:/target" -v "$work:/source:ro" alpine:3.21 \
        sh -c 'find /target -mindepth 1 -maxdepth 1 -exec rm -rf {} + && tar -C /target -xzf /source/storage.tar.gz'
    else
      compose exec -T management node /app/storage.mjs import < "$work/storage.tar.gz"
    fi
  fi
  apply_migrations
  if [[ "$during_install" == true ]]; then
    services="$(compose config --services | grep -v -E '^(management|proxy)$')"
    # O gerenciador Web só é recriado depois que a resposta de instalação for enviada.
    # shellcheck disable=SC2086
    compose --profile internal up -d --build $services
  else
    compose --profile internal up -d --build
  fi
  log "Restauração concluída. Backup anterior: ${pre_backup:-não aplicável}."
  rm -rf "$work"
}

list_backups() {
  ensure_dirs
  find "$BACKUP_DIR" -maxdepth 1 -type f -name '*.json' -print0 | sort -zr | xargs -0 -r jq -sc 'sort_by(.createdAt) | reverse'
}

import_backup() {
  local source="$1"
  [[ -f "$source" ]] || die "Arquivo de importação não encontrado."
  load_env
  ensure_dirs
  local id destination
  id="$(date -u +%Y%m%dT%H%M%SZ)-import-$(random_hex 3)"
  destination="$BACKUP_DIR/$id.sgb"
  cp "$source" "$destination"
  chmod 600 "$destination"
  sha256sum "$destination" > "$destination.sha256"
  jq -cn --arg id "$id" --arg file "$(basename "$destination")" --arg sha256 "$(sha256sum "$destination" | awk '{print $1}')" \
    --arg createdAt "$(date -u +%Y-%m-%dT%H:%M:%SZ)" --argjson bytes "$(stat -c %s "$destination")" \
    '{id:$id,file:$file,sha256:$sha256,bytes:$bytes,createdAt:$createdAt,scope:"unknown",appVersion:"unknown",encrypted:true,imported:true}' > "$BACKUP_DIR/$id.json"
  jq -c '.' "$BACKUP_DIR/$id.json"
}

schedule_backup() {
  local frequency="$1" retention="${2:-7}"
  [[ "$frequency" == "disabled" || "$frequency" == "hourly" || "$frequency" == "daily" || "$frequency" == "weekly" ]] || die "Agendamento inválido."
  [[ "$retention" =~ ^[0-9]+$ && "$retention" -ge 1 && "$retention" -le 365 ]] || die "Retenção deve ficar entre 1 e 365 dias."
  ensure_dirs
  jq -cn --arg frequency "$frequency" --argjson retention "$retention" --arg updatedAt "$(date -u +%Y-%m-%dT%H:%M:%SZ)" \
    '{frequency:$frequency,retention:$retention,updatedAt:$updatedAt}' > "$STATE_DIR/schedule.json"
  chmod 600 "$STATE_DIR/schedule.json"
  set_env BACKUP_SCHEDULE "$frequency"
  set_env BACKUP_RETENTION "$retention"
  jq -c '.' "$STATE_DIR/schedule.json"
}

recover_installation() {
  load_env
  list_backups
  read -r -p "Informe o ID do backup saudável para recuperar: " id
  [[ -n "$id" ]] || die "Recuperação cancelada."
  BACKUP_PASSPHRASE="$(backup_key)" restore_backup --file "$id" --yes
}

[[ "${BASH_SOURCE[0]}" == "$0" ]] || return 0

case "${1:-list}" in
  create) shift; create_backup "$@" ;;
  restore) shift; restore_backup "$@" ;;
  list) list_backups ;;
  import) shift; import_backup "$@" ;;
  schedule) shift; schedule_backup "$@" ;;
  recover) shift; recover_installation "$@" ;;
  *) die "Operação de backup desconhecida." ;;
esac
