

# Plano: Corrigir "Constant already defined" no PHP

## Problema

`REPO_PATH` e `GIT_BIN` são definidas em **dois lugares**:
1. No topo de `webhook.php` e `status.php` (linhas ~6-16)
2. Em `admin/config.php` (linhas 21-22)

Quando `webhook.php` ou `status.php` fazem `require_once admin/config.php`, o PHP tenta redefinir as constantes → Notice.

## Correção

### `php-backend/admin/config.php` (linhas 21-22)
Usar `defined()` para evitar redefinição:

```php
if (!defined('REPO_PATH')) define('REPO_PATH', getenv('REPO_PATH') ?: dirname(__DIR__, 2));
if (!defined('GIT_BIN'))   define('GIT_BIN', '/usr/bin/git');
```

### `php-backend/deploy/webhook.php` e `php-backend/deploy/status.php`
Mesma proteção nas definições locais:

```php
if (!defined('REPO_PATH')) define('REPO_PATH', getenv('REPO_PATH') ?: dirname(__DIR__, 2));
if (!defined('GIT_BIN'))   define('GIT_BIN', '/usr/bin/git');
```

## Resultado
Os PHP Notices de "Constant already defined" desaparecem. Comportamento funcional não muda.

