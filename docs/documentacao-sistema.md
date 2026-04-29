# 📋 Segredo GSM Server — Documentação Técnica Completa

Última atualização: 29 de abril de 2026 — v1.6.0

---

## 🏗️ Arquitetura Geral

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  React Frontend │────▶│  Edge Functions  │────▶│  PHP Backend    │
│  (Vite + TS)    │     │  (Deno/Lovable)  │     │  (Intermediário)│
│  PWA installable│     │                  │     │                 │
└─────────────────┘     └──────────────────┘     └────────┬────────┘
        │                        │                         │
        │                        ▼                         ▼
        │               ┌──────────────────┐     ┌─────────────────┐
        └──────────────▶│  Lovable Cloud   │     │  DhruFusion API │
                        │  (PostgreSQL)    │     │  (Fornecedor)   │
                        └──────────────────┘     └─────────────────┘
```

### Fluxo de dados
1. **Usuário** interage com o frontend React (web ou PWA instalado)
2. **Frontend** chama Edge Functions do Lovable Cloud (proxy seguro)
3. **Edge Functions** validam JWT, chamam PHP backend com token compartilhado
4. **PHP Backend** faz requisições ao DhruFusion API com credenciais do fornecedor
5. **Respostas** retornam pelo mesmo caminho; dados são persistidos no banco

---

## 📁 Estrutura de Arquivos (Arquitetura por Domínio)

A partir da v1.5.0 adotamos **feature-folders híbridas**: cada feature autocontida (`pages/` + `components/` + `hooks/` + `lib/`), com `shared/`, `layout/` e `app/` globais.

### Frontend (`src/`)

#### `src/app/` — Bootstrap & Router
| Arquivo | Descrição |
|---------|-----------|
| `App.tsx` | Composição final (providers + router + layout) |
| `routes.tsx` | `AppRoutes` com lazy imports por feature |
| `providers.tsx` | `AppProviders`: QueryClient + LanguageProvider + TooltipProvider + Toaster |

#### `src/shared/` — Cross-cutting (usado por todas as features)
| Pasta | Conteúdo |
|-------|----------|
| `components/ui/` | shadcn/ui (Button, Card, Dialog, Sheet, Toast, etc.) |
| `components/` | ChunkErrorBoundary, PageSkeleton, PageTransition, ProfileAvatar, ThemeToggle, LanguageToggle, NavLink, FloatingMenuIcon, AnimatedCounter, VerificationBadge, HelpTooltip |
| `hooks/` | use-mobile, use-toast |
| `lib/` | utils, brazil-time, glow-utils, user-utils, mockData |
| `i18n/` | LanguageContext + translations (PT-BR / EN, persistido em localStorage) |

#### `src/layout/` — Shells globais (Customer)
DashboardLayout, Layout, Header, Footer, BottomTabBar, AppSidebar, FloatingSupportButton.

#### `src/features/` — Domínios funcionais
| Feature | Conteúdo |
|---------|----------|
| `auth/` | **pages**: Login, Signup, ForgotPassword, ResetPassword. **components**: ProtectedRoute, ReauthDialog, TermsAcceptance, InstallAppButton. **hooks**: useAuth, usePWAInstall. **lib**: authErrors |
| `landing/` | **pages**: Index. **components**: HeroSection, BenefitsSection, BrandsMarquee, CategoryBanners, PromoBannersCarousel, ServiceGrid, LiveTickerBar, WelcomeBanners |
| `services/` | **pages**: Services, Favorites. **components**: CategoryCarousel, skeletons. **hooks**: useFavorites. **lib**: service-categories, service-classifier, category-icons |
| `orders/` | **pages**: Orders, PlaceOrder. **components**: OrdersSkeleton. **lib**: order-utils, dhrufusionErrors |
| `wallet/` | **pages**: Balance, Transactions. **components**: DashboardSkeleton |
| `account/` | **pages**: Profile. **components**: NotificationBell |
| `support/` | **pages**: Support, Help, Terms |
| `voice/` | **components**: AIAssistant (Luna), VoiceAssistant, VoiceTranscript, VoiceWaveform |
| `banners/` | **components**: PopupBanner, PromoBanner, SlideBanner. **lib**: banner-colors |
| `admin/` | **pages**: Admin. **layout**: AdminLayout, AdminSidebar. **components**: AdminDashboard, AdminServices, AdminOrders, AdminCustomers, AdminSettings, AdminApiSettings, AdminAISettings, AdminLogs, AdminSecurity, AdminBanners, **BannerGalleryDialog** (galeria de imagens reutilizáveis do bucket `banners`), AdminCronJobs, AdminDiagnostics (pipeline Frontend → Edge → PHP → DhruFusion), AdminFinanceiro, AdminTransacoes, AdminReports, AdminGateways, AdminAccount, AdminPlaceholder + `animated/` icons |

#### `src/pages/` — Apenas `NotFound.tsx` (404 global)

#### `src/integrations/supabase/` — Cliente + types (NÃO EDITAR — auto-gerado)

---

## 🏛️ Camadas de Arquitetura

Hierarquia de dependências (top → down). Camadas inferiores **nunca** importam camadas superiores. Features são domínios **isolados entre si** — comunicação cross-feature só via `shared/` (regra enforced por ESLint `no-restricted-paths`).

```mermaid
graph TD
    subgraph APP["app/ — bootstrap"]
        A1[App.tsx]
        A2[providers.tsx]
        A3[routes.tsx]
    end

    subgraph FEATURES["features/ — domínios isolados entre si"]
        F1[auth]
        F2[admin]
        F3[services]
        F4[orders]
        F5[wallet]
        F6[account]
        F7[support]
        F8[voice]
        F9[banners]
        F10[landing]
    end

    subgraph LAYOUT["layout/ — shells globais"]
        L1[Header / Footer]
        L2[DashboardLayout]
        L3[BottomTabBar / AppSidebar]
    end

    subgraph SHARED["shared/ — primitivos"]
        S1[ui shadcn]
        S2[hooks · lib · i18n]
    end

    subgraph INTEG["integrations/ — externos"]
        I1[supabase/client]
        I2[lovable]
    end

    APP --> FEATURES
    APP --> LAYOUT
    FEATURES --> LAYOUT
    FEATURES --> SHARED
    FEATURES --> INTEG
    LAYOUT --> SHARED
    LAYOUT --> INTEG
    SHARED --> INTEG

    F1 -.X.- F2
    F3 -.X.- F4

    linkStyle 8,9 stroke:#dc2626,stroke-width:2px,stroke-dasharray:5 5
```

**Regras codificadas:**
- ✅ Setas sólidas = imports permitidos
- ❌ Linhas tracejadas vermelhas com X = cross-feature **proibido** (ex: `auth` ↔ `admin`)
- ⛔ `shared/` **não pode** importar de `features/` ou `layout/`
- ⛔ `integrations/` é folha — não importa de ninguém do projeto

Versão standalone do diagrama: [`architecture-diagram.mmd`](./architecture-diagram.mmd)

---

### Convenções de import
- `@/shared/...`   — primitivos UI, hooks/lib globais, i18n
- `@/layout/...`   — shells de página
- `@/features/<dominio>/...` — código específico do domínio
- `@/app/...`      — bootstrap, providers, rotas
- `@/integrations/supabase/{client,types}` — cliente DB


### Backend (Edge Functions — `supabase/functions/`)
| Função | Descrição |
|--------|-----------|
| `ai-assistant` | Assistente Luna — IA com tools (saldo, pedidos, navegação) via Lovable AI Gateway |
| `elevenlabs-tts` | Text-to-Speech para voz da Luna |
| `voice-session-token` | Token WebRTC para sessão de voz |
| `dhrufusion-services` | Proxy: listar serviços do fornecedor |
| `dhrufusion-orders` | Proxy: criar/consultar pedidos |
| `dhrufusion-account` | Proxy: info da conta do fornecedor |
| `dhrufusion-sync` | Sincronizar serviços para cache local |
| `cron-jobs` | Jobs agendados (sync, cleanup) |

### PHP Backend (`php-backend/`)
| Arquivo | Descrição |
|---------|-----------|
| `api/index.php` | Router principal — endpoints REST |
| `api/config.php` | Configuração (token, timeout, CORS) |
| `api/middleware.php` | Validação de token, CORS, rate limiting |
| `api/providers/DhruFusionAdapter.php` | Adapter para API DhruFusion |
| `api/helpers/Response.php` | Respostas JSON padronizadas |
| `api/helpers/Logger.php` | Sistema de logs |
| `admin/` | Painel admin PHP standalone (legado) |
| `deploy/` | Scripts de deploy e webhook |

---

## 🗃️ Banco de Dados (Tabelas)

### Diagrama ER (Mermaid)

> Relacionamentos são em sua maioria **lógicos** (via `user_id` / `service_id` / `connection_id`). Apenas `services.connection_id` e `cached_services.connection_id` possuem FK física para `api_connections.id`.

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : "user_id"
    AUTH_USERS ||--|| USER_BALANCES : "user_id"
    AUTH_USERS ||--o{ USER_ROLES : "user_id"
    AUTH_USERS ||--o{ ORDERS : "user_id"
    AUTH_USERS ||--o{ BALANCE_TRANSACTIONS : "user_id"
    AUTH_USERS ||--o{ FAVORITE_SERVICES : "user_id"
    AUTH_USERS ||--o{ AI_CONVERSATIONS : "user_id"
    AUTH_USERS ||--o{ AI_TASKS : "user_id"

    API_CONNECTIONS ||--o{ SERVICES : "connection_id (FK)"
    API_CONNECTIONS ||--o{ CACHED_SERVICES : "connection_id (FK)"

    SERVICES ||--o{ ORDERS : "service_id (lógico)"
    SERVICES ||--o{ FAVORITE_SERVICES : "service_external_id (lógico)"

    PROFILES {
        uuid user_id UK
        text display_name
        text email
        text phone
        text avatar_url
        text badge
        timestamptz terms_accepted_at
    }
    USER_ROLES {
        uuid user_id
        app_role role "admin|user|reseller"
    }
    USER_BALANCES {
        uuid user_id UK
        numeric balance
        text currency
    }
    BALANCE_TRANSACTIONS {
        uuid user_id
        text type "credit|debit|refund"
        numeric amount
        numeric balance_before
        numeric balance_after
        text reference_id
    }
    ORDERS {
        uuid user_id
        text service_id
        text service_name
        text order_type
        text status "pending|processing|success|rejected|refunded"
        text imei
        text dhrufusion_order_id
        text result
        jsonb extra_fields
    }
    SERVICES {
        uuid connection_id FK
        text external_id
        text name
        text service_type
        numeric credit "custo interno"
        numeric sell_price
        boolean is_active
    }
    CACHED_SERVICES {
        uuid connection_id FK
        text external_id
        text name
        numeric credit
        timestamptz synced_at
    }
    FAVORITE_SERVICES {
        uuid user_id
        text service_external_id
        text service_name
        text service_type
    }
    API_CONNECTIONS {
        text name
        text api_url
        text username
        text api_key
        boolean is_active
        timestamptz last_sync_at
    }
    AI_CONVERSATIONS {
        uuid user_id
        text role
        text content
        jsonb metadata
    }
    AI_TASKS {
        uuid user_id
        text title
        text status
        text priority
        timestamptz due_date
    }
    AUDIT_TRAIL {
        text entity
        text entity_id
        text change_type
        uuid changed_by
        jsonb before_value
        jsonb after_value
    }
    SYSTEM_LOGS {
        uuid user_id
        text action_type
        text entity
        text status
        text error_category
        integer response_time_ms
    }
    BANNERS {
        text type "slide|popup|promo"
        text title
        text link
        text image_url
        integer position
        boolean enabled
        timestamptz start_date
        timestamptz end_date
    }
```

Versão standalone: [`db-schema-diagram.mmd`](./db-schema-diagram.mmd)

### Tabelas

| Tabela | Descrição | RLS |
|--------|-----------|-----|
| `profiles` | Dados do usuário (nome, email, telefone, avatar, badge, terms_accepted_at) | Próprio usuário + admin |
| `user_roles` | Roles: `admin`, `user`, `reseller` | Leitura própria + admin gerencia |
| `user_balances` | Saldo do usuário (USD) | Próprio + admin |
| `balance_transactions` | Histórico de transações (crédito/débito) com balance_before/after | Próprio + admin |
| `orders` | Pedidos de desbloqueio (IMEI, status, resultado, extra_fields) | Próprio + admin |
| `services` | Serviços configurados pelo admin (preço de venda, imagem) | Admin gerencia, users leem ativos |
| `cached_services` | Cache de serviços do fornecedor (sync periódico) | Admin only |
| `favorite_services` | Serviços favoritos por usuário | Próprio |
| `api_connections` | Conexões API (URL, credenciais, last_sync) | Admin only |
| `banners` | Banners promocionais (slide, popup, promo) | Público (enabled) + admin |
| `ai_conversations` | Histórico de conversas com Luna | Próprio + admin |
| `ai_tasks` | Tarefas criadas pela Luna | Próprio + admin |
| `system_logs` | Logs de ações do sistema (com response_time_ms, error_category) | Admin only |
| `audit_trail` | Trilha de auditoria (alterações com before/after value) | Admin visualiza |

### Views Seguras
| View | Descrição |
|------|-----------|
| `services_public` | Serviços ativos SEM coluna `credit` (custo interno oculto) |
| `cached_services_public` | Cache SEM coluna `credit` |

### Funções do Banco
| Função | Descrição |
|--------|-----------|
| `has_role(user_id, role)` | Verifica se usuário tem role (SECURITY DEFINER) |
| `adjust_balance(...)` | Ajusta saldo com lock, transação atômica e auditoria |
| `log_action(...)` | Registra ação no `system_logs` |
| `handle_new_user()` | Trigger: cria profile + balance + role ao cadastrar |

---

## 🔐 Segurança

### Implementado
- ✅ Row Level Security (RLS) em todas as tabelas
- ✅ Verificação de senha vazada (HIBP) ativada
- ✅ Custo interno (`credit`) oculto de usuários comuns via views
- ✅ Token compartilhado entre Edge Functions ↔ PHP backend
- ✅ Rate limiting por IP no PHP backend
- ✅ Validação de input (IMEI, JSON, Content-Type)
- ✅ CORS configurado
- ✅ Signup anônimo desativado
- ✅ Views com `SECURITY INVOKER`
- ✅ Login com lockout (5 tentativas / 60s)
- ✅ ReauthDialog para ações sensíveis
- ✅ TermsAcceptance obrigatório no signup

### Fluxo de Autenticação
1. Usuário faz login/signup via Lovable Cloud Auth
2. Confirmação de e-mail obrigatória (configurável)
3. Trigger `handle_new_user` cria profile + balance + role
4. JWT validado em todas as requisições protegidas
5. Admin verificado via `has_role()` com `SECURITY DEFINER`
6. Reset de senha via e-mail (`/forgot-password` → `/reset-password`)

---

## 🤖 Assistente Luna (IA)

### Capacidades
- Consultar saldo e pedidos do usuário
- Listar serviços disponíveis
- Navegar pelo sistema (scroll, links)
- Responder dúvidas gerais
- Voz premium via WebRTC (ElevenLabs)
- Histórico persistido em `ai_conversations`

### Modelos suportados (Lovable AI Gateway)
- `google/gemini-2.5-flash` (padrão — rápido e barato)
- `google/gemini-2.5-pro` (raciocínio complexo)
- `openai/gpt-5-mini` (alternativa balanceada)

### Regras da Luna
- Nunca revela detalhes técnicos da infraestrutura
- Nunca menciona tecnologias de voz subjacentes
- Sempre responde em português do Brasil (ou inglês conforme idioma do usuário)
- Tom profissional e amigável

---

## 🌐 Páginas e Rotas

| Rota | Página | Protegida | Descrição |
|------|--------|-----------|-----------|
| `/` | Index | Não* | Dashboard (logado) ou Landing (visitante) |
| `/login` | Login | Não | Tela de login + botão **Instalar App** |
| `/signup` | Signup | Não | Cadastro |
| `/forgot-password` | ForgotPassword | Não | Recuperação de senha |
| `/reset-password` | ResetPassword | Não | Redefinir senha |
| `/termos` | Terms | Não | Termos de uso |
| `/services` | Services | Sim | Catálogo de serviços |
| `/orders` | Orders | Sim | Meus pedidos |
| `/place-order` | PlaceOrder | Sim | Fazer pedido |
| `/balance` | Balance | Sim | Saldo e transações |
| `/transactions` | Transactions | Sim | Extrato detalhado |
| `/favorites` | Favorites | Sim | Serviços favoritos |
| `/support` | Support | Sim | Suporte |
| `/profile` | Profile | Sim | Perfil do usuário |
| `/ajuda` | Help | Sim | Central de ajuda/FAQ |
| `/admin/*` | Admin | Admin | Painel administrativo |

---

## 🎨 Design System

- **Tema**: Light + Dark mode (toggle persistido)
- **Cores**: Primary red (#DC2626 / hsl(0 85% 55%)), accent vermelho mais escuro, success verde, warning amber, destructive red
- **Admin**: Primary red em fundo preto puro
- **Fontes**: Space Grotesk (headings), Inter (body), JetBrains Mono (code)
- **Componentes**: shadcn/ui + Tailwind CSS v3
- **Animações**: Framer Motion + keyframes CSS (shimmer, glitch, pulse-glow)
- **Tokens semânticos**: definidos em `src/index.css` (HSL) e `tailwind.config.ts`
- **Glass morphism**: classes `.glass`, `.glass-card`
- **Efeitos de texto**: `.text-shimmer`, `.snake-text-effect`, `.shimmer-letters`, `.glitch-text`
- **Safe area mobile**: `.safe-area-top` e `.safe-area-bottom` para iOS notch/status bar

---

## 📱 PWA (Progressive Web App)

### Recursos
- ✅ Instalável em iOS (Safari → Compartilhar → Adicionar à Tela)
- ✅ Instalável em Android/Desktop (prompt automático via `beforeinstallprompt`)
- ✅ Manifest em `public/manifest.json` com `display: standalone`
- ✅ Botão **Instalar App** integrado na tela de Login
- ✅ Detecção automática de plataforma (iOS vs Android/Desktop)
- ✅ Hook `usePWAInstall` gerencia estado de instalação
- ✅ Safe area respeitada em headers (iOS status bar)
- ✅ BottomTabBar otimizado com ícones grandes e labels legíveis

### Componente `InstallAppButton`
- Em Android/Desktop: dispara prompt nativo de instalação
- Em iOS/Safari: abre Dialog com instruções passo a passo
- Mostra estado "App instalado" quando já presente

---

## 📦 Secrets (Edge Functions)

| Secret | Uso |
|--------|-----|
| `DHRUFUSION_API_URL` | URL da API DhruFusion |
| `DHRUFUSION_USERNAME` | Usuário DhruFusion |
| `DHRUFUSION_API_KEY` | Chave API DhruFusion |
| `PROVIDER_BACKEND_URL` | URL do PHP backend |
| `PROVIDER_BACKEND_TOKEN` | Token compartilhado Edge ↔ PHP |
| `ELEVENLABS_API_KEY` | API key ElevenLabs (voz) |
| `ELEVENLABS_AGENT_ID` | ID do agente ElevenLabs |
| `LOVABLE_API_KEY` | Chave Lovable AI Gateway (auto-provisionada) |

---

## 🧪 Testes

### Stack
- **Vitest** — testes unitários (`vitest.config.ts`, `src/test/setup.ts`)
- **Playwright** — testes end-to-end (`playwright.config.ts`, `playwright-fixture.ts`)

### Comandos
| Comando | Descrição |
|---------|-----------|
| `bun run test` | Roda Vitest em modo watch |
| `bun run test --run` | Roda Vitest uma vez (CI) |
| `npx playwright test` | Roda testes E2E Playwright |
| `npx playwright test --ui` | Modo UI interativo |

### Estrutura
- `src/test/setup.ts` — setup global (mocks, matchers)
- `src/test/example.test.ts` — teste exemplo
- `playwright-fixture.ts` — fixtures compartilhadas (auth, mocks)

---

## 🚀 Deploy

### Frontend (UI)
1. Clique em **Publish** (canto superior direito do editor Lovable)
2. As mudanças de UI ficam disponíveis em `https://segredogsmserver.lovable.app`
3. Mudanças subsequentes exigem clicar em **Update** no diálogo de Publish

### Backend (Edge Functions + DB)
- **Automático** — edge functions e migrações de banco são deployadas imediatamente ao salvar
- Não exige clique em Publish

### Custom Domain
1. Publique o projeto pelo menos uma vez (gera o `.lovable.app`)
2. Vá em **Project Settings → Domains** ou **Publish dialog → Add custom domain**
3. Configure o DNS conforme instruções (CNAME ou A records)

### Preview compartilhado
- **Share → Share preview** gera link público válido por 7 dias (sem login)

### Self-hosting
- Suportado com setup manual: https://docs.lovable.dev/tips-tricks/self-hosting

---

## 🔁 Fluxo de Pedido IMEI (passo a passo)

```
┌──────────┐
│ Usuário  │  1. Acessa /services e escolhe serviço
└────┬─────┘
     │ 2. Clica "Pedir" → /place-order?serviceId=...
     ▼
┌─────────────────┐
│ PlaceOrder.tsx  │  3. Valida IMEI (15 dígitos + Luhn)
│                 │  4. Confirma saldo suficiente
└────┬────────────┘
     │ 5. POST → edge function `dhrufusion-orders`
     ▼
┌─────────────────────┐
│  Edge Function      │  6. Valida JWT do usuário
│  dhrufusion-orders  │  7. Chama RPC `adjust_balance` (lock + débito)
│  (Deno)             │  8. Insere registro em `orders` (status=pending)
└────┬────────────────┘
     │ 9. POST autenticado → PHP backend (`PROVIDER_BACKEND_TOKEN`)
     ▼
┌─────────────────┐
│  PHP Backend    │  10. Rate limit + validação
│  api/index.php  │  11. Chama DhruFusionAdapter
└────┬────────────┘
     │ 12. POST → API DhruFusion (credenciais do fornecedor)
     ▼
┌──────────────────┐
│ DhruFusion API   │  13. Cria pedido no fornecedor → retorna order_id
└────┬─────────────┘
     │ 14. order_id retorna pelo mesmo caminho
     ▼
┌─────────────────────┐
│ orders.update       │  15. Salva `dhrufusion_order_id` + status=processing
│ system_logs.insert  │  16. Log da ação (response_time_ms, status)
└────┬────────────────┘
     │ 17. Resposta → frontend exibe toast de sucesso
     ▼
┌──────────┐
│ Usuário  │  18. Redirecionado para /orders
└──────────┘

🔄 Polling/Sync (cron-jobs):
   - Edge function `cron-jobs` consulta status periodicamente
   - Atualiza `orders.status` (success | rejected | refunded)
   - Em caso de falha: chama `adjust_balance` para reembolso automático
   - Notificação aparece em NotificationBell
```

### Diagrama de sequência (Mermaid)

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuário
    participant FE as Frontend (PlaceOrder.tsx)
    participant EF as Edge Function (dhrufusion-orders)
    participant DB as Lovable Cloud (Postgres)
    participant PHP as PHP Backend (api/index.php)
    participant DHRU as DhruFusion API

    U->>FE: Escolhe serviço + digita IMEI
    FE->>FE: Valida IMEI (15 dígitos + Luhn)
    FE->>EF: POST /dhrufusion-orders (JWT + serviceId + imei)
    EF->>DB: Valida JWT do usuário
    EF->>DB: RPC adjust_balance (lock + débito)
    DB-->>EF: balance_after / OK
    EF->>DB: INSERT orders (status=pending)
    EF->>PHP: POST /place_order (Bearer PROVIDER_BACKEND_TOKEN)
    PHP->>PHP: Rate limit + validação
    PHP->>DHRU: POST place_imei_order (credenciais fornecedor)
    DHRU-->>PHP: { order_id, status }
    PHP-->>EF: { order_id }
    EF->>DB: UPDATE orders (dhrufusion_order_id, status=processing)
    EF->>DB: INSERT system_logs (response_time_ms)
    EF-->>FE: 200 OK { orderId }
    FE-->>U: Toast sucesso + redireciona /orders

    Note over EF,DHRU: Em caso de erro do fornecedor:<br/>EF chama adjust_balance (refund) e marca status=rejected
```

Versão standalone: [`order-flow-diagram.mmd`](./order-flow-diagram.mmd) (inclui também o ciclo de polling do cron `cron-jobs`).


- `pending` — criado localmente, aguardando envio ao fornecedor
- `processing` — enviado, aguardando resultado
- `success` — concluído com `result` preenchido (código de desbloqueio)
- `rejected` — recusado pelo fornecedor (saldo reembolsado)
- `refunded` — reembolso manual via admin

---

## 🖼️ Galeria de Banners (v1.6.0)

Componente: `src/features/admin/components/BannerGalleryDialog.tsx`

### Propósito
Permitir ao admin **reaproveitar imagens já enviadas** ao bucket `banners` no Supabase Storage, evitando re-uploads e duplicação de arquivos.

### Funcionalidades
| Recurso | Descrição |
|---------|-----------|
| Listagem | `supabase.storage.from('banners').list()` recursivo nas subpastas |
| Filtro por pasta | `hero`, `category`, `column`, `popup`, raiz, etc. |
| Busca | Por nome de arquivo (substring case-insensitive) |
| Preview | Grid responsivo com `getPublicUrl` |
| Seleção | Atualiza `image_url` do banner em edição |
| Exclusão | Remove imagens órfãs do storage (cleanup) |

### Integração em `AdminBanners.tsx`
```tsx
<Button variant="outline" onClick={() => setGalleryOpen(true)}>
  <ImageIcon className="h-3.5 w-3.5" /> Escolher da galeria
</Button>

<BannerGalleryDialog
  open={galleryOpen}
  onClose={() => setGalleryOpen(false)}
  currentUrl={editing?.image_url || null}
  onSelect={(url) => setEditing(prev => prev ? { ...prev, image_url: url } : prev)}
/>
```

### Convenção de subpastas no bucket `banners`
- `hero/` — banners principais do topo (slide)
- `category/` — banners de categorias (ServiceGrid)
- `column/` — banners laterais
- `popup/` — popups promocionais
- `category_banner/` — legado (manter por compatibilidade)

---

## 🩺 Painel de Diagnóstico (Admin)

Componente: `src/features/admin/components/AdminDiagnostics.tsx`

Testa o pipeline completo de conexão **Frontend → Edge Function → PHP Backend → DhruFusion API** com métricas detalhadas.

### Testes executados
1. **Edge Function `dhrufusion-account`** — autenticação e reachability
2. **Backend PHP via `dhrufusion-sync` (action: test)** — comunicação com IP fixo

### Métricas coletadas
- HTTP status code
- Tempo de resposta (ms)
- Request ID (rastreável em logs)
- Detalhes de erro (`error_code`, `ip_issue`, `dhrufusion_error`)
- Resposta JSON completa (collapsible)

---



## 🔄 Melhorias Recentes (2026)

### v1.6.0 — Galeria de Banners (abr/2026)
- ✅ **`BannerGalleryDialog`** — reaproveitar imagens do bucket sem novo upload
- ✅ **Filtro + busca** por subpasta e nome de arquivo
- ✅ **Limpeza de órfãs** — exclusão direta de arquivos do storage
- ✅ **Correção** do banner "Serviços IMEI" (imagem deletada → galeria)
- ✅ **Mini banners** da home voltaram a renderizar


### UX & Mobile
- ✅ **PWA completo** — instalável em iOS/Android/Desktop com fluxo guiado
- ✅ **BottomTabBar otimizado** — ícones e labels maiores estilo app nativo
- ✅ **Safe area iOS** — headers de Login/Signup/ForgotPassword/Header global respeitam status bar
- ✅ **Banners com fallback** — imagens quebradas (404/400) são automaticamente ocultadas em `ServiceGrid`
- ✅ **Refatoração Admin Customers** — busca unificada, grid responsivo, dropdown de ordenação, deleção com confirmação

### Performance
- ✅ Lazy loading em todas as rotas (React.lazy + Suspense)
- ✅ Loading skeletons por contexto (Auth, Dashboard, Orders, Services)
- ✅ Cache de serviços (`cached_services`) para reduzir chamadas ao fornecedor

### Segurança
- ✅ Views seguras ocultando custo interno
- ✅ Proteção contra senhas vazadas (HIBP)
- ✅ Lockout no login (5 tentativas / 60s)
- ✅ Reauth para ações sensíveis
- ✅ Audit trail completo (`audit_trail` + `system_logs`)

### Funcionalidades
- ✅ Página Help/FAQ com busca e categorias
- ✅ HelpTooltip contextual em campos importantes
- ✅ Modo híbrido de voz WebRTC para Luna
- ✅ Sistema de favoritos (`favorite_services`)
- ✅ Notificações (NotificationBell)
- ✅ Banners admin (slide/popup/promo) com agendamento
