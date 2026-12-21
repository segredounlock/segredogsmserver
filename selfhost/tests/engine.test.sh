#!/usr/bin/env bash
# Testes do motor de instalação que não dependem de Docker.
set -Eeuo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$TMP/selfhost/lib"
cp "$ROOT"/selfhost/lib/*.sh "$TMP/selfhost/lib/"
echo "1.0.0" > "$TMP/selfhost/VERSION"
export SELFHOST_DIR="$TMP/selfhost" PROJECT_DIR="$TMP"
source "$SELFHOST_DIR/lib/backup.sh"

fail() { echo "FALHOU: $*"; exit 1; }
pass() { echo "OK: $*"; }

# 1. set_env substitui sem duplicar e protege o arquivo
set_env CHAVE um; set_env CHAVE dois
[[ "$(grep -c '^CHAVE=' "$ENV_FILE")" == 1 && "$(env_value CHAVE)" == dois ]] || fail "set_env duplicou valor"
[[ "$(stat -c %a "$ENV_FILE")" == 600 ]] || fail "permissão do .env"
pass "configuração idempotente e protegida"

# 2. set_env rejeita quebra de linha (injeção de variáveis)
if (set_env MAL $'a\nINJETADO=1') 2>/dev/null; then fail "aceitou quebra de linha"; fi
pass "rejeita injeção por quebra de linha"

# 3. JWT gerado tem assinatura HS256 válida e papel correto
secret="segredo-de-teste-1234567890"
jwt="$(make_jwt service_role "$secret")"
IFS=. read -r h p s <<< "$jwt"
expected="$(printf '%s.%s' "$h" "$p" | openssl dgst -sha256 -hmac "$secret" -binary | b64url)"
[[ "$s" == "$expected" ]] || fail "assinatura JWT"
role="$(printf '%s' "$p" | tr '_-' '/+' | base64 -d 2>/dev/null | jq -r .role || true)"
[[ "$role" == service_role ]] || fail "papel do JWT: $role"
pass "chaves de acesso assinadas corretamente"

# 4. Backup criptografado: abre com a senha certa, recusa senha errada e adulteração
make_archive() {
  local work="$TMP/work" out="$1" pass="$2"
  rm -rf "$work"; mkdir -p "$work"
  echo "dados" > "$work/database.dump"
  jq -cn '{product:"segredo-gsm-server",formatVersion:1,contents:["database.dump"]}' > "$work/manifest.json"
  (cd "$work" && sha256sum database.dump manifest.json > checksums.sha256)
  tar -C "$work" -czf - . | openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -salt -pass fd:3 -out "$out" 3<<< "$pass"
  (cd "$(dirname "$out")" && sha256sum "$(basename "$out")" > "$(basename "$out").sha256")
}
make_archive "$TMP/b.sgb" "senha-correta-123"
mkdir "$TMP/ok"; decrypt_backup "$TMP/b.sgb" "senha-correta-123" "$TMP/ok"
[[ "$(cat "$TMP/ok/database.dump")" == dados ]] || fail "conteúdo restaurado"
pass "backup abre com a senha correta"

mkdir "$TMP/bad"
if (decrypt_backup "$TMP/b.sgb" "senha-errada-9999" "$TMP/bad") 2>/dev/null; then fail "abriu com senha errada"; fi
pass "senha errada é recusada"

printf 'X' >> "$TMP/b.sgb"; mkdir "$TMP/tamper"
if (decrypt_backup "$TMP/b.sgb" "senha-correta-123" "$TMP/tamper") 2>/dev/null; then fail "aceitou arquivo adulterado"; fi
pass "arquivo adulterado falha no SHA-256"

# 5. Backup de outro produto é incompatível
work="$TMP/w2"; mkdir -p "$work"; echo x > "$work/database.dump"
jq -cn '{product:"outro",formatVersion:1}' > "$work/manifest.json"
(cd "$work" && sha256sum database.dump manifest.json > checksums.sha256)
tar -C "$work" -czf - . | openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -salt -pass pass:senha-correta-123 -out "$TMP/o.sgb"
mkdir "$TMP/other"
if (decrypt_backup "$TMP/o.sgb" "senha-correta-123" "$TMP/other") 2>/dev/null; then fail "aceitou produto incompatível"; fi
pass "backup incompatível é bloqueado"

# 6. Domínio inválido é rejeitado
if (validate_domain 'x;rm -rf /') 2>/dev/null; then fail "domínio inválido aceito"; fi
validate_domain painel.exemplo.com
pass "validação de domínio"

# 7. Configuração de instalação usa o repositório escolhido, respeitando alteração e desativação.
source <(sed '$d' "$SELFHOST_DIR/lib/install.sh")
config="$TMP/install.json"
jq -n '{domain:"localhost",databaseMode:"internal"}' > "$config"
read_config "$config"
[[ "$UPDATE_REPOSITORY" == 'segredounlock/segredogsmserver' ]] || fail "repositório padrão incorreto"
pass "instalação usa o repositório escolhido"
jq -n '{domain:"localhost",databaseMode:"internal",updateRepository:"outro/projeto"}' > "$config"
read_config "$config"
[[ "$UPDATE_REPOSITORY" == 'outro/projeto' ]] || fail "sobrescreveu repositório personalizado"
pass "repositório personalizado é preservado"
jq -n '{domain:"localhost",databaseMode:"internal",updateRepository:""}' > "$config"
read_config "$config"
[[ -z "$UPDATE_REPOSITORY" ]] || fail "não permite desativar atualizações"
pass "campo vazio desativa atualizações"

echo "Todos os testes do motor passaram."
