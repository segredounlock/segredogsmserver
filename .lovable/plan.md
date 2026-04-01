

## Plano: Idioma padrão PT-BR + Traduções em todas as páginas

### O que será feito
1. **Alterar idioma padrão** de `'en'` para `'pt-BR'` no `LanguageContext`
2. **Adicionar chaves de tradução** no `translations.ts` para todas as strings hardcoded
3. **Aplicar `useLanguage`** nas páginas e componentes que ainda não usam

### Páginas/componentes sem tradução (strings hardcoded em PT-BR)

**Páginas cliente:**
- `Profile.tsx` — "Informações Pessoais", "Saldo Disponível", "Programa de Indicação", etc.
- `Balance.tsx` — "Saldo", "Crédito", "Débito", "Histórico", etc.
- `Transactions.tsx` — "Transações", "Crédito", "Débito", etc.
- `Support.tsx` — "Suporte", "Aberto", "Respondido", "Fechado", etc.
- `NotFound.tsx` — "Page not found", "Return to Home"

**Componentes admin (sem `useLanguage`):**
- `AdminFinanceiro.tsx`
- `AdminTransacoes.tsx`
- `AdminGateways.tsx`
- `AdminBanners.tsx`
- `AdminCustomers.tsx`
- `AdminSettings.tsx`
- `AdminAccount.tsx`
- `AdminApiSettings.tsx`
- `AdminLogs.tsx`
- `AdminSecurity.tsx`
- `AdminPlaceholder.tsx`

**Outros componentes:**
- `BottomTabBar.tsx`
- `AppSidebar.tsx` (parcial)
- `AdminSidebar.tsx` (parcial)
- `WelcomeBanners.tsx`
- `LiveTickerBar.tsx`

### Mudanças técnicas

**1. `src/i18n/LanguageContext.tsx`**
- Linha 15: trocar fallback de `'en'` para `'pt-BR'`

**2. `src/i18n/translations.ts`**
- Adicionar ~100+ novas chaves para cobrir todas as strings das páginas acima (profile, balance, transactions, support, notfound, admin sections)

**3. Cada página/componente listado acima**
- Importar `useLanguage`
- Substituir strings hardcoded por `t('chave')`

### Resultado
- O site sempre inicia em português (a menos que o usuário já tenha escolhido inglês antes)
- Todas as páginas respondem ao toggle de idioma
- Experiência bilíngue completa em toda a aplicação

