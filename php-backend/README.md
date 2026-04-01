# Backend Intermediário PHP — Provider Gateway

Backend PHP que serve como gateway entre as Edge Functions do Lovable e a API do fornecedor (DhruFusion).

## Arquitetura

```
Frontend (Lovable) → Edge Function (Supabase) → Este Backend PHP (IP fixo) → DhruFusion API
```

## Instalação

1. Faça upload da pasta `api/` para seu servidor PHP com IP fixo
2. Copie `api/config.php` e configure:
   - `PROVIDER_TOKEN`: Token secreto (mesmo valor do secret `PROVIDER_BACKEND_TOKEN` no Lovable)
3. Crie a pasta `logs/` com permissão de escrita: `mkdir logs && chmod 755 logs`
4. Configure o `.htaccess` (Apache) ou equivalente (Nginx)
5. Adicione o IP fixo do servidor no DhruFusion → Profile → API Access
6. No Lovable, configure os secrets:
   - `PROVIDER_BACKEND_URL`: URL base (ex: `https://api.seusite.com/api/provider`)
   - `PROVIDER_BACKEND_TOKEN`: Mesmo token do `config.php`

## Endpoints

| Endpoint | Descrição |
|---|---|
| `POST /api/provider/account-info` | Consulta saldo/conta |
| `POST /api/provider/get-services` | Lista serviços IMEI/File |
| `POST /api/provider/get-service-details` | Detalhes de um serviço |
| `POST /api/provider/get-models` | Lista modelos |
| `POST /api/provider/get-providers` | Lista provedores |
| `POST /api/provider/get-mep` | Lista MEP |
| `POST /api/provider/create-order` | Cria pedido |
| `POST /api/provider/check-status` | Consulta status |

## Headers obrigatórios

```
Content-Type: application/json
X-Provider-Token: seu_token_secreto
```

## Payload padrão

Cada request recebe as credenciais do fornecedor no body (enviadas pela Edge Function):

```json
{
  "api_url": "https://fornecedor.com",
  "username": "user",
  "api_key": "key",
  ...params específicos do endpoint
}
```

## Resposta padrão

```json
{
  "success": true,
  "message": "Operação realizada com sucesso",
  "data": {},
  "request_id": "abc123"
}
```

## Configuração Nginx (alternativa ao Apache)

```nginx
location /api/provider/ {
    try_files $uri $uri/ /api/index.php$is_args$args;
}
```

## Logs

Logs são salvos em `logs/provider_YYYY-MM-DD.log` em formato JSON, um por linha.
