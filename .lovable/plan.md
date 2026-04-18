

## Por que ficou sobreposto

A meta tag `viewport-fit=cover` + `apple-mobile-web-app-status-bar-style=black-translucent` (em `index.html`) faz o iOS desenhar o conteúdo **atrás** da barra de status (relógio, sinal, bateria). Os layouts `DashboardLayout` e `AdminLayout` já compensam isso com `padding-top: env(safe-area-inset-top)`, mas o **header da `/login`** (e o `Header.tsx` global) **não** — por isso o logo "SEGREDO / GSM SERVER" fica embaixo do relógio do iPhone.

## Correção

**Arquivo 1 — `src/pages/Login.tsx`**
- Envelopar o header top (`<div className="flex items-center justify-between p-4">`) com `style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}` para empurrar logo + toggles abaixo da barra de status do iOS.

**Arquivo 2 — `src/components/Header.tsx`**
- Aplicar o mesmo `paddingTop: 'env(safe-area-inset-top, 0px)'` no `<header sticky>` para corrigir todas as páginas públicas (landing, /services, /termos) onde o problema também ocorre.

**Arquivo 3 — `src/index.css`**
- Adicionar utilitário `.safe-area-top { padding-top: env(safe-area-inset-top); }` para padronizar (par com o `.safe-area-bottom` existente).

**Bônus — `src/pages/Signup.tsx` e `ForgotPassword.tsx`**
- Verificar se têm o mesmo header e aplicar a mesma correção para consistência.

## Resultado esperado
Logo SEGREDO + toggles aparecem **abaixo** da barra de status do iOS (sem sobrepor relógio/bateria), mantendo o layout correto em Android e desktop (onde `env(safe-area-inset-top)` = 0).

