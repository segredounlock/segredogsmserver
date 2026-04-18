# Plano — Reorganização Estrutural Híbrida (Refatoração Limpa)

## Objetivo
Organizar `src/`, `supabase/functions/` e documentação por **domínio funcional**, mantendo `ui/`, `layout/` e `shared/` como globais. Refatoração limpa: todos os imports atualizados de uma vez, sem stubs.

## 1. Nova estrutura `src/`

```
src/
├── app/                  # Bootstrap & router
│   ├── App.tsx           # (movido de src/)
│   ├── routes.tsx        # NOVO — rotas extraídas
│   └── providers.tsx     # NOVO — QueryClient + Language + Tooltip + Toaster
│
├── shared/               # Cross-cutting
│   ├── components/
│   │   ├── ui/           # ← src/components/ui/* (intocado)
│   │   ├── ChunkErrorBoundary, PageSkeleton, PageTransition,
│   │   ├── HelpTooltip, ProfileAvatar, VerificationBadge,
│   │   ├── LanguageToggle, ThemeToggle, NavLink,
│   │   ├── FloatingMenuIcon, AnimatedCounter
│   ├── hooks/            # use-mobile, use-toast
│   ├── lib/              # utils, brazil-time, glow-utils, user-utils
│   └── i18n/             # ← src/i18n/* (movido)
│
├── layout/               # Shells globais (Customer)
│   ├── DashboardLayout, Layout, Header, Footer,
│   ├── BottomTabBar, FloatingSupportButton
│
├── features/             # Domínios funcionais
│   ├── auth/             pages: Login, Signup, Forgot/ResetPassword
│   │                     components: ProtectedRoute, ReauthDialog,
│   │                                 TermsAcceptance, InstallAppButton
│   │                     hooks: useAuth, usePWAInstall
│   │                     lib: authErrors
│   │
│   ├── landing/          pages: Index
│   │                     components: HeroSection, BenefitsSection, BrandsMarquee,
│   │                                 CategoryBanners, PromoBannersCarousel,
│   │                                 ServiceGrid, LiveTickerBar, WelcomeBanners
│   │
│   ├── services/         pages: Services, Favorites
│   │                     components: CategoryCarousel, skeletons/Services+Auth
│   │                     hooks: useFavorites
│   │                     lib: service-categories, service-classifier, category-icons
│   │
│   ├── orders/           pages: Orders, PlaceOrder
│   │                     components: skeletons/OrdersSkeleton
│   │                     lib: order-utils, dhrufusionErrors
│   │
│   ├── wallet/           pages: Balance, Transactions
│   │                     components: skeletons/DashboardSkeleton
│   │
│   ├── account/          pages: Profile
│   │                     components: NotificationBell
│   │
│   ├── support/          pages: Support, Help, Terms
│   │
│   ├── voice/            components: AIAssistant, VoiceAssistant,
│   │                                 VoiceTranscript, VoiceWaveform
│   │
│   ├── banners/          components: PopupBanner, PromoBanner, SlideBanner
│   │                     lib: banner-colors
│   │
│   └── admin/            pages: Admin
│                         layout: AdminLayout, AdminSidebar
│                         components: todos os AdminXxx + animated/
│
├── pages/                APENAS NotFound (404 global)
├── integrations/         (intocado — auto-gerado)
├── assets/, test/, index.css, App.css, main.tsx, vite-env.d.ts
```

**Deletar**: `src/components/AppSidebar.tsx` (código morto, não usado).

## 2. Path aliases (`tsconfig.json` + `vite.config.ts`)
Mantém `@/*` → `src/*`. Imports antigos (`@/components/...`, `@/hooks/...`, `@/lib/...`, `@/pages/...`) **todos atualizados** para a nova estrutura. Sem stubs.
`@/integrations/supabase/{client,types}` permanecem (read-only).

## 3. Edge Functions
Não suportam subpastas (regra Lovable). Mantém arquivos como estão; agrupamento documentado em `docs/`:
- **Provider**: dhrufusion-account, -services, -orders, -sync
- **Voice/AI**: ai-assistant, elevenlabs-tts, voice-session-token
- **System**: cron-jobs

## 4. Refatoração do `App.tsx`
- `src/app/providers.tsx` — QueryClient + Language + Tooltip + Toaster
- `src/app/routes.tsx` — AnimatedRoutes + lazy imports (paths novos)
- `src/app/App.tsx` — composição final
- `src/main.tsx` — `import App from "./app/App"`

## 5. Documentação
- `docs/documentacao-sistema.md` — nova seção "Estrutura de Pastas (Arquitetura por Domínio)"
- `README.md` — atualizar seção "Estrutura do Projeto"
- `CHANGELOG.md` — entrada `[1.5.0]` com a refatoração

## 6. Ordem de execução
1. Criar nova árvore (mover arquivos com `code--rename`).
2. Atualizar **todos** os imports em massa (search + line_replace).
3. Refatorar `App.tsx` em `app/{providers,routes,App}.tsx`.
4. Atualizar `main.tsx`.
5. Deletar `AppSidebar.tsx`.
6. Atualizar docs (`docs/`, `README.md`, `CHANGELOG.md`).
7. Verificar build limpo.

## Riscos & Mitigações
- **Imports quebrados**: mapear com `search_files` antes/depois.
- **Volume**: ~80 arquivos movidos + centenas de imports atualizados → vai em waves grandes paralelas.
- **`useAuth`**: fica em `features/auth/hooks/` mas é cross-cutting; importado por todos via novo path.

## Resultado esperado
- Cada feature autocontida (`pages/`, `components/`, `hooks/`, `lib/`).
- `shared/` reúne UI primitivos e utilitários cross-domain.
- `layout/` reúne shells do Customer.
- `app/` entrypoint puro.
- Build limpo + app funciona idêntico.
