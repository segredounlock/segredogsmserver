
# Plano: Voice AI Premium — Luna Conversacional

## Passo 1: Criar Agent na ElevenLabs (você precisa fazer)

Acesse [elevenlabs.io/app/conversational-ai](https://elevenlabs.io/app/conversational-ai) e:

1. Clique em **"Create an Agent"**
2. Configure:
   - **Nome**: Luna
   - **Voz**: Escolha uma voz feminina em português (ex: "Laura" — ID: FGY2WhTYpPnrIDTdsKH5)
   - **Idioma**: Portuguese (Brazilian)
   - **First message**: "Olá! Eu sou a Luna, sua assistente virtual. Como posso te ajudar?"
   - **System prompt**: Cole instruções sobre o que a Luna deve saber (serviços, pedidos, saldo, etc.)
3. Copie o **Agent ID** (aparece na URL ou nas configurações)
4. Me envie o Agent ID

## Passo 2: Implementação (eu faço)

### Arquitetura
```
Usuário fala → WebRTC → ElevenLabs Agent (STT + IA + TTS) → Áudio volta em tempo real
                         ↑ tudo via uma conexão WebRTC de baixa latência
```

### O que o ElevenLabs Conversational AI faz nativamente:
- ✅ STT em tempo real (transcrição instantânea)
- ✅ IA responde via streaming
- ✅ TTS premium com voz natural
- ✅ Barge-in (interrupção imediata)
- ✅ VAD (detecção de voz)
- ✅ WebRTC (latência mínima)
- ✅ Funciona em iPhone Safari + Chrome Android

### Componentes que vou criar:

| Componente | Responsabilidade |
|---|---|
| `supabase/functions/voice-session-token/` | Gera token seguro para sessão WebRTC |
| `src/hooks/useVoiceSession.ts` | Hook principal — gerencia conexão, estados, métricas |
| `src/hooks/useMobileAudio.ts` | Compatibilidade iOS/Android — AudioContext, permissões, recovery |
| `src/components/VoiceAssistant.tsx` | UI premium — botão, ondas, estados visuais |
| `src/components/voice/VoiceWaveform.tsx` | Animação de ondas de áudio |
| `src/components/voice/VoiceTranscript.tsx` | Transcrição em tempo real |
| `src/components/voice/VoiceControls.tsx` | Controles (mute, volume, encerrar) |
| `src/lib/voice-metrics.ts` | Métricas de latência e performance |

### Estados visuais da UI:
1. 🔵 **Idle** — Botão pulsando, pronto
2. 🟢 **Listening** — Ondas animadas, "Estou ouvindo..."
3. 🟡 **User Speaking** — Ondas intensas + transcrição parcial
4. 🟠 **Thinking** — Animação de processamento
5. 🔴 **Speaking** — Luna respondendo, ondas da IA
6. ⚪ **Interrupted** — Usuário interrompeu, volta para escuta

### Compatibilidade iPhone:
- AudioContext.resume() após gesto
- Recuperação de background/foreground
- Tratamento de suspensão de contexto
- Desbloqueio de autoplay

### Segurança:
- Token gerado server-side (API key nunca exposta)
- Token single-use com expiração
- Rate limiting na edge function
- Logs de sessão

### Fallback:
- Se WebRTC falhar → modo texto com TTS ElevenLabs
- Se TTS falhar → voz do navegador
- Se microfone negado → modo somente texto
- Mensagens claras ao usuário

## Resultado
- Experiência de conversa por voz ultra-fluida
- Latência mínima via WebRTC
- Interrupção instantânea (barge-in)
- Voz premium natural
- Funciona perfeitamente em iPhone e Android
- Substitui a Luna atual completamente
