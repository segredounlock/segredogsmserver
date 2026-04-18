
Usuário escolheu opção 3: desativar o fundo do hero e deixar só o gradiente escuro original.

## Mudança

**Arquivo:** `src/components/landing/HeroSection.tsx`

Remover a query do `heroBanner` e o `<div>` de background-image. Manter apenas o overlay escuro (`bg-background dark:bg-[#050208]`) e o gradiente radial roxo já existentes.

## Detalhes técnicos

- Remover `useQuery` do `heroBanner` e os imports `useQuery` / `supabase` se não forem mais usados no arquivo.
- Remover o bloco `{heroBanner?.image_url && (<div ... />)}`.
- Simplificar o overlay: trocar a expressão condicional por sempre `bg-background dark:bg-[#050208]`.
- Manter intactos: gradiente radial, fades laterais, fade inferior e as duas linhas vermelhas (top/bottom).
- O `PromoBannersCarousel` continua usando os banners do tipo `hero_carousel` normalmente — só o hero deixa de exibir imagem de fundo.

Resultado: hero volta ao visual escuro original, sem imagem de fundo, e o admin pode seguir cadastrando banners do tipo `hero_carousel` que aparecerão apenas no carrossel promocional abaixo.
