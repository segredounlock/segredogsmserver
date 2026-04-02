

# Corrigir Luna: mensagem duplicada + data/hora errada

## Problemas identificados

1. **Mensagem enviada duas vezes**: O `SpeechRecognition` com `continuous: true` dispara `handleSend` tanto no timer de silêncio (linha 119-123) quanto no `onend` (linha 136-139). Quando `recognition.stop()` é chamado pelo timer, o `onend` dispara logo depois e envia novamente o mesmo texto.

2. **Data/hora errada**: O system prompt da edge function `ai-assistant` não informa a data/hora atual ao modelo. O AI "chuta" a data. Além disso, o filtro `today_only` usa `new Date().toISOString()` que é UTC, não horário do Brasil.

## Plano de correção

### 1. Corrigir duplicação de mensagem no `AIAssistant.tsx`
- Adicionar uma flag `sentRef` (boolean) que é setada `true` quando `handleSend` é chamado pelo timer de silêncio
- No `onend`, verificar se já foi enviado antes de chamar `handleSend` novamente
- Resetar a flag quando uma nova sessão de escuta começa

### 2. Adicionar data/hora do Brasil no system prompt da edge function `ai-assistant/index.ts`
- Calcular a data e hora atual usando `Intl.DateTimeFormat` com timezone `America/Sao_Paulo` dentro da edge function
- Injetar no system prompt: `"Data e hora atual (Brasil): quarta-feira, 2 de abril de 2026, 14:30"`
- Corrigir o filtro `today_only` para usar data no fuso do Brasil

### Arquivos alterados
- `src/components/AIAssistant.tsx` — flag anti-duplicação no speech recognition
- `supabase/functions/ai-assistant/index.ts` — data/hora do Brasil no prompt + filtro today corrigido

