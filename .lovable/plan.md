

## Solução: Fixar região das Edge Functions + tratamento de erro

### Problema
O DhruFusion aceita apenas 1 IP. As edge functions rodam em múltiplas regiões com IPs rotativos — qualquer chamada de região diferente falha com "Authentication Failed".

### Solução

**1. Fixar região das edge functions no `supabase/config.toml`**
Adicionar configuração para que as 3 funções DhruFusion rodem sempre na mesma região (`eu-central-1`, que corresponde ao IPv6 já registrado).

```toml
[functions.dhrufusion-services]
region = "eu-central-1"

[functions.dhrufusion-orders]
region = "eu-central-1"

[functions.dhrufusion-account]
region = "eu-central-1"
```

**2. Resetar o IP no DhruFusion**
Após o deploy com região fixa, clicar em "Restabelecer/Renovar" no painel DhruFusion para limpar o IP atual, e depois fazer uma chamada de teste para registrar o novo IP fixo.

**3. Melhorar tratamento de erro nas 3 edge functions**
Quando a API retornar `{"ERROR":[{"MESSAGE":"Authentication Failed"}]}`, retornar mensagem clara ao frontend sugerindo resetar o IP.

**4. Adicionar aviso no painel admin**
Quando o erro for "Authentication Failed", mostrar instrução para resetar o IP no DhruFusion.

### Arquivos afetados
- `supabase/config.toml` — adicionar blocos de região
- `supabase/functions/dhrufusion-services/index.ts` — já tem tratamento, verificar
- `supabase/functions/dhrufusion-orders/index.ts` — adicionar tratamento de erro DhruFusion
- `supabase/functions/dhrufusion-account/index.ts` — adicionar tratamento de erro DhruFusion
- `src/pages/Admin.tsx` — mensagem de erro melhorada

### Limitação
Fixar região **reduz muito** o problema mas não é 100% garantido que o IP nunca mude. Se continuar falhando, a alternativa seria um proxy com IP estático (~US$5/mês).

