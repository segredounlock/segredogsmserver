

# Plano de Segurança Completa — Varredura e Blindagem

## Relatório de Vulnerabilidades Encontradas

| # | Vulnerabilidade | Risco | Status |
|---|----------------|-------|--------|
| 1 | Tabela `orders`: políticas RLS atribuídas ao role `public` em vez de `authenticated` | **ALTO** | Corrigível |
| 2 | Tabela `services`: coluna `credit` (custo interno) exposta para todos os autenticados | **MÉDIO** | Corrigível |
| 3 | Edge functions `elevenlabs-tts` e `voice-session-token`: sem autenticação JWT — qualquer pessoa pode chamar | **ALTO** | Corrigível |
| 4 | Edge function `dhrufusion-services`: sem verificação de role admin para ações sensíveis | **BAIXO** | OK (serviços são dados públicos para clientes) |
| 5 | Storage bucket `avatars`: permite listagem pública de todos os arquivos | **MÉDIO** | Corrigível |
| 6 | `cached_services`: segunda política SELECT só permite admin, mas a intenção pode ser permitir leitura para usuários comuns (sem custo) — política duplicada/incorreta | **BAIXO** | Corrigível |
| 7 | AI assistant `toggle_service`: verificação de admin é feita em código (correto), mas usa `supabaseAdmin` (service role) — se a checagem de isAdmin falhar, escala privilégio | **MÉDIO** | Revisão |
| 8 | `system_logs` e `audit_trail`: sem política INSERT para `authenticated` — logs do frontend via `log_action` RPC dependem de SECURITY DEFINER (OK) | **BAIXO** | OK |
| 9 | Extensão `pgcrypto` não instalada (usuário solicitou) | **INFO** | Instalar |
| 10 | Falta rate limiting nas edge functions | **MÉDIO** | Implementável |

---

## Plano de Implementação

### 1. Instalar pgcrypto
- Migration: `CREATE EXTENSION IF NOT EXISTS pgcrypto;`

### 2. Corrigir RLS da tabela `orders`
- Dropar as 2 políticas com role `public` e recriar para `authenticated`:
```sql
DROP POLICY "Users can view their own orders" ON orders;
DROP POLICY "Users can create their own orders" ON orders;
CREATE POLICY "Users can view their own orders" ON orders
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own orders" ON orders
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
```

### 3. Ocultar coluna `credit` da tabela `services` para usuários comuns
- Criar uma VIEW `public.services_public` que exclui `credit` e `connection_id`
- Ou: alterar a política existente para usar uma função SECURITY DEFINER que filtra colunas
- **Abordagem escolhida**: Criar view sem `credit` e `connection_id`, e usar no frontend; manter tabela original só para admin

### 4. Proteger edge functions ElevenLabs com autenticação JWT
- Adicionar verificação de `Authorization` header + `getUser()` em `elevenlabs-tts` e `voice-session-token`
- Qualquer usuário autenticado pode usar (não precisa ser admin)

### 5. Adicionar rate limiting básico nas edge functions
- Implementar um padrão simples de rate limiting usando a tabela `system_logs` — contar requests nos últimos N segundos por user_id
- Aplicar em: `dhrufusion-orders` (criar pedido), `elevenlabs-tts`, `ai-assistant`
- Limite sugerido: 10 requests/minuto por usuário para TTS, 5/minuto para criar pedidos

### 6. Corrigir listagem pública do bucket `avatars`
- Adicionar política SELECT mais restritiva no `storage.objects` para o bucket avatars (apenas owner ou caminho público específico)
- **Nota**: Isso requer cuidado — avatars precisam ser visíveis publicamente. A recomendação é manter público mas sem listagem (requer configuração no dashboard — ação manual)

### 7. Corrigir política duplicada em `cached_services`
- A segunda política SELECT é idêntica à parte de admin do ALL. Remover duplicata ou ajustar para que usuários comuns possam ler (sem `credit`):
```sql
DROP POLICY "Authenticated can read cached_services without cost" ON cached_services;
-- Se necessário, criar nova política sem expor credit
```

### 8. Auditoria — garantir logs em todas as ações críticas
- Já existem logs em: login, signup, orders, sync, password change ✅
- Adicionar logs em: toggle_service (ai-assistant), alterações de perfil, alterações de saldo
- A função `log_action` já é SECURITY DEFINER ✅

### 9. Revisar frontend — remover dados sensíveis
- Verificar se `credit` (custo interno) está sendo exibido no frontend para clientes comuns
- Garantir que nenhuma service_role key está hardcoded no código cliente
- `.env` contém apenas `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` ✅

### 10. Proteção contra brute force
- Supabase Auth já tem proteção nativa contra brute force ✅
- O sistema já loga tentativas de login falhadas ✅
- Adicionar: bloqueio temporário após 5 tentativas falhas consecutivas (via edge function wrapper — **ação futura/manual**)

---

## Arquivos a Modificar

1. **Nova migration SQL** — pgcrypto, fix RLS orders, fix cached_services policy
2. **`supabase/functions/elevenlabs-tts/index.ts`** — adicionar auth JWT
3. **`supabase/functions/voice-session-token/index.ts`** — adicionar auth JWT
4. **`supabase/functions/dhrufusion-orders/index.ts`** — adicionar rate limiting simples
5. **`supabase/functions/ai-assistant/index.ts`** — adicionar log de auditoria em toggle_service

## O que NÃO será alterado (para não quebrar nada)
- Estrutura de tabelas existente
- Fluxo de autenticação
- Edge functions que já têm auth (dhrufusion-sync, dhrufusion-account)
- Frontend routing e componentes UI

## Pendências para ação manual
- Configurar política de listagem restritiva no bucket `avatars` (via backend settings)
- Rate limiting avançado com Redis/KV (futuro)
- WAF/Cloudflare protection (infra)

