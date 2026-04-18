
## Migração de imports para barrel files

Vou varrer o projeto e trocar imports profundos em features por imports via barrel.

### Escopo
Trocar imports do tipo:
- `@/features/auth/hooks/useAuth` → `@/features/auth`
- `@/features/auth/components/ProtectedRoute` → `@/features/auth`
- `@/features/services/hooks/useFavorites` → `@/features/services`
- `@/features/orders/lib/order-utils` → `@/features/orders`
- `@/features/admin/components/AdminDashboard` → `@/features/admin`
- (e assim por diante para `account`, `banners`, `landing`, `support`, `voice`, `wallet`)

### O que NÃO migrar
1. **Imports internos da própria feature** — ex: dentro de `features/auth/pages/Login.tsx` continua usando `../hooks/useAuth` ou caminho relativo. Feature não importa o próprio barrel (causa ciclo).
2. **`src/app/routes.tsx`** — usa `lazy(() => import(...))` para code-splitting. Importar via barrel quebra o split (puxa a feature inteira no chunk). **Mantém imports diretos das pages.**
3. **`shared/`, `layout/`, `integrations/`** — não têm barrels de feature, ficam como estão.
4. **Tipos re-exportados** — verificar se cada símbolo usado está exposto no `index.ts`; se faltar, adicionar export antes de migrar.

### Passos
1. Listar todos os imports `@/features/<x>/...` profundos via `code--search_files`.
2. Para cada feature, conferir o `index.ts` e adicionar exports faltantes se necessário.
3. Aplicar substituição arquivo por arquivo (excluindo os casos acima).
4. Agrupar imports duplicados da mesma feature em uma linha só.
5. Validar com lint/typecheck que nada quebrou.

### Detalhe técnico
Cuidado com `lazy()` em `routes.tsx` — barrels viram um único chunk e perdem o lazy loading por página. Por isso **routes.tsx fica de fora** explicitamente.

### Resultado esperado
- Imports mais curtos e consistentes em ~40-60 arquivos consumidores.
- Code-splitting preservado.
- Zero mudança de comportamento; lint deve passar.
