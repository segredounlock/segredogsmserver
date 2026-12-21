#!/usr/bin/env bash
# Simulação local: não usa credenciais nem acessa o GitHub.
set -Eeuo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
source "$ROOT/selfhost/lib/common.sh"
source "$ROOT/selfhost/lib/github.sh"
fail() { echo "FALHOU: $*"; exit 1; }
curl() {
  local config
  config="$(cat)"
  [[ "$*" != *token_de_teste* ]] || fail "credencial exposta nos argumentos"
  [[ "$*" == *https://api.github.com/repos/segredounlock/segredogsmserver/releases/* ]] || fail "destino incorreto"
  if [[ "${UPDATE_GITHUB_TOKEN:-}" == token_de_teste ]]; then
    [[ "$config" == *'Authorization: Bearer token_de_teste'* ]] || fail "autenticação ausente"
  else
    [[ "$config" != *Authorization* ]] || fail "autenticação indevida"
  fi
  [[ "$config" == *"${EXPECTED_ACCEPT}"* ]] || fail "tipo de conteúdo incorreto"
  printf 'conteudo-simulado'
}
export UPDATE_GITHUB_TOKEN=token_de_teste EXPECTED_ACCEPT=application/vnd.github+json
[[ "$(github_get /repos/segredounlock/segredogsmserver/releases/latest)" == conteudo-simulado ]] || fail "consulta privada"
echo "OK: consulta privada sem expor credencial"
EXPECTED_ACCEPT=application/octet-stream
[[ "$(github_get /repos/segredounlock/segredogsmserver/releases/assets/123 "$EXPECTED_ACCEPT")" == conteudo-simulado ]] || fail "anexo privado"
echo "OK: download autenticado de anexo"
UPDATE_GITHUB_TOKEN=''
github_get /repos/segredounlock/segredogsmserver/releases/latest "$EXPECTED_ACCEPT" >/dev/null
echo "OK: repositório público não envia credencial"
if (github_get /repos/outro/destino/../../secrets) 2>/dev/null; then fail "caminho inválido aceito"; fi
UPDATE_GITHUB_TOKEN=$'token\nheader'
if (github_get /repos/segredounlock/segredogsmserver/releases/latest) 2>/dev/null; then fail "injeção aceita"; fi
echo "OK: caminhos e credenciais inválidos bloqueados"
release='{"assets":[{"name":"segredo-gsm-1.0.0.tar.gz","id":123},{"name":"outro.tar.gz","id":456}]}'
[[ "$(github_asset_id "$release" segredo-gsm-1.0.0.tar.gz)" == 123 ]] || fail "anexo errado"
if (github_asset_id "$release" ausente.tar.gz) 2>/dev/null; then fail "anexo ausente aceito"; fi
echo "OK: seleciona somente o pacote exato da versão"