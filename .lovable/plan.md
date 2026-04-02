
## Diagnóstico

Verifiquei a implementação atual da Luna e o problema principal não está no clique nem no componente em si: a função de voz premium está falhando no backend.

### O que encontrei
- O `AIAssistant.tsx` já chama a função `elevenlabs-tts` automaticamente quando a Luna responde.
- O status visual já tenta mostrar quando ela está “Preparando áudio...” e “Falando...”.
- Porém, os logs da função `elevenlabs-tts` mostram erro real da ElevenLabs:
  - `401 detected_unusual_activity`
  - Isso indica que a conta/chave atual da ElevenLabs não está autorizando a geração de áudio nesse momento.
- Por isso, a voz premium não sai.

## Impacto atual

Hoje o fluxo fica assim:

```text
Luna responde texto
   ↓
frontend chama elevenlabs-tts
   ↓
ElevenLabs retorna 401
   ↓
sistema tenta fallback do navegador
```

Só que esse fallback ainda precisa ser reforçado para garantir que:
- fale sempre que a ElevenLabs falhar
- atualize corretamente o estado “Falando...”
- mostre feedback claro quando o navegador bloquear autoplay/áudio

## Plano de correção

### 1. Fortalecer o fallback de voz no frontend
Ajustar `src/components/AIAssistant.tsx` para:
- tentar ElevenLabs primeiro
- se falhar, usar imediatamente a voz nativa do navegador
- tratar melhor falhas de `audio.play()`
- resetar estados de áudio com segurança
- garantir que, quando estiver falando, o indicador visual fique ativo de forma confiável

### 2. Melhorar feedback visual de áudio
Refinar o cabeçalho da Luna para diferenciar:
- pensando
- gerando áudio premium
- falando
- fallback ativo
- erro de voz / reprodução bloqueada

Assim o usuário entende por que não ouviu áudio.

### 3. Tratar bloqueio de autoplay do navegador
Adicionar tratamento explícito para quando o navegador exigir interação do usuário antes de tocar áudio:
- detectar falha de reprodução
- mostrar aviso claro no toast
- permitir reativação fácil do áudio

### 4. Validar a função de TTS premium
Revisar `supabase/functions/elevenlabs-tts/index.ts` para:
- manter respostas padronizadas de erro
- devolver motivo claro quando a ElevenLabs recusar
- facilitar debug futuro sem quebrar o fallback do frontend

### 5. Preservar a experiência mesmo sem ElevenLabs
Garantir que a Luna continue funcional com voz do navegador enquanto a conta da ElevenLabs não estiver liberada novamente.

## Arquivos envolvidos

| Arquivo | Ajuste |
|---|---|
| `src/components/AIAssistant.tsx` | Reforçar fallback, estados de áudio, autoplay e indicador de fala |
| `supabase/functions/elevenlabs-tts/index.ts` | Melhorar tratamento de erro e resposta do backend |

## Causa raiz identificada

A causa mais provável da ausência de voz premium é esta:

```text
ElevenLabs API → 401 detected_unusual_activity
```

Ou seja: a integração existe, mas o provedor externo está recusando a geração de áudio com a chave/conta atual.

## Resultado esperado após a correção

- Se a ElevenLabs funcionar: Luna fala com voz premium
- Se a ElevenLabs falhar: Luna fala com voz nativa automaticamente
- Se o navegador bloquear áudio: o sistema avisa claramente
- Quando estiver falando: o indicador visual mostra isso corretamente
