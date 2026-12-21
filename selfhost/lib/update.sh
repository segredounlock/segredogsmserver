#!/usr/bin/env bash
set -Eeuo pipefail
source "$SELFHOST_DIR/lib/common.sh"
load_env
ensure_dirs

repository="${UPDATE_REPOSITORY:-}"
[[ "$repository" =~ ^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$ ]] || die "Configure UPDATE_REPOSITORY como dono/repositorio no menu de configurações."
require curl
require jq
require rsync
source "$SELFHOST_DIR/lib/github.sh"

release="$(github_get "/repos/$repository/releases/latest")"
tag="$(jq -er '.tag_name' "$release")"
[[ "$tag" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || die "Versão GitHub inválida."
asset_id="$(github_asset_id "$release" "segredo-gsm-$tag.tar.gz")"
checksum_id="$(github_asset_id "$release" "segredo-gsm-$tag.tar.gz.sha256")"

if [[ "${1:-}" == "--check" ]]; then
  jq -cn --arg current "$VERSION" --arg latest "$tag" --arg repository "$repository" \
    '{current:$current,latest:$latest,repository:$repository,updateAvailable:($current!=$latest)}'
  exit 0
fi

if [[ "${1:-}" != "--yes" ]]; then
  read -r -p "Atualizar da versão $VERSION para $tag com backup prévio? Digite ATUALIZAR: " confirmation
  [[ "$confirmation" == "ATUALIZAR" ]] || die "Atualização cancelada."
fi

work="$(mktemp -d "$UPDATE_DIR/work.XXXXXX")"
trap 'rm -rf "$work"' EXIT
package="$work/update.tar.gz"
github_get "/repos/$repository/releases/assets/$asset_id" application/octet-stream > "$package"
github_get "/repos/$repository/releases/assets/$checksum_id" application/octet-stream > "$package.sha256"
expected="$(awk '{print $1}' "$package.sha256")"
actual="$(sha256sum "$package" | awk '{print $1}')"
[[ "$expected" == "$actual" ]] || die "A assinatura SHA-256 do pacote de atualização falhou."
mkdir "$work/source" "$work/previous"
tar -xzf "$package" -C "$work/source"
[[ -f "$work/source/selfhost/VERSION" ]] || die "Pacote sem estrutura válida."

log "Criando backup completo anterior à atualização..."
pre_id="$(BACKUP_PASSPHRASE="$(backup_key)" bash "$SELFHOST_DIR/lib/backup.sh" create --scope full --automatic | jq -r '.id')"
tar -C "$PROJECT_DIR" \
  --exclude='./.git' --exclude='./node_modules' --exclude='./selfhost/.env' \
  --exclude='./selfhost/state' --exclude='./selfhost/backups' --exclude='./selfhost/updates' \
  -czf "$BACKUP_DIR/source-before-$tag.tar.gz" .

rollback() {
  log "Falha detectada. Restaurando arquivos e banco da versão anterior..."
  tar -xzf "$BACKUP_DIR/source-before-$tag.tar.gz" -C "$PROJECT_DIR"
  BACKUP_PASSPHRASE="$(backup_key)" bash "$SELFHOST_DIR/lib/backup.sh" restore --file "$pre_id" --yes || true
  compose --profile internal up -d --build || true
}

trap rollback ERR
log "Aplicando arquivos da versão $tag..."
rsync -a --delete \
  --exclude='.git/' --exclude='node_modules/' --exclude='selfhost/.env' \
  --exclude='selfhost/state/' --exclude='selfhost/backups/' --exclude='selfhost/updates/' \
  "$work/source/" "$PROJECT_DIR/"
bash "$SELFHOST_DIR/lib/install.sh" --migrate
compose --profile internal up -d --build
bash "$SELFHOST_DIR/lib/health.sh" | jq -e '.frontend=="online" and (.database!="offline") and (.storage!="offline")' >/dev/null
set_env APP_VERSION "$(cat "$SELFHOST_DIR/VERSION")"
trap - ERR
log "Atualização $tag concluída e verificada. Backup anterior: $pre_id."
