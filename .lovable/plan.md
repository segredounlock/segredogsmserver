

# Plano: Corrigir REPO_PATH — "Repositório git não encontrado"

## Problema

O erro acontece porque `REPO_PATH` aponta para `php-backend/`, mas o `.git` fica **um nível acima** (na raiz do clone). A estrutura no servidor é:

```text
/var/www/api.segredounlock.com/   ← .git está aqui
  .git/
  php-backend/
    admin/
    deploy/
    api/
```

`dirname(__DIR__)` em `deploy/webhook.php` e `admin/config.php` retorna `php-backend/`, não a raiz do repo.

## Correção

Alterar `REPO_PATH` em **2 arquivos** para subir 2 níveis:

### 1. `php-backend/deploy/webhook.php` (linha 21)
```php
// De:
define('REPO_PATH', getenv('REPO_PATH') ?: dirname(__DIR__));
// Para:
define('REPO_PATH', getenv('REPO_PATH') ?: dirname(__DIR__, 2));
```

### 2. `php-backend/admin/config.php` (linha 21)
```php
// De:
define('REPO_PATH', getenv('REPO_PATH') ?: dirname(__DIR__));
// Para:
define('REPO_PATH', getenv('REPO_PATH') ?: dirname(__DIR__, 2));
```

## Resultado

O deploy (manual e webhook) vai encontrar o `.git` na raiz correta e funcionar.

