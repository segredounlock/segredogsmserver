

# Plano: Configurar GitHub OAuth no config.php

## Problema
O `config.php` tem `GITHUB_CLIENT_ID` com fallback vazio. Como a variável de ambiente não está definida na hospedagem, o painel mostra "GITHUB_CLIENT_ID não configurado".

## Correção

### `php-backend/admin/config.php` (linha 28)
Colocar o Client ID como fallback (Client ID é público, não é secret):

```php
define('GITHUB_CLIENT_ID', getenv('GITHUB_CLIENT_ID') ?: 'Ov23li1y2mZ3qbjVB4mC');
```

O Client Secret **continua sem fallback** — deve ser configurado como variável de ambiente no cPanel da hospedagem por segurança.

## Ação do usuário
Após sincronizar o arquivo no servidor:
- No cPanel, adicionar variável de ambiente `GITHUB_CLIENT_SECRET` com o valor do seu OAuth App
- Ou editar o `config.php` diretamente no servidor para incluir o secret

## Resultado
O botão "Conectar GitHub" vai funcionar sem o aviso amarelo.

