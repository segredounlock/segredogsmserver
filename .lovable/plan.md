

# Corrigir reprodução de áudio da Luna — sempre responder em voz

## Problema raiz

No mobile (especialmente iOS/Safari), o navegador **bloqueia autoplay de áudio** a menos que o `Audio` element seja criado e iniciado dentro do mesmo "user gesture" (clique/toque). O fluxo atual:

1. Usuário clica no mic → fala → `handleSend()` é chamado
2. `handleSend()` faz fetch para `ai-assistant` (assíncrono, sai do user gesture)
3. Depois da resposta, chama `speak()` que cria um `new Audio()` e tenta `.play()`
4. **Bloqueado pelo navegador** porque não está mais no contexto do gesto do usuário
5. Fallback para `speechSynthesis` que também pode falhar no mobile

## Solução: Pré-aquecer o Audio element no gesto do usuário

### Técnica
Criar e "tocar" um Audio element silencioso **no momento do clique** (dentro do user gesture). Depois, reutilizar esse mesmo elemento para tocar o áudio real via `audio.src = blobUrl`. Navegadores permitem reutilizar um Audio que já foi "desbloqueado" por um gesto.

## Alterações

### 1. `src/components/AIAssistant.tsx` — Pré-aquecimento de áudio

- Quando o usuário clica no balão roxo (ou no mic), criar imediatamente um `Audio` element e tocar um arquivo silencioso (data URI vazio) para "desbloquear" o autoplay
- Armazenar esse Audio em `audioRef.current` para reutilização
- Na função `speak()`, em vez de criar `new Audio()`, reutilizar o elemento pré-aquecido setando `.src = blobUrl`
- Garantir que o `speak()` é **sempre chamado** após resposta da IA (remover condição `if (!ttsEnabled)` quando veio de voz — se o usuário falou, ele quer ouvir)

### 2. `src/components/AIAssistant.tsx` — Fluxo de permissões unificado

- Ao clicar no balão roxo: solicitar mic + pré-aquecer áudio em uma única ação
- Mover o `ttsEnabled = true` para dentro do clique do balão (já está, mas reforçar)
- Adicionar log de console para debug quando áudio falha

### 3. `supabase/functions/elevenlabs-tts/index.ts` — Sem alterações

A edge function já funciona corretamente (confirmado via curl — retorna audio/mpeg 200).

## Detalhes técnicos

```text
ANTES:
  Clique → mic ativa → fala → fetch AI → fetch TTS → new Audio() → play() ❌ BLOCKED

DEPOIS:
  Clique → Audio.play(silêncio) ✅ DESBLOQUEADO → mic ativa → fala → fetch AI → fetch TTS → audio.src = blob → play() ✅ OK
```

Arquivos: `src/components/AIAssistant.tsx` (único arquivo alterado)

