
O usuário quer um local centralizado no painel admin para gerenciar TODOS os banners do site (não só os WelcomeBanners atuais). Atualmente existe `AdminBanners` mas só gerencia os 3 tipos (banner topo, popup, slide). Os banners do carrossel principal (`PromoBannersCarousel`) estão hardcoded em `src/components/landing/PromoBannersCarousel.tsx` com imagens importadas estáticas.

## Plano: Central de Banners Gerenciável

### 1. Migração de banco
Adicionar novos campos/tipos na tabela `banners` existente:
- Novo valor de `type`: `'hero_carousel'` (banner grande do carrossel principal 1280x320)
- Novo campo `image_url` (text, nullable) — imagem completa do banner (não só ícone)
- Novo campo `cta_text` (text, nullable) — texto do botão
- Novo campo `start_date` / `end_date` (timestamptz, nullable) — agendamento
- Novo campo `target_audience` (text, default 'all') — 'all' | 'logged_in' | 'guests'

Criar bucket de storage `banners` (público) para upload de imagens.

### 2. Nova página admin: "Central de Banners"
Substituir o `AdminBanners` atual por uma versão expandida com **abas por tipo**:

```text
┌─ Central de Banners ────────────────────────┐
│ [Hero Carrossel] [Topo] [Popup] [Slide]     │
├──────────────────────────────────────────────┤
│ + Adicionar Banner                           │
│                                              │
│ ┌──────────────────────────────────────────┐ │
│ │ [img] Promo iPhone     [✓ Ativo]  [⋮]   │ │
│ │       1280x320 · /services               │ │
│ └──────────────────────────────────────────┘ │
└──────────────────────────────────────────────┘
```

Cada aba mostra os banners daquele tipo com:
- Preview da imagem
- Toggle ativo/inativo
- Editar / Duplicar / Excluir
- Reordenar (drag ou setas — usar campo `position`)
- Modal de criação/edição com upload de imagem, título, subtítulo, link, CTA, cor, agendamento

### 3. Rota admin dedicada
- Adicionar rota `/admin/banners` no `Admin.tsx` (já existe — apenas garantir que aponte para o novo componente)
- Adicionar item "Banners" no menu lateral admin (`AdminSidebar`) com ícone (ImageIcon)
- Remover o card "Banners de boas-vindas" duplicado dentro de `AdminSettings` (já fica na página própria)

### 4. Atualizar componentes do site para consumir do banco
- **`PromoBannersCarousel.tsx`**: trocar slides hardcoded por fetch de `banners` onde `type='hero_carousel'` e `enabled=true`, ordenado por `position`. Manter fallback para as imagens locais caso vazio.
- **`WelcomeBanners.tsx`**: já consome do banco — apenas garantir que respeita `start_date`/`end_date` e `target_audience`.

### 5. Detalhes técnicos
- Upload de imagens via Supabase Storage bucket `banners` (público)
- Validação de dimensões recomendadas por tipo (warning, não bloqueio):
  - hero_carousel: 1280x320
  - banner (topo): 1200x120
  - popup: 600x600
  - slide: 1280x200
- RLS: admins gerenciam tudo, público lê apenas `enabled=true` E dentro do range de datas

### Arquivos afetados
- `supabase/migrations/` — novos campos + bucket
- `src/components/admin/AdminBanners.tsx` — reescrita com abas
- `src/components/admin/AdminSettings.tsx` — remover card duplicado
- `src/components/AdminSidebar.tsx` — adicionar item "Banners" se não existir
- `src/components/landing/PromoBannersCarousel.tsx` — consumir do banco
- `src/components/WelcomeBanners.tsx` — adicionar filtros de data/audiência
