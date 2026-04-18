
## Pedido

1. Quando admin envia nova imagem para um banner, **substituir** a anterior (não acumular lixo no storage).
2. Verificar o carregamento da imagem (preview no editor parece estar quebrado/vazio na screenshot).

## Diagnóstico

**Problema 1 — acúmulo no storage:**
Em `AdminBanners.tsx` `handleUpload()`:
- Path gerado: `${activeTab}/${Date.now()}-${random}.${ext}` → cada upload cria arquivo novo
- `upsert: false` → nunca sobrescreve
- Imagem antiga continua no bucket `banners` para sempre

**Problema 2 — preview vazio:**
Na screenshot, a miniatura está cinza vazia mas o campo URL tem uma URL válida do Supabase. Provavelmente:
- A imagem foi salva no banco mas o componente não recarrega o preview ao abrir o editor de um banner já existente, OU
- A URL no campo é longa e o preview depende de `editing.image_url` que está sendo lido corretamente — preciso ver se há erro de carregamento (CORS / 404 / bucket privado)
- Bucket `banners` é público (confirmado no contexto), então deve carregar

Provavelmente o preview está tentando carregar mas falha silenciosamente. Vou adicionar `onError` no `<img>` para fallback visível.

## Solução

### 1. Substituir imagem ao enviar nova (em `AdminBanners.tsx`)

Modificar `handleUpload()`:
- **Antes** de fazer upload da nova imagem, se `editing.image_url` existe e é uma URL do bucket `banners`, extrair o path e deletar via `supabase.storage.from('banners').remove([oldPath])`
- Manter path novo com timestamp (evita cache stale do CDN)
- Helper para extrair path da URL pública: split em `/storage/v1/object/public/banners/`

Também ao **deletar um banner** (`remove()`), apagar a imagem do storage junto.

Também ao **salvar** com URL diferente (caso usuário cole URL nova manualmente), apagar a antiga.

### 2. Melhorar feedback de carregamento da imagem

No preview do editor (`<img>` da imagem do banner):
- Adicionar `onError` que limpa o src e mostra ícone fallback + toast de erro
- Adicionar `onLoad` opcional para confirmar que carregou
- Adicionar `key={editing.image_url}` para forçar re-render quando URL muda

### 3. Mensagens

- Toast "Imagem antiga removida" quando substituir
- Toast "Falha ao carregar imagem — verifique a URL" quando `onError` dispara

## Arquivos

- `src/components/admin/AdminBanners.tsx` — único arquivo afetado

## Notas

- Apenas deletar do storage se a URL pertence ao bucket `banners` (URLs externas coladas pelo usuário não devem ser tocadas)
- Erros de delete não bloqueiam o upload (best-effort, log no console)
- Fallback estático de categoria (`banner-imei.jpg` etc) NUNCA é deletado pois é asset bundleado
