

## Plano: Adicionar glow sutil nas bordas dos cards de banner

### O que será feito
Adicionar um efeito de **brilho (glow) sutil** nas bordas dos cards de cada banner no `AdminBanners`, usando `box-shadow` com a cor do acento do banner.

### Mudanças

**Arquivo: `src/components/admin/AdminBanners.tsx`**

1. Atualizar o `colorMap` para incluir um valor `glow` com box-shadow para cada cor:
   - yellow: `shadow-[0_0_15px_rgba(234,179,8,0.15)]`
   - cyan: `shadow-[0_0_15px_rgba(34,211,238,0.15)]`
   - green: `shadow-[0_0_15px_rgba(16,185,129,0.15)]`
   - red: `shadow-[0_0_15px_rgba(248,113,113,0.15)]`
   - purple: `shadow-[0_0_15px_rgba(167,139,250,0.15)]`

2. Aplicar o glow no `<Card>` principal de cada banner (o card colapsável) e também nos cards de **pré-visualização**, usando a classe `glow` do `colorMap` correspondente à cor selecionada.

### Resultado
Cada card de banner terá um brilho sutil ao redor da borda, na cor do acento escolhido, criando um efeito visual premium sem ser exagerado.

