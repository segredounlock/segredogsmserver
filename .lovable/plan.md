
User quer que a vinheta lateral fixa da página (`src/pages/Index.tsx`) tenha a mesma largura proporcional do banner de cima (PromoBannersCarousel / hero). Atualmente está `w-16 md:w-32`. O conteúdo principal usa `container` (max-width ~1280px centralizado), então a "borda" lateral fora do container no viewport de 1334px é bem estreita (~27px cada lado). Mas o usuário quer que o sombreado lateral cubra exatamente até onde o banner começa.

Olhando o hero: o banner ocupa o `container` (max-w padrão Tailwind). A vinheta deve ir da borda da viewport até a borda do container. Em telas grandes isso é dinâmico.

## Solução

Trocar `w-16 md:w-32` por uma largura calculada com `calc((100vw - 1280px) / 2)` com mínimo, para a sombra terminar exatamente onde o banner começa.

### Mudança em `src/pages/Index.tsx`

```tsx
<div 
  className="fixed inset-y-0 left-0 bg-gradient-to-r from-black/70 via-black/20 to-transparent pointer-events-none z-[5]" 
  style={{ width: 'max(4rem, calc((100vw - 1280px) / 2 + 2rem))' }}
/>
<div 
  className="fixed inset-y-0 right-0 bg-gradient-to-l from-black/70 via-black/20 to-transparent pointer-events-none z-[5]" 
  style={{ width: 'max(4rem, calc((100vw - 1280px) / 2 + 2rem))' }}
/>
```

- `1280px` = max-width do container Tailwind padrão
- `+ 2rem` = pequena sobreposição pra fade suave entrar levemente sobre o banner
- `max(4rem, ...)` = mínimo de 64px em telas pequenas (mobile)

Resultado: a sombra lateral cobre exatamente o espaço entre a borda da tela e o banner, em qualquer tamanho de viewport.
