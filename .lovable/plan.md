
## Problema

No modal **Editar/Novo Banner** (`/admin/banners`) só existem duas opções:
1. **Enviar imagem** (faz upload de um arquivo novo)
2. **Colar uma URL**

Não há como ver e reaproveitar imagens que já estão no bucket `banners` do storage. Isso obriga você a:
- Reenviar a mesma arte várias vezes, OU
- Sair do admin, abrir o storage, copiar URL, voltar e colar

## Solução

Adicionar um terceiro botão **"Escolher da galeria"** ao lado de "Enviar imagem", que abre um dialog mostrando **todas as imagens já existentes no bucket `banners`** em formato de grid de miniaturas. Clicar numa miniatura → preenche o `image_url` do banner em edição e fecha o dialog.

### Layout do novo botão (no editor)

```text
[ preview 32x20 ]   [ ⬆ Enviar imagem            ]
                    [ 🖼 Escolher da galeria      ]   ← NOVO
                    [ ou cole uma URL ............ ]
```

### Dialog "Galeria de Imagens"

```text
┌────────────────────────────────────────────────────┐
│ Galeria de Imagens do Banner               [x]    │
│ ┌────────────────────────────────────────────────┐ │
│ │ 🔍 Buscar por nome de arquivo...               │ │
│ └────────────────────────────────────────────────┘ │
│  Filtrar por tipo: [Todos] [Slide] [Coluna] [Cat] │
│                                                    │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐    │
│  │ img1 │ │ img2 │ │ img3 │ │ img4 │ │ img5 │    │
│  │      │ │ ✓    │ │      │ │      │ │      │    │
│  └──────┘ └──────┘ └──────┘ └──────┘ └──────┘    │
│  banner1   banner2  ...                            │
│                                                    │
│  [Cancelar]              [Usar imagem selecionada] │
└────────────────────────────────────────────────────┘
```

- Carrega via `supabase.storage.from('banners').list('', { limit: 200, sortBy: { column: 'created_at', order: 'desc' } })`
- Para cada arquivo, monta a public URL com `getPublicUrl`
- Filtro por nome (input de busca) e por subpasta/tipo (`slide_banner/`, `column_banner/`, `category_banner/`, `popup_banner/`, `promo_banner/`)
- Marca visualmente a imagem que está sendo usada no banner atual (se `image_url` bater)
- Hover na miniatura mostra nome do arquivo e data de upload
- Botão "Usar imagem selecionada" → `setEditing({ ...editing, image_url: selectedUrl })`

### Bônus de UX
- Mostrar contador "X imagens disponíveis" no topo
- Botão pequeno **🗑 Excluir do bucket** ao passar o mouse, para limpar imagens órfãs (com confirmação)
- Loader durante o `list()`

## Detalhes técnicos

**Arquivos alterados:**
- `src/features/admin/components/AdminBanners.tsx` — adicionar botão "Escolher da galeria" e estado para abrir/fechar dialog

**Arquivo novo:**
- `src/features/admin/components/BannerGalleryDialog.tsx` — componente isolado do dialog de galeria
  - Props: `open`, `onClose`, `currentUrl`, `onSelect(url)`
  - Internamente: `useQuery` para listar arquivos do bucket `banners` (recursivo nas subpastas conhecidas), filtros, grid responsivo (3-5 colunas), seleção visual

**Storage:** O bucket `banners` já é público (as URLs `getPublicUrl` já funcionam — visto nos banners atuais), então **nenhuma migration ou alteração de RLS é necessária**.

**Sem mudanças de schema** — só leitura de storage e atualização do campo `image_url` que já existe.

## O que NÃO muda
- Fluxo de upload novo continua igual
- Colar URL manual continua funcionando
- Lógica de exclusão da imagem antiga ao trocar (`deleteOldImage`) continua igual — se você selecionar da galeria uma imagem diferente, a anterior **não** será deletada (correto: pode estar em uso por outro banner)
