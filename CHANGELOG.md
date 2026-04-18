# Changelog

Todas as mudanças notáveis deste projeto serão documentadas aqui.
O formato segue [Keep a Changelog](https://keepachangelog.com/) e o projeto adere ao [Semantic Versioning](https://semver.org/).

---

## [1.4.0] — 2026-11

### Adicionado
- **PWA completo** instalável em iOS / Android / Desktop
  - Hook `usePWAInstall` com detecção de plataforma
  - Componente `InstallAppButton` com Dialog guiado para iOS/Safari
  - Botão de instalação integrado na tela `/login`
- **Safe area iOS** em headers de Login, Signup, ForgotPassword e Header global (respeita status bar / notch)
- Utilitário CSS `.safe-area-top` (par com `.safe-area-bottom`)

### Melhorado
- **BottomTabBar** otimizado — ícones (h-8) e labels (text-[12px] font-semibold) maiores, estilo app nativo
- **Banners com fallback** automático — imagens quebradas (404/400) são ocultadas em `ServiceGrid`
- **Admin Customers** refatorado — busca unificada, grid responsivo de cards, dropdown de ordenação, deleção com confirmação (AlertDialog)

### Documentação
- `docs/documentacao-sistema.md` reescrito e atualizado
- `README.md` reformulado com setup, scripts, secrets, estrutura
- Adicionadas seções **Testes**, **Deploy** e **Fluxo de Pedido IMEI**

---

## [1.3.0] — 2026-04

### Adicionado
- Sistema de **favoritos** (`favorite_services` + `useFavorites`)
- Página `/favorites`
- **NotificationBell** com badges não lidos
- **HelpTooltip** contextual em campos críticos (IMEI, saldo)
- Página `/ajuda` (Help/FAQ) com busca e categorias
- **Banners admin** (slide / popup / promo) com agendamento (`start_date` / `end_date`)
- Modo híbrido de voz WebRTC para Luna (ElevenLabs)
- Light + Dark mode com toggle persistido

### Segurança
- Lockout no login (5 tentativas / 60s)
- `ReauthDialog` para ações sensíveis
- TermsAcceptance obrigatório no signup
- Verificação de senha vazada (HIBP)

---

## [1.2.0] — 2026-02

### Adicionado
- Views seguras `services_public` / `cached_services_public` (custo `credit` oculto)
- Audit trail completo (`audit_trail` + `system_logs` com `response_time_ms`)
- Cache de serviços (`cached_services`) sincronizado periodicamente
- Edge function `cron-jobs` para tarefas agendadas

### Performance
- Lazy loading em todas as rotas (React.lazy + Suspense)
- Loading skeletons por contexto (Auth, Dashboard, Orders, Services)

---

## [1.1.0] — 2026-01

### Adicionado
- **Assistente Luna** (IA) com tools: saldo, pedidos, navegação
- Histórico persistido em `ai_conversations`
- Integração com Lovable AI Gateway (Gemini / GPT-5)

### Banco
- Função `adjust_balance(...)` com lock e transação atômica
- Função `has_role(...)` com SECURITY DEFINER
- Trigger `handle_new_user` cria profile + balance + role

---

## [1.0.0] — 2025-12

### Lançamento inicial
- Frontend React 18 + Vite + TypeScript + Tailwind + shadcn/ui
- Backend Lovable Cloud (PostgreSQL + Auth + Edge Functions)
- PHP backend proxy → DhruFusion API
- Sistema bilíngue PT-BR / EN
- Painel administrativo completo (Dashboard, Services, Orders, Customers, Settings, API, Logs)
- Pedidos IMEI / File / MEP
- Sistema de saldo (USD) com transações auditadas
- Row Level Security em todas as tabelas
