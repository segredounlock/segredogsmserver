

# Plano: Hardcode GitHub Client Secret no config.php

## O que muda

Remover `getenv()` do `GITHUB_CLIENT_ID` e `GITHUB_CLIENT_SECRET` e colocar os valores direto no código. Sem variáveis de ambiente.

## Correção

### `php-backend/admin/config.php` (linhas 27-29)

```php
// GitHub OAuth App
define('GITHUB_CLIENT_ID', 'Ov23li1y2mZ3qbjVB4mC');
define('GITHUB_CLIENT_SECRET', 'SEU_SECRET_AQUI');
```

## Ação necessária

Preciso que você me informe o **Client Secret** do seu GitHub OAuth App para eu colocar no código. Você encontra em:

**GitHub → Settings → Developer settings → OAuth Apps → seu app → Client secrets**

Se ainda não gerou um secret, clique em **"Generate a new client secret"** e copie o valor.

