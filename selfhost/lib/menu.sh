#!/usr/bin/env bash
set -Eeuo pipefail
source "$SELFHOST_DIR/lib/common.sh"

while true; do
  clear
  cat <<'MENU'
SEGREDO GSM SERVER — INSTALAÇÃO INDEPENDENTE

1. Instalar sistema
2. Restaurar backup
3. Atualizar sistema
4. Gerenciar configurações
5. Criar backup
6. Verificar saúde dos serviços
7. Consultar logs
8. Reiniciar serviços
9. Recuperar instalação
0. Sair
MENU
  read -r -p "Escolha uma opção: " option
  case "$option" in
    1)
      printf '\n1. Instalação pelo terminal\n2. Abrir instalador Web\n'
      read -r -p "Como deseja instalar? " method
      if [[ "$method" == "2" ]]; then bash "$SELFHOST_DIR/lib/install.sh" --bootstrap; else bash "$SELFHOST_DIR/lib/install.sh"; fi
      ;;
    2) bash "$SELFHOST_DIR/lib/backup.sh" restore --interactive ;;
    3) bash "$SELFHOST_DIR/lib/update.sh" --interactive ;;
    4) bash "$SELFHOST_DIR/lib/config.sh" --interactive ;;
    5) bash "$SELFHOST_DIR/lib/backup.sh" create --interactive ;;
    6) bash "$SELFHOST_DIR/lib/health.sh" ;;
    7) load_env; compose logs --tail=100 ;;
    8) load_env; compose restart ;;
    9) bash "$SELFHOST_DIR/lib/backup.sh" recover ;;
    0) exit 0 ;;
    *) printf 'Opção inválida.\n' ;;
  esac
  printf '\n'
  read -r -p "Pressione Enter para voltar ao menu..." _ || true
done
