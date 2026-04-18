# 🔓 Segredo GSM Server

Plataforma completa de desbloqueio de celulares (IMEI / File / MEP) com painel de cliente bilíngue (PT-BR / EN), painel administrativo, assistente de IA (Luna) e PWA instalável.

> 📚 **Documentação técnica completa:** [`docs/documentacao-sistema.md`](./docs/documentacao-sistema.md)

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

## 📁 Estrutura

```
src/
├── pages/              # Rotas (Index, Login, Services, Orders, Admin, ...)
├── components/         # UI compartilhada (Header, BottomTabBar, InstallAppButton, ...)
│   ├── admin/          # Painel administrativo
│   ├── landing/        # Home pública
│   ├── banners/        # Banners promocionais
│   └── ui/             # shadcn/ui
├── hooks/              # useAuth, usePWAInstall, useFavorites, ...
├── i18n/               # Sistema bilíngue PT-BR / EN
├── lib/                # Utilitários puros
└── integrations/
    └── supabase/       # Cliente + types (NÃO EDITAR)

supabase/
├── functions/          # Edge Functions (Deno)
└── migrations/         # Migrações SQL (NÃO EDITAR — gerencie via tool)

php-backend/
├── api/                # Proxy REST → DhruFusion
└── admin/              # Painel admin PHP legado

docs/
└── documentacao-sistema.md   # Documentação técnica completa
```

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
