#!/usr/bin/env bash
set -Eeuo pipefail
source "$SELFHOST_DIR/lib/common.sh"
load_env

allowed='^(UPDATE_REPOSITORY|UPDATE_GITHUB_TOKEN|DHRUFUSION_API_URL|DHRUFUSION_USERNAME|DHRUFUSION_API_KEY|ELEVENLABS_API_KEY|ELEVENLABS_AGENT_ID|LOVABLE_API_KEY|AI_GATEWAY_URL|AI_API_KEY|AI_MODEL|PROVIDER_BACKEND_URL|PROVIDER_BACKEND_TOKEN|SMTP_HOST|SMTP_PORT|SMTP_USER|SMTP_PASS|SMTP_FROM)$'

if [[ "${1:-}" == "--set" ]]; then
    [[ "$2" =~ $allowed ]] || die "Configuração não permitida: $2"
  if [[ "$2" == UPDATE_GITHUB_TOKEN ]]; then
    [[ "$3" =~ ^[A-Za-z0-9_]*$ ]] || die "Token GitHub inválido."
  fi
  set_env "$2" "$3"
  log "Configuração $2 atualizada sem exibir seu valor."
  exit 0
fi

cat <<'CONFIG'
Gerenciador de configurações (valores secretos nunca são exibidos):
1. Repositório de atualizações
2. API DhruFusion
3. ElevenLabs
4. Backend de fornecedor
5. SMTP
6. Acesso privado ao GitHub
0. Voltar
CONFIG
read -r -p "Opção: " option
case "$option" in
  1) read -r -p "Repositório dono/repositorio: " value; set_env UPDATE_REPOSITORY "$value" ;;
  2)
    read -r -p "URL da API: " value; set_env DHRUFUSION_API_URL "$value"
    read -r -p "Usuário: " value; set_env DHRUFUSION_USERNAME "$value"
    read -r -s -p "Chave API: " value; printf '\n'; set_env DHRUFUSION_API_KEY "$value" ;;
  3)
    read -r -s -p "Chave ElevenLabs: " value; printf '\n'; set_env ELEVENLABS_API_KEY "$value"
    read -r -p "Agent ID: " value; set_env ELEVENLABS_AGENT_ID "$value" ;;
  4)
    read -r -p "URL do backend: " value; set_env PROVIDER_BACKEND_URL "$value"
    read -r -s -p "Token do backend: " value; printf '\n'; set_env PROVIDER_BACKEND_TOKEN "$value" ;;
  5)
    read -r -p "Servidor SMTP: " value; set_env SMTP_HOST "$value"
    read -r -p "Porta: " value; set_env SMTP_PORT "$value"
    read -r -p "Usuário: " value; set_env SMTP_USER "$value"
    read -r -s -p "Senha: " value; printf '\n'; set_env SMTP_PASS "$value"
    read -r -p "Remetente: " value; set_env SMTP_FROM "$value" ;;
  6)
    read -r -s -p "Token GitHub de leitura (vazio remove): " value; printf '\n'
    [[ "$value" =~ ^[A-Za-z0-9_]*$ ]] || die "Token GitHub inválido."
    set_env UPDATE_GITHUB_TOKEN "$value"
    log "Acesso privado salvo sem exibir a chave."
    exit 0 ;;
  0) exit 0 ;;
  *) die "Opção inválida." ;;
esac
compose up -d --force-recreate edge-ai-assistant edge-cron-jobs edge-dhrufusion-account edge-dhrufusion-orders edge-dhrufusion-services edge-dhrufusion-sync edge-elevenlabs-tts edge-voice-session-token auth >/dev/null
log "Serviços afetados reiniciados."
