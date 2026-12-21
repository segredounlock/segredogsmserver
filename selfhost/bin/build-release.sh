#!/usr/bin/env bash
# Gera o pacote versionado de instalação independente (dist-selfhost/segredo-gsm-<versão>.tar.gz + .sha256).
set -Eeuo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
VERSION="$(cat "$ROOT/selfhost/VERSION")"
[[ "$VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "Versão inválida" >&2; exit 1; }
OUT="${RELEASE_OUTPUT_DIR:-$ROOT/dist-selfhost}"
mkdir -p "$OUT"
PACKAGE="$OUT/segredo-gsm-$VERSION.tar.gz"
tar -C "$ROOT" \
  --exclude='.git' --exclude='node_modules' --exclude='./dist' --exclude='./dist-selfhost' \
  --exclude='.env' --exclude='.env.local' --exclude='.env.*.local' \
  --exclude='.env.production' --exclude='.env.development' --exclude='.env.test' --exclude='.env.staging' \
  --exclude='*.pem' --exclude='*.key' \
  --exclude='./.env' --exclude='./selfhost/.env' --exclude='./selfhost/state' \
  --exclude='./selfhost/backups' --exclude='./selfhost/updates' --exclude='./.lovable' --exclude='./.oj-cache' \
  --exclude='./.github' --exclude='./roadmap.md' \
  -czf "$PACKAGE" .
(cd "$OUT" && sha256sum "$(basename "$PACKAGE")" > "$(basename "$PACKAGE").sha256")
echo "Pacote: $PACKAGE"
cat "$PACKAGE.sha256"
