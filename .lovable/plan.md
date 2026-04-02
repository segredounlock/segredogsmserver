

# Plano: Replicar estrutura exata da KF Software na Landing Page

## O que está diferente

A KF Software tem uma estrutura muito específica que nosso layout atual **não replica**:

1. **Banner de categoria → Cards de serviço agrupados abaixo** — Na KF, cada banner largo tem 3 cards de serviço logo abaixo dele. Nosso layout separa banners e serviços em seções independentes.
2. **Cards com fundo claro/branco** — Os cards da KF têm fundo branco, logo da marca à esquerda, nome + preço + tempo à direita. Layout horizontal simples.
3. **Fundo cinza claro** — A KF usa `#f0f2f5` como fundo geral, não dark mode.
4. **Seção "Bem-vindo"** abaixo dos serviços com ilustração de personagem segurando celular.
5. **Navbar simples** no topo com logo, links e botão Login/Register.

## Problema fundamental

Não é possível replicar "exatamente igual" porque:
- A KF usa **imagens de produto/marca reais** (logos da Xiaomi, Samsung, Phoenix Tool, etc.) — nós usamos dados dinâmicos do banco
- A KF tem **ilustrações personalizadas** feitas sob medida (personagem com celular, banners com composição gráfica)
- O nosso sistema é **dark theme** — a KF é light theme

## Proposta: Replicar a ESTRUTURA exata

Vou manter nosso dark theme e identidade, mas replicar fielmente a **organização visual** da KF:

### 1. Reestruturar layout: Banner → Cards agrupados

Em vez de separar banners e serviços, cada seção de categoria terá:
```text
┌─────────────────────────────────────────────────┐
│  BANNER DA CATEGORIA (imagem larga)             │
└─────────────────────────────────────────────────┘
┌──────────┐ ┌──────────┐ ┌──────────┐
│ [logo]   │ │ [logo]   │ │ [logo]   │
│ Nome     │ │ Nome     │ │ Nome     │
│ $2.5 Inst│ │ $24 48h  │ │ $18 5min │
└──────────┘ └──────────┘ └──────────┘

┌─────────────────────────────────────────────────┐
│  BANNER DA CATEGORIA 2                          │
└─────────────────────────────────────────────────┘
┌──────────┐ ┌──────────┐ ┌──────────┐
│ ...      │ │ ...      │ │ ...      │
└──────────┘ └──────────┘ └──────────┘
```

### 2. Cards estilo KF (horizontal, logo + info)
- Logo/avatar à esquerda (quadrado com bordas suaves)
- Nome do serviço (truncado)
- Preço em destaque (badge colorido)
- Tempo de entrega (badge separado)
- Fundo card levemente mais claro que o background

### 3. Agrupar serviços por `group_name` sob os banners
- Cada banner representa um grupo real de serviços do banco
- Os 3 primeiros serviços de cada grupo aparecem como cards abaixo
- Máximo 3 grupos/seções na landing

### 4. Seção "Bem-vindo" abaixo
- Headline + subtítulo + CTA
- Manter o estilo do hero atual mas reposicionar para baixo (como na KF)

### 5. Hero simplificado no topo
- Manter mais limpo, sem tanto conteúdo
- Foco no banner principal de destaque

## Arquivos modificados

| Arquivo | Alteração |
|---------|-----------|
| `src/components/landing/ServiceGrid.tsx` | Reestruturar para agrupar serviços por categoria com banner + cards |
| `src/components/landing/CategoryBanners.tsx` | Integrar dentro do ServiceGrid (banner + cards juntos) |
| `src/components/landing/HeroSection.tsx` | Simplificar para ser mais limpo |
| `src/components/landing/BenefitsSection.tsx` | Transformar em seção "Bem-vindo" estilo KF |
| `src/pages/Index.tsx` | Ajustar ordem dos componentes |

