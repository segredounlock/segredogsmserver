

# Plano: Atualizar PROVIDER_BACKEND_URL

## O que fazer

Atualizar o secret `PROVIDER_BACKEND_URL` de `https://api.segredounlock.com/api/provider` para `https://api.segredounlock.com/php-backend/api/provider`.

## Por quê

Os arquivos PHP estão hospedados em `api.segredounlock.com/php-backend/`, então o caminho completo até o router é `/php-backend/api/provider/`. Sem essa correção, as Edge Functions vão chamar uma URL que não existe.

## Ação

1. Atualizar o secret `PROVIDER_BACKEND_URL` para `https://api.segredounlock.com/php-backend/api/provider`

Nenhuma alteração de código é necessária — apenas o valor do secret.

