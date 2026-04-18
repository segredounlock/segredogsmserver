

Plano: criar diagrama ER (Mermaid `erDiagram`) do schema.

## O que fazer

1. **Criar `docs/db-schema-diagram.mmd`** com `erDiagram` cobrindo as tabelas principais:
   - `profiles` (1:1 com auth user)
   - `user_balances` (1:1 user)
   - `balance_transactions` (N:1 user)
   - `user_roles` (N:1 user, enum app_role)
   - `orders` (N:1 user, N:1 service via `service_id` text)
   - `services` (N:1 `api_connections`)
   - `cached_services` (N:1 `api_connections`)
   - `favorite_services` (N:1 user)
   - `api_connections`
   - `audit_trail`, `system_logs` (logs — incluir simplificado)

2. **Inserir bloco `mermaid` em `docs/documentacao-sistema.md`** na seção "🗃️ Banco de Dados (Tabelas)" — logo no início, antes da listagem textual existente.

3. **Atualizar `mem://index.md`** com referência ao novo diagrama.

## Notas técnicas
- O schema **não tem foreign keys reais** entre orders↔users, orders↔services, etc. (apenas `services.connection_id → api_connections.id` e as views). Vou modelar relacionamentos **lógicos** (via `user_id`/`service_id`) com cardinalidade, deixando claro em comentário que são lógicos, não FK físicas.
- Sem mudanças em código TS ou no banco. Apenas docs.

## Arquivos
- `docs/db-schema-diagram.mmd` (novo)
- `docs/documentacao-sistema.md` (insere mermaid)
- `.lovable/memory/index.md` (referência)

