

# Melhorias para a Luna funcionar perfeitamente

## Análise da situação atual

A Luna usa **três sistemas separados** que não estão integrados de forma ideal:
1. **Web Speech API** (navegador) para ouvir o usuário — instável no iOS Safari, falha em background tabs, depende de servidores Google
2. **Backend AI** (edge function `ai-assistant`) para processar texto e gerar resposta
3. **ElevenLabs TTS** (edge function `elevenlabs-tts`) para gerar áudio da resposta

Existe também o `VoiceAssistant.tsx` que usa o **ElevenLabs Conversational AI SDK** via WebRTC mas **não está sendo usado** no app.

## Problemas identificados pela pesquisa

1. **Web Speech API é instável no mobile**: Safari iOS tem bugs conhecidos com `continuous: true` e `interimResults: true` — o reconhecimento às vezes muda para cloud e fica lento, ou para de funcionar em background
2. **Latência tripla**: Usuário fala → Web Speech API transcreve → fetch para AI backend → fetch para TTS → reproduz áudio. São 3 roundtrips sequenciais
3. **ElevenLabs SDK v1.0.0 tem novos hooks granulares** (`useConversationControls`, `useConversationStatus`, etc.) que melhoram performance
4. **Interrupção parcial**: A interrupção atual para o áudio mas não cancela o TTS fetch em andamento
5. **Retry infinito em background**: O sistema de retry pode consumir bateria e dados sem necessidade

## Plano de melhorias

### Melhoria 1: Migrar para ElevenLabs Conversational AI (WebRTC)

**O que muda para você**: Luna responde muito mais rápido, sem atrasos. A voz é mais natural e a conversa flui como uma ligação telefônica.

**Detalhes técnicos**:
- Substituir o sistema atual (Web Speech API + AI backend + TTS separado) pelo **ElevenLabs Conversational AI Agent** via WebRTC
- O VoiceAssistant.tsx já tem a base — integrar essa abordagem no AIAssistant.tsx
- WebRTC cuida de: STT, processamento AI, e TTS em uma única conexão — eliminando os 3 roundtrips
- Echo cancellation e noise removal nativos do WebRTC
- Funciona melhor no mobile (iOS/Safari)

**Porém**: O Agent do ElevenLabs precisaria ser configurado com as mesmas instruções/tools que o `ai-assistant` edge function tem (saldo, pedidos, navegação, scroll). Isso requer configurar o Agent no painel ElevenLabs com as ferramentas certas.

### Melhoria 2: Modo híbrido — WebRTC para voz + chat texto mantido

**O que muda**: Quando você fala, usa WebRTC (rápido). Quando digita, usa o backend atual.

**Detalhes técnicos**:
- Manter o chat de texto com o `ai-assistant` edge function
- Para modo voz, usar `@elevenlabs/react` ConversationProvider com WebRTC
- Quando ativa modo voz (clica mic), inicia sessão WebRTC com o Agent
- Quando digita texto, usa o fluxo atual (fetch AI + TTS)
- Melhora significativa na latência de voz sem perder funcionalidade de texto

### Melhoria 3: Otimizações no sistema atual (sem migração)

Mesmo mantendo a arquitetura atual, aplicar:

1. **AbortController no TTS**: Cancelar o fetch de TTS quando o usuário interrompe, economizando recursos
2. **Streaming TTS**: Já está usando `/stream` na edge function, mas o client faz `.blob()` — espera o áudio inteiro. Usar `MediaSource` API para reproduzir enquanto baixa
3. **Timeout de silêncio reduzido**: De 1500ms para 1000ms — resposta mais rápida após o usuário parar de falar
4. **Debounce no retry**: Backoff exponencial em vez de retry fixo a cada 2-3s
5. **Limpar recognition ao desmontar**: Garantir `recognition.abort()` no cleanup
6. **Cache de sessão TTS**: Reutilizar a mesma conexão auth em vez de chamar `getSession()` a cada speak

### Melhoria 4: Feedback visual melhorado

1. **Indicador de volume real**: Usar `AudioContext.analyser` para mostrar waveform real do que a Luna está falando
2. **Indicador de que o usuário está sendo ouvido**: Mostrar nível do mic em tempo real
3. **Toast menos intrusivo**: Usar um micro-indicator em vez de toast para status changes

## Recomendação

**Melhoria 2 (modo híbrido)** é a melhor relação custo-benefício:
- Voz via WebRTC = latência drasticamente menor, melhor qualidade no mobile
- Chat texto mantém todas as funcionalidades atuais (tools, navegação, scroll)
- Usa o SDK que já está instalado (`@elevenlabs/react@1.0.1`)

Combinado com as **otimizações da Melhoria 3** (AbortController, streaming, timeout) no fluxo de texto.

### Arquivos alterados
- `src/components/AIAssistant.tsx` — Adicionar modo WebRTC para voz, AbortController, streaming TTS, melhor cleanup
- `src/components/voice/VoiceWaveform.tsx` — Waveform com AudioContext analyser
- `supabase/functions/elevenlabs-tts/index.ts` — Sem alterações (já otimizado)

