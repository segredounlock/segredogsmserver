
## Pergunta: ao enviar nova imagem do banner, o Supabase sobrescreve ou acumula?

### Resposta direta
Preciso verificar o código do upload no admin (`AdminBanners.tsx`) pra dar resposta exata, mas pelo padrão do projeto, **hoje muito provavelmente NÃO sobrescreve** — cada upload gera um nome novo (timestamp/uuid) e a imagem antiga **fica órfã no bucket** ocupando espaço.

Você quer mudar pra **sobrescrever** (substituir o arquivo antigo no mesmo path). Vou confirmar lendo o código e implementar.

## Investigação necessária
1. Ler `src/components/admin/AdminBanners.tsx` — ver como o upload monta o `path` e se usa `upsert: true`.
2. Confirmar bucket `banners` (já existe, público).

## Alteração proposta

No upload do banner, mudar de:
```ts
// padrão atual (provável):
const path = `${Date.now()}-${file.name}`;
supabase.storage.from('banners').upload(path, file);
```

Para:
```ts
// novo: path estável por banner + upsert
const path = `category/${bannerId}.${ext}`;  // ou slug fixo se for banner novo
supabase.storage.from('banners').upload(path, file, {
  upsert: true,
  cacheControl: '3600',
});
```

### Comportamento resultante
- **Mesmo banner editado** → arquivo antigo é **substituído** no mesmo path. Sem lixo acumulado. ✅
- **URL pública continua igual** → mas o navegador pode cachear a imagem antiga. Solução: adicionar `?v=${Date.now()}` na URL salva no banco pra forçar refresh.
- **Banner novo** (sem id ainda) → gera path único uma vez e reutiliza nas próximas edições daquele banner.

### Bonus (limpeza retroativa)
Posso adicionar um botão "Limpar imagens órfãs" no admin que lista arquivos no bucket sem referência em `banners.image_url` e deleta. Opcional.

## Arquivo a editar
- `src/components/admin/AdminBanners.tsx` — função de upload de imagem

Sem mudanças de schema, sem migrações.
