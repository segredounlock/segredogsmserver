# 🔓 Segredo GSM Server

> **v1.6.0** · abril 2026

Plataforma completa de desbloqueio de celulares (IMEI / File / MEP) com painel de cliente bilíngue (PT-BR / EN), painel administrativo, assistente de IA (Luna), galeria de banners reutilizáveis e PWA instalável.

> 📚 **Documentação técnica completa:** [`docs/documentacao-sistema.md`](./docs/documentacao-sistema.md)
> 📝 **Histórico de mudanças:** [`CHANGELOG.md`](./CHANGELOG.md)

---

## 🚀 Stack

- **Frontend:** React 18 + Vite 5 + TypeScript 5 + Tailwind CSS v3
- **UI:** shadcn/ui + Framer Motion
- **Backend:** Lovable Cloud (PostgreSQL + Auth + Edge Functions Deno)
- **Proxy de fornecedor:** PHP backend → DhruFusion API
- **IA:** Lovable AI Gateway (Gemini / GPT-5) + ElevenLabs (voz)
- **PWA:** Instalável em iOS / Android / Desktop

---

## ⚙️ Setup

### Pré-requisitos
- Node.js 18+ e `bun` (ou `npm`/`pnpm`)
- Projeto Lovable Cloud já provisionado (auto)

### Instalação
```bash
bun install
bun run dev
```

A aplicação abre em `http://localhost:8080`.

### Variáveis de ambiente
O arquivo `.env` é gerenciado automaticamente pelo Lovable Cloud:

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_PUBLISHABLE_KEY=...
VITE_SUPABASE_PROJECT_ID=...
```

> ⚠️ **Não edite** `.env`, `src/integrations/supabase/client.ts` ou `src/integrations/supabase/types.ts` — são auto-gerados.

### Secrets das Edge Functions
Configure em **Connectors → Lovable Cloud → Secrets**:

| Secret | Uso |
|--------|-----|
| `DHRUFUSION_API_URL` | URL da API do fornecedor |
| `DHRUFUSION_USERNAME` | Usuário DhruFusion |
| `DHRUFUSION_API_KEY` | Chave API DhruFusion |
| `PROVIDER_BACKEND_URL` | URL do PHP backend |
| `PROVIDER_BACKEND_TOKEN` | Token compartilhado Edge ↔ PHP |
| `ELEVENLABS_API_KEY` | API key ElevenLabs |
| `ELEVENLABS_AGENT_ID` | ID do agente ElevenLabs |
| `LOVABLE_API_KEY` | Auto-provisionada (Lovable AI Gateway) |

---

## 📜 Scripts

| Comando | Descrição |
|---------|-----------|
| `bun run dev` | Servidor de desenvolvimento (porta 8080) |
| `bun run build` | Build de produção |
| `bun run preview` | Preview do build |
| `bun run lint` | ESLint |
| `bun run test` | Testes Vitest |

---

## 📁 Estrutura (Arquitetura por Domínio)

Adotamos arquitetura **híbrida feature-folders**: cada feature é autocontida (`pages/`, `components/`, `hooks/`, `lib/`), enquanto `shared/`, `layout/` e `app/` são globais.

```
src/
├── app/                       # Bootstrap & router
│   ├── App.tsx                #   composição final
│   ├── routes.tsx             #   AnimatedRoutes + lazy imports
│   └── providers.tsx          #   QueryClient + i18n + Tooltip + Toaster
│
├── shared/                    # Cross-cutting (usado por todas as features)
│   ├── components/ui/         #   shadcn/ui
│   ├── components/            #   ChunkErrorBoundary, PageSkeleton, ProfileAvatar,
│   │                          #   ThemeToggle, LanguageToggle, NavLink, etc
│   ├── hooks/                 #   use-mobile, use-toast
│   ├── lib/                   #   utils, brazil-time, glow-utils, user-utils
│   └── i18n/                  #   LanguageContext + translations (PT-BR / EN)
│
├── layout/                    # Shells globais (Customer)
│   ├── DashboardLayout.tsx    │   Layout.tsx          │   Header.tsx
│   ├── Footer.tsx             │   BottomTabBar.tsx    │   AppSidebar.tsx
│   └── FloatingSupportButton.tsx
│
├── features/                  # Domínios funcionais
│   ├── auth/                  #   Login, Signup, Forgot/Reset, ProtectedRoute,
│   │                          #   ReauthDialog, TermsAcceptance, InstallAppButton,
│   │                          #   useAuth, usePWAInstall, authErrors
│   ├── landing/               #   Index + Hero / Benefits / Brands / ServiceGrid / etc
│   ├── services/              #   Services, Favorites, CategoryCarousel, useFavorites,
│   │                          #   service-categories / classifier / icons
│   ├── orders/                #   Orders, PlaceOrder, order-utils, dhrufusionErrors
│   ├── wallet/                #   Balance, Transactions
│   ├── account/               #   Profile, NotificationBell
│   ├── support/               #   Support, Help, Terms
│   ├── voice/                 #   AIAssistant, VoiceAssistant, Transcript, Waveform
│   ├── banners/               #   Popup / Promo / Slide + banner-colors
│   └── admin/                 #   Admin + AdminLayout/Sidebar + todos AdminXxx + animated/
│
├── pages/                     # APENAS NotFound (404 global)
└── integrations/supabase/     # Cliente + types (NÃO EDITAR — auto-gerado)

supabase/
├── functions/                 # Edge Functions agrupadas funcionalmente:
│   ├── dhrufusion-*           #   Provider DhruFusion (account, services, orders, sync)
│   ├── ai-assistant           #   Luna IA
│   ├── elevenlabs-tts         #   Voz Luna
│   ├── voice-session-token    #   WebRTC token
│   └── cron-jobs              #   Tarefas agendadas
└── migrations/                # Migrações SQL (NÃO EDITAR — use o tool)

php-backend/
├── api/                       # Proxy REST → DhruFusion
└── admin/                     # Painel admin PHP legado

docs/
└── documentacao-sistema.md    # Documentação técnica completa
```

### Convenções de import
- `@/shared/...`   — UI primitivos, hooks/lib globais, i18n
- `@/layout/...`   — shells de página (Header, Footer, sidebars)
- `@/features/<dominio>/...` — código específico do domínio
- `@/app/...`      — bootstrap, providers, rotas
- `@/integrations/supabase/{client,types}` — cliente DB (auto-gerado)

---

## 🔐 Segurança

- Row Level Security (RLS) em todas as tabelas
- Roles em tabela separada (`user_roles`) com `has_role()` SECURITY DEFINER
- Custo interno (`credit`) oculto via views públicas
- Verificação de senha vazada (HIBP)
- Lockout no login (5 tentativas / 60s)
- Token compartilhado entre Edge Functions ↔ PHP backend
- Audit trail completo (`audit_trail` + `system_logs`)

---

## 📱 PWA

A aplicação é instalável:
- **Android / Desktop:** prompt automático via `beforeinstallprompt`
- **iOS / Safari:** instruções guiadas no `InstallAppButton` (tela `/login`)
- Manifest em `public/manifest.json` (`display: standalone`)
- Safe area respeitada (iOS notch / status bar)

---

## 🤖 Assistente Luna

IA conversacional integrada (texto + voz) com acesso a:
- Saldo e histórico de transações do usuário
- Pedidos e serviços
- Navegação assistida
- Voz premium via WebRTC (ElevenLabs)

Modelos via Lovable AI Gateway: `gemini-2.5-flash` (padrão), `gemini-2.5-pro`, `gpt-5-mini`.

---

## 🌍 Idiomas

PT-BR (padrão) e EN — alternável via toggle, persistido em `localStorage`.

---

## 🎨 Design System

- **Tema:** light + dark (toggle persistido)
- **Cores:** primary red (`#DC2626`), tokens HSL semânticos em `src/index.css`
- **Fontes:** Space Grotesk (headings), Inter (body), JetBrains Mono (code)
- **Admin:** primary red sobre fundo preto puro

> Sempre use tokens semânticos do design system — nunca cores diretas em componentes.

---

## 📄 Licença

Projeto proprietário — Segredo GSM Server.
