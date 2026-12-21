#!/usr/bin/env bash
# Confere o pacote usando uma árvore pequena com arquivos proibidos simulados.
set -Eeuo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$TMP/source/selfhost/bin" "$TMP/source/selfhost/state" "$TMP/source/nested/.git"
cp "$ROOT/selfhost/bin/build-release.sh" "$TMP/source/selfhost/bin/"
printf '1.0.0\n' > "$TMP/source/selfhost/VERSION"
printf 'documentacao\n' > "$TMP/source/README.md"
for file in .env .env.production selfhost/.env selfhost/state/segredo nested/.git/config; do
  printf 'nao-publicar\n' > "$TMP/source/$file"
done
RELEASE_OUTPUT_DIR="$TMP/out" bash "$TMP/source/selfhost/bin/build-release.sh" >/dev/null
(cd "$TMP/out" && sha256sum -c segredo-gsm-1.0.0.tar.gz.sha256)
tar -tzf "$TMP/out/segredo-gsm-1.0.0.tar.gz" > "$TMP/list"
grep -qx './README.md' "$TMP/list"
if grep -Eq '(^|/)(\.env($|\.)|\.git(/|$)|state/)' "$TMP/list"; then
  echo 'FALHOU: o pacote contém arquivo proibido'; exit 1
fi
echo 'OK: pacote preserva o código e exclui credenciais e estado privado'