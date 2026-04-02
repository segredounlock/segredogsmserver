

# Plano: Assistente IA com Voz — "Luna" (ou nome configurável)

## Visão Geral

Criar uma assistente IA integrada ao site com reconhecimento de voz, que consulta dados reais do banco, executa comandos, guarda memória e responde por voz. Fase 1 usa Web Speech API (grátis), com upgrade futuro para ElevenLabs.

## Arquitetura

```text
┌─────────────────────────────────────┐
│         FRONTEND (React)            │
│  🎤 Web Speech API (STT)           │
│  🔊 Web Speech API (TTS)           │
│  💬 Chat UI flutuante              │
│  🎙️ Botão de voz push-to-talk     │
└──────────────┬──────────────────────┘
               │ fetch
┌──────────────▼──────────────────────┐
│    EDGE FUNCTION: ai-assistant      │
│  • Recebe texto do usuário          │
│  • Identifica intenção (tool call)  │
│  • Consulta banco (service_role)    │
│  • Chama Lovable AI (Gemini)        │
│  • Retorna resposta + dados         │
└──────────────┬──────────────────────┘
               │ SQL queries
┌──────────────▼──────────────────────┐
│         SUPABASE (Banco)            │
│  orders, services, user_balances,   │
│  profiles, system_logs,             │
│  ai_conversations (nova tabela),    │
│  ai_tasks (nova tabela)             │
└─────────────────────────────────────┘
```

## Banco de Dados (2 novas tabelas)

### `ai_conversations` — Histórico de conversas
| Coluna | Tipo | Descrição |
|--------|------|-----------|
| id | uuid | PK |
| user_id | uuid | Quem conversou |
| role | text | 'user' ou 'assistant' |
| content | text | Mensagem |
| metadata | jsonb | Dados extras (comando executado, resultado) |
| created_at | timestamptz | Quando |

### `ai_tasks` — Tarefas/memória persistente
| Coluna | Tipo | Descrição |
|--------|------|-----------|
| id | uuid | PK |
| user_id | uuid | Dono da tarefa |
| title | text | Título |
| description | text | Detalhes |
| status | text | pending/done/cancelled |
| priority | text | low/medium/high |
| due_date | timestamptz | Prazo |
| created_at / updated_at | timestamptz | Timestamps |

RLS: usuários veem só suas conversas/tarefas. Admins veem tudo.

## Edge Function: `ai-assistant`

A função recebe o texto do usuário e usa **tool calling** do Lovable AI para:

| Comando do usuário | Tool chamada | Ação |
|---|---|---|
| "Quantos pedidos hoje?" | `query_orders` | SELECT count(*) FROM orders WHERE created_at > today |
| "Qual meu saldo?" | `query_balance` | SELECT balance FROM user_balances WHERE user_id = X |
| "Lista serviços ativos" | `query_services` | SELECT name, sell_price FROM services WHERE is_active |
| "Cria tarefa: ligar fornecedor" | `create_task` | INSERT INTO ai_tasks |
| "Minhas tarefas pendentes" | `query_tasks` | SELECT * FROM ai_tasks WHERE status = 'pending' |
| "Ativa serviço Samsung FRP" | `toggle_service` | UPDATE services SET is_active = true |
| Pergunta geral | (sem tool) | Resposta direta da IA |

**Admin** tem acesso a todas as tools. **Cliente** só tem acesso a: saldo próprio, pedidos próprios, tarefas próprias, perguntas gerais.

## Frontend

### 1. Componente `AIAssistant.tsx`
- Botão flutuante (estilo FAB) no canto inferior
- Abre painel de chat com histórico
- Botão de microfone (push-to-talk)
- Indicador visual quando ouvindo / processando / falando
- Resposta por voz automática (Web Speech API TTS)

### 2. Painel Admin de Configuração (`AdminAISettings.tsx`)
- Nome da assistente (configurável)
- Ativar/desativar para admin
- Ativar/desativar para clientes
- Voz preferida (lista de vozes do browser)
- Histórico de conversas (visualizar)

### 3. Web Speech API
- `SpeechRecognition` para captar voz → texto
- `SpeechSynthesis` para texto → voz
- Funciona em Chrome, Edge, Safari (sem custo)

## Arquivos Criados/Modificados

| Arquivo | Ação |
|---------|------|
| `supabase/functions/ai-assistant/index.ts` | **Criar** — Edge function com Lovable AI + tool calling |
| `src/components/AIAssistant.tsx` | **Criar** — Componente flutuante de chat + voz |
| `src/components/admin/AdminAISettings.tsx` | **Criar** — Painel de config da IA no admin |
| `src/pages/Admin.tsx` | **Editar** — Adicionar rota `/admin/ai-assistant` |
| `src/components/AdminSidebar.tsx` | **Editar** — Adicionar item no menu |
| `src/App.tsx` | **Editar** — Incluir `<AIAssistant />` global |
| Migration SQL | **Criar** — Tabelas `ai_conversations` e `ai_tasks` |

## Fase 1 vs Fase 2

| | Fase 1 (agora) | Fase 2 (futuro) |
|--|--|--|
| **STT** | Web Speech API (grátis) | ElevenLabs Scribe (premium) |
| **TTS** | Web Speech API (grátis) | ElevenLabs TTS (vozes naturais) |
| **Custo** | Zero (só Lovable AI) | + custo ElevenLabs |
| **Qualidade voz** | Robótica mas funcional | Ultra-realista |

## Limitações conhecidas

- Web Speech API não funciona em Firefox
- Reconhecimento de voz precisa de HTTPS (já temos)
- No mobile, funciona melhor no Chrome
- A IA usa Lovable AI que tem rate limits (incluídos no plano)

