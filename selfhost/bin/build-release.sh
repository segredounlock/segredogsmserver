#!/usr/bin/env bash
# Gera o pacote versionado de instalação independente (dist-selfhost/segredo-gsm-<versão>.tar.gz + .sha256).
set -Eeuo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
VERSION="$(cat "$ROOT/selfhost/VERSION")"
OUT="$ROOT/dist-selfhost"
mkdir -p "$OUT"
PACKAGE="$OUT/segredo-gsm-$VERSION.tar.gz"
tar -C "$ROOT" \
  --exclude='./.git' --exclude='./node_modules' --exclude='./dist' --exclude='./dist-selfhost' \
  --exclude='./.env' --exclude='./selfhost/.env' --exclude='./selfhost/state' \
  --exclude='./selfhost/backups' --exclude='./selfhost/updates' --exclude='./.lovable' --exclude='./.oj-cache' \
  -czf "$PACKAGE" .
(cd "$OUT" && sha256sum "$(basename "$PACKAGE")" > "$(basename "$PACKAGE").sha256")
echo "Pacote: $PACKAGE"
cat "$PACKAGE.sha256"
