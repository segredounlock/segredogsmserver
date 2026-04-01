

# Plano: Sparse Checkout — Puxar apenas `php-backend/`

## O que muda

Configurar o Git no servidor para usar **sparse checkout**, baixando apenas a pasta `php-backend/` em vez do repositório inteiro. Isso economiza espaço e tempo de deploy.

## Arquivos alterados

### 1. `php-backend/deploy/webhook.php`
Após o `fetch`, adicionar comandos de sparse checkout antes do `reset --hard`:
- `git sparse-checkout init --cone`
- `git sparse-checkout set php-backend`
- Depois o `reset --hard` normal

### 2. `php-backend/admin/api.php`
Atualizar **3 lugares**:

- **`connect_repo`** (clone inicial): Usar `git clone --filter=blob:none --no-checkout`, depois `sparse-checkout init --cone`, `sparse-checkout set php-backend`, e `checkout branch`
- **`deploy` manual**: Adicionar `sparse-checkout set php-backend` após o fetch (caso não esteja configurado)
- **`deploy` force**: Mesmo ajuste

### 3. `php-backend/deploy/setup.sh`
Atualizar o script de setup inicial para usar sparse checkout no clone.

## Comandos Git usados

```text
git clone --filter=blob:none --no-checkout <url> <dir>
git -C <dir> sparse-checkout init --cone
git -C <dir> sparse-checkout set php-backend
git -C <dir> checkout <branch>
```

No deploy (webhook e manual):
```text
git fetch origin <branch>
git sparse-checkout set php-backend   # garante que está ativo
git reset --hard origin/<branch>
```

## Resultado

- Apenas `php-backend/` existe no disco do servidor
- Deploy mais rápido (baixa menos dados)
- Webhook e deploy manual funcionam igual, só puxam `php-backend/`

