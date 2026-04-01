

# Plano: Arquitetura Backend Intermediário PHP + Edge Functions como Proxy

## Resumo

Toda comunicação com o DhruFusion passará por um backend PHP intermediário hospedado no seu servidor com IP fixo. As Edge Functions deixam de falar diretamente com o DHRU e passam a chamar o seu backend PHP. O frontend continua chamando apenas as Edge Functions (nada muda no frontend).

```text
Frontend (Lovable)
  → Edge Function (Supabase)
    → Seu Backend PHP (IP fixo)
      → DhruFusion API
      ← resposta
    ← resposta normalizada
  ← resposta para o frontend
```

## O que será entregue

### 1. Código PHP completo do backend intermediário

Arquivo PHP pronto para hospedar no seu servidor. Inclui:

- **Autenticação via token interno** — um secret compartilhado entre Edge Functions e o PHP. Toda request sem o token correto é rejeitada.
- **Endpoints padronizados**:
  - `POST /api/provider/account-info` — consulta saldo/conta
  - `POST /api/provider/get-services` — lista serviços (IMEI, File)
  - `POST /api/provider/get-service-details` — detalhes de um serviço
  - `POST /api/provider/get-models` — lista modelos
  - `POST /api/provider/get-providers` — lista provedores
  - `POST /api/provider/get-mep` — lista MEP
  - `POST /api/provider/create-order` — cria pedido (IMEI ou File)
  - `POST /api/provider/check-status` — consulta status de pedido
- **Logs estruturados** em arquivo JSON (timestamp, action, payload, response, elapsed, request_id)
- **Validação de input** em cada endpoint
- **Resposta padronizada** `{ success, message, data, request_id }` ou `{ success: false, error_code, message, request_id }`
- **Timeout configurável** (30s default)
- **Proteção de origem** via token + validação de header
- **Abstração de provider** — a classe DhruFusion é um adapter; trocar fornecedor no futuro = criar novo adapter

### 2. Adaptação das 4 Edge Functions

Todas as Edge Functions que hoje chamam o DHRU diretamente serão refatoradas para chamar o backend PHP:

| Edge Function | Hoje faz | Vai passar a fazer |
|---|---|---|
| `dhrufusion-account` | `fetch(dhru_url)` direto | `fetch(php_backend_url + '/api/provider/account-info')` |
| `dhrufusion-services` | `fetch(dhru_url)` direto | `fetch(php_backend_url + '/api/provider/get-services')` |
| `dhrufusion-sync` | `fetch(dhru_url)` direto (múltiplas ações) | `fetch(php_backend_url + '/api/provider/...')` para cada ação |
| `dhrufusion-orders` | `fetch(dhru_url)` direto | `fetch(php_backend_url + '/api/provider/create-order')` ou `check-status` |

A lógica das Edge Functions fica simplificada: autenticam o user, montam o payload, chamam o PHP e repassam a resposta.

### 3. Novo secret necessário

- **`PROVIDER_BACKEND_URL`** — URL base do seu backend PHP (ex: `https://api.seusite.com`)
- **`PROVIDER_BACKEND_TOKEN`** — token secreto compartilhado para autenticação entre Edge Function ↔ PHP

As credenciais DHRU (`DHRUFUSION_API_URL`, `DHRUFUSION_USERNAME`, `DHRUFUSION_API_KEY`) **saem das Edge Functions** e ficam **apenas no PHP**.

### 4. Mudanças no frontend

**Nenhuma.** O frontend continua chamando `supabase.functions.invoke('dhrufusion-sync')`, etc. A mudança é transparente.

### 5. Suporte a múltiplas conexões API

As credenciais de cada conexão API ficam no banco (`api_connections`). A Edge Function envia `connectionId` para o PHP, que recebe e usa as credenciais corretas. O PHP recebe as credenciais **da Edge Function** (que lê do banco com service_role), sem precisar armazenar credenciais no PHP.

Fluxo alternativo mais seguro: o PHP recebe apenas o `connectionId` e faz a query no banco via API do Supabase. Mas isso adiciona complexidade. A abordagem recomendada é a Edge Function enviar as credenciais no body (protegido pelo token interno).

## Detalhes técnicos

### Estrutura PHP

```text
/api/
  index.php          — Router principal
  config.php         — Constantes (token, timeout, log path)
  middleware.php     — Validação de token, rate limiting
  providers/
    DhruFusionAdapter.php  — Adapter para DhruFusion API
    ProviderInterface.php  — Interface abstrata
  helpers/
    Logger.php       — Logs estruturados em JSON
    Response.php     — Resposta padronizada
```

### Segurança no PHP
- Valida header `X-Provider-Token` em toda request
- Valida `Content-Type: application/json`
- Rate limiting por IP (opcional, configurável)
- Nunca retorna stack traces ou detalhes internos em produção
- Logs completos server-side

### Edge Functions refatoradas
- Removem toda lógica de `callDhruApi` / `FormData` / `normalizeUrl`
- Adicionam função `callProviderBackend(endpoint, payload)` que:
  - Lê `PROVIDER_BACKEND_URL` e `PROVIDER_BACKEND_TOKEN` dos env vars
  - Envia POST JSON com o token no header
  - Recebe resposta padronizada
  - Trata timeout/erro

## Etapas de implementação

1. Gerar código PHP completo do backend intermediário
2. Solicitar os 2 novos secrets (`PROVIDER_BACKEND_URL`, `PROVIDER_BACKEND_TOKEN`)
3. Refatorar `dhrufusion-account/index.ts`
4. Refatorar `dhrufusion-services/index.ts`
5. Refatorar `dhrufusion-orders/index.ts`
6. Refatorar `dhrufusion-sync/index.ts`
7. Salvar documentação em memória do projeto

## Pré-requisito

Você precisa ter um servidor PHP com IP fixo pronto para hospedar o código. Após eu gerar o código PHP, você faz upload no seu servidor e me informa a URL.

