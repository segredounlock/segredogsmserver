

# Plano: Corrigir exibição do saldo na API Settings

## Problema
O teste mostra "Saldo: ?" porque o código não extrai `SUCCESS[0].AccountInfo.credit` corretamente.

## Correção

### `src/components/admin/AdminApiSettings.tsx`
No trecho que processa a resposta do teste, ajustar a extração:

```typescript
const raw = data.data;
const accountInfo = raw?.SUCCESS?.[0]?.AccountInfo;
const balance = accountInfo?.credit?.trim() || accountInfo?.creditraw || '?';
const email = accountInfo?.mail || '';
const currency = accountInfo?.currency || '';
```

E exibir no toast: `Saldo: ${balance} | ${email}`

## Resultado
O toast mostrará **"Saldo: R$37 | contacobra3467@gmail.com"** em vez de "Saldo: ?".

