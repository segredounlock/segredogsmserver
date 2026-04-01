#!/bin/bash
# ============================================================
# Setup inicial do repositório no servidor
# 
# Execute uma única vez no servidor:
#   bash /var/www/api.segredounlock.com/php-backend/deploy/setup.sh https://github.com/user/repo.git
# ============================================================

REPO_URL="${1:-}"
DEPLOY_DIR="$(cd "$(dirname "$0")/../.." && pwd)"

echo "=== Setup Deploy Automático ==="
echo ""

if [ -z "$REPO_URL" ]; then
    echo "Uso: bash setup.sh https://github.com/seu-usuario/seu-repo.git"
    echo ""
    echo "Pegue a URL do repositório no GitHub após conectar o Lovable."
    exit 1
fi

echo "Diretório raiz: $DEPLOY_DIR"
echo "Repositório: $REPO_URL"
echo ""

# Verificar se é um repo git funcional (via rev-parse)
if git -C "$DEPLOY_DIR" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    echo "→ Repositório git já existe. Atualizando remote..."
    cd "$DEPLOY_DIR"
    git remote set-url origin "$REPO_URL"
    git fetch origin main
    git sparse-checkout init --cone
    git sparse-checkout set php-backend
    git reset --hard origin/main
else
    echo "→ Inicializando repositório (sparse checkout — apenas php-backend/)..."
    cd "$DEPLOY_DIR"
    git init
    git remote add origin "$REPO_URL"
    git fetch --filter=blob:none origin main
    git sparse-checkout init --cone
    git sparse-checkout set php-backend
    git checkout -B main origin/main
fi

# Permissões
echo "→ Configurando permissões..."
touch "$DEPLOY_DIR/php-backend/deploy/deploy.log"
chmod 664 "$DEPLOY_DIR/php-backend/deploy/deploy.log"
chmod 755 "$DEPLOY_DIR/php-backend/deploy"

echo ""
echo "=== Setup concluído! ==="
echo ""
echo "Próximos passos:"
echo "1. No GitHub: Settings → Webhooks → Add webhook"
echo "   - URL: https://api.segredounlock.com/php-backend/deploy/webhook.php"
echo "   - Content type: application/json"  
echo "   - Secret: (crie um secret seguro)"
echo "2. Configure o secret no painel admin → GitHub → Webhook Secret"
echo "3. Teste fazendo um push no GitHub!"
