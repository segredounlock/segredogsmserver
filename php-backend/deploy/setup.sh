#!/bin/bash
# ============================================================
# Setup inicial do repositório no servidor
# 
# Execute uma única vez no servidor:
#   bash /var/www/api.segredounlock.com/deploy/setup.sh
# ============================================================

REPO_URL="${1:-}"
DEPLOY_DIR="$(dirname "$(cd "$(dirname "$0")" && pwd)")"

echo "=== Setup Deploy Automático ==="
echo ""

if [ -z "$REPO_URL" ]; then
    echo "Uso: bash setup.sh https://github.com/seu-usuario/seu-repo.git"
    echo ""
    echo "Pegue a URL do repositório no GitHub após conectar o Lovable."
    exit 1
fi

echo "Diretório: $DEPLOY_DIR"
echo "Repositório: $REPO_URL"
echo ""

# Se já tem .git, apenas atualiza remote
if [ -d "$DEPLOY_DIR/.git" ]; then
    echo "→ Repositório git já existe. Atualizando remote..."
    cd "$DEPLOY_DIR"
    git remote set-url origin "$REPO_URL"
    git fetch origin main
    git sparse-checkout init --cone
    git sparse-checkout set php-backend
    git reset --hard origin/main
else
    echo "→ Clonando repositório (sparse checkout — apenas php-backend/)..."
    cd /tmp
    git clone --filter=blob:none --no-checkout "$REPO_URL" repo-temp
    cd repo-temp
    git sparse-checkout init --cone
    git sparse-checkout set php-backend
    git checkout main
    cp -r /tmp/repo-temp/.git "$DEPLOY_DIR/.git"
    rm -rf /tmp/repo-temp
    cd "$DEPLOY_DIR"
    git reset --hard origin/main
fi

# Permissões
echo "→ Configurando permissões..."
touch "$DEPLOY_DIR/deploy/deploy.log"
chmod 664 "$DEPLOY_DIR/deploy/deploy.log"
chmod 755 "$DEPLOY_DIR/deploy"

echo ""
echo "=== Setup concluído! ==="
echo ""
echo "Próximos passos:"
echo "1. No GitHub: Settings → Webhooks → Add webhook"
echo "   - URL: https://api.segredounlock.com/deploy/webhook.php"
echo "   - Content type: application/json"  
echo "   - Secret: (crie um secret seguro)"
echo "2. Edite webhook.php e coloque o mesmo secret em WEBHOOK_SECRET"
echo "3. Teste fazendo um push no Lovable!"
