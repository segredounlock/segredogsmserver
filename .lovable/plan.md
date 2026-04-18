
## Solução: Espelhar o topo na transição inferior da Hero

Você escolheu a Opção D — deixar a parte de baixo da Hero exatamente igual ao topo: só a linha "sabre de luz", sem nenhum glow vermelho na transição com a BenefitsSection.

## O que vou alterar

Arquivo único: `src/components/landing/HeroSection.tsx`

1. **Remover o glow vermelho radial** que hoje vaza pra cima/baixo (`radial-gradient ... hsl(0 85% 55% ...)`).
2. **Manter o glow roxo sutil** do canto direito (não causa o problema vermelho).
3. **Remover o fade preto inferior** (`h-20 bg-gradient-to-t from-background`) — ele cria uma "saia preta" antes do vermelho da próxima seção, que é justamente o que quebra o padrão do topo.
4. **Manter as duas linhas sabre de luz** (top e bottom) já existentes — elas viram o único elemento de transição, espelhadas.

Resultado: topo e base da Hero ficam visualmente idênticos — fundo preto limpo + linha sabre de luz fina. A transição pra BenefitsSection vermelha vira: preto → sabre → vermelho, sem manchas nem fades.

## Detalhes técnicos

```tsx
// REMOVER estas duas linhas:
<div className="absolute inset-0 bg-[radial-gradient(ellipse_120%_80%_at_10%_20%,hsl(0_85%_55%/0.12),transparent_55%)]" />
<div className="absolute bottom-0 inset-x-0 h-20 bg-gradient-to-t from-background to-transparent" />

// MANTER:
- Background image + overlay preto
- Glow roxo sutil do canto direito
- Sabre de luz no topo
- Sabre de luz embaixo
```
