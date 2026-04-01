# 📖 Documentação do Sistema - Scarlet Nexus
_Exportado em 01/04/2026 às 05:54:14_

---

## Identidade Visual

### Paleta de Cores (HSL)

Token | HSL | Uso
--- | --- | ---
primary | 0 85% 55% | Vermelho principal, CTAs
accent | 0 75% 45% | Vermelho secundário, hover
background | 0 0% 4% | Fundo principal
card | 0 0% 7% | Cards e containers
secondary | 0 0% 12% | Elementos secundários
muted | 0 0% 15% | Textos desabilitados
border | 0 0% 18% | Bordas e divisores
foreground | 0 0% 95% | Texto principal
success | 142 76% 36% | Sucesso
warning | 38 92% 50% | Alertas
destructive | 0 84% 60% | Erros


### Gradientes

```
--gradient-primary: linear-gradient(135deg, hsl(0 85% 55%) 0%, hsl(0 75% 40%) 100%);
--gradient-dark: linear-gradient(180deg, hsl(0 0% 7%) 0%, hsl(0 0% 4%) 100%);
--gradient-card: linear-gradient(145deg, hsl(0 0% 10%) 0%, hsl(0 0% 6%) 100%);
```

### Sombras

```
--shadow-glow: 0 0 30px -5px hsl(0 85% 55% / 0.4);
--shadow-card: 0 4px 20px -2px hsl(0 0% 0% / 0.5);
```

### Tema
⚫ Apenas Dark Mode — Não há modo claro🔴 Preto + Vermelho — Identidade visual consistente✨ Glassmorphism — Efeitos de blur e transparência
---

## Tipografia

Tipo | Fonte | Uso
--- | --- | ---
Sans (body) | Inter | Textos gerais, parágrafos, labels
Display | Space Grotesk | Títulos, headings, destaques


```
// Título principal
<h1 className="font-display text-4xl font-bold">

// Texto comum
<p className="font-sans text-base">

// Texto com gradiente
<span className="text-gradient">
```

---

## Animações & Transições

### Container com Stagger

```
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } }
};

<motion.div variants={containerVariants} initial="hidden" animate="visible">
  {items.map((item) => (
    <motion.div key={item.id} variants={itemVariants}>
      {/* conteúdo */}
    </motion.div>
  ))}
</motion.div>
```

### Efeitos de Hover

```
<motion.div
  whileHover={{ scale: 1.02 }}
  whileTap={{ scale: 0.98 }}
  className="hover-glow hover-scale"
/>
```

### Animações Tailwind
`animate-pulse-glow` — Pulsação com glow vermelho`animate-slide-up` — Entrada de baixo para cima`animate-fade-in` — Fade in suave`animate-shimmer` — Efeito shimmer para loading
---

## Efeitos do Menu & Ícones Flutuantes

### Ícone Flutuante com Glow

```
// Cada ícone do menu tem animação de flutuação contínua
<motion.div
  whileHover={{ scale: 1.2, rotate: [0, -10, 10, 0] }}
  whileTap={{ scale: 0.9 }}
  animate={{ y: [0, -3, 0] }}
  transition={{
    y: { duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: index * 0.15 },
    type: "spring", stiffness: 400, damping: 15
  }}
  style={!isActive ? {
    filter: `drop-shadow(0 0 4px ${getGlowColor(link.color)})`
  } : {}}
>
  <link.icon className={cn("w-5 h-5", !isActive && link.color)} />
</motion.div>
```

### Função getGlowColor

```
function getGlowColor(color?: string): string {
  if (!color) return 'rgba(148,163,184,0.3)';
  const map: Record<string, string> = {
    emerald: 'rgba(16,185,129,0.5)',
    blue: 'rgba(96,165,250,0.5)',
    yellow: 'rgba(250,204,21,0.5)',
    violet: 'rgba(139,92,246,0.5)',
    cyan: 'rgba(34,211,238,0.5)',
    red: 'rgba(239,68,68,0.5)',
    orange: 'rgba(251,146,60,0.5)',
    amber: 'rgba(251,191,36,0.5)',
    purple: 'rgba(168,85,247,0.5)',
    pink: 'rgba(236,72,153,0.5)',
    sky: 'rgba(56,189,248,0.5)',
    indigo: 'rgba(99,102,241,0.5)',
    teal: 'rgba(20,184,166,0.5)',
  };
  const key = Object.keys(map).find(k => color.includes(k));
  return key ? map[key] : 'rgba(148,163,184,0.3)';
}
```

### Label com Highlight (Bate-Papo)

```
// Efeito de texto brilhante pulsante
<motion.span
  className="font-extrabold text-blue-400"
  animate={{
    textShadow: [
      "0 0 3px rgba(96,165,250,0.5)",
      "0 0 5px rgba(96,165,250,0.7), 0 0 10px rgba(96,165,250,0.4)",
      "0 0 3px rgba(96,165,250,0.5)",
    ],
  }}
  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
>
  {link.label}
</motion.span>

// Bolinha pulsante ao lado
<motion.span className="relative flex h-2 w-2"
  animate={{ scale: [1, 1.3, 1] }}
  transition={{ duration: 1.5, repeat: Infinity }}
>
  <span className="animate-ping absolute h-full w-full rounded-full bg-blue-400 opacity-75" />
  <span className="relative rounded-full h-2 w-2 bg-blue-400" />
</motion.span>
```

### Entrada Staggered dos Links

```
// Cada link entra com delay progressivo
<motion.div
  initial={{ opacity: 0, x: -20 }}
  animate={{ opacity: 1, x: 0 }}
  transition={{ delay: index * 0.05 }}
>
  <NavLink ... />
</motion.div>
```

---

## Stack de Componentes

### UI Kit
Primitivos: Radix UIComponentes: shadcn/uiÍcones: Lucide ReactToasts: SonnerCharts: Recharts
### State Management
Server State: TanStack QueryAuth State: React ContextLocal State: useState/useReducer
### Variantes de Botão

```
<Button variant="hero">Ação Principal</Button>    // gradiente vermelho + glow
<Button variant="glass">Ação Secundária</Button>  // glassmorphism
<Button variant="default">Botão Normal</Button>   // padrão
```

---

## Arquitetura de Pastas

```
src/
├── components/
│   ├── ui/              # Componentes shadcn/ui
│   ├── skeletons/       # Estados de loading
│   ├── admin/           # Componentes do admin
│   ├── mobile/          # Componentes mobile-specific
│   ├── animated/        # Ícones e elementos animados
│   ├── landing/         # Componentes da landing page
│   ├── layout/          # Layouts (DashboardLayout, etc)
│   ├── auth/            # Login, Register, ProtectedRoute
│   ├── profile/         # Componentes de perfil
│   ├── support/         # Chat de suporte
│   └── notifications/   # Notificações em tempo real
├── hooks/               # Custom hooks
├── pages/
│   ├── admin/           # Páginas do painel admin
│   └── client/          # Páginas do cliente
├── contexts/            # React Contexts (Auth, Notifications)
├── lib/                 # Utilitários (utils, validators)
└── integrations/        # Supabase client e types
```

---

## Padrões de Código

### TypeScript

```
// ✅ Interfaces para props
interface ComponentProps {
  title: string;
  isActive?: boolean;
  onAction: () => void;
}

// ✅ Tipos explícitos
const [items, setItems] = useState<Product[]>([]);

// ✅ Enums do Supabase
type OrderStatus = Database["public"]["Enums"]["order_status"];
```

### Imports

```
// ✅ Usar alias @/
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

// ❌ Evitar imports relativos longos
import { Button } from "../../../components/ui/button";
```

### Queries com TanStack

```
const { data, isLoading } = useQuery({
  queryKey: ['products', categoryId],
  queryFn: async () => {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('category_id', categoryId);
    if (error) throw error;
    return data;
  }
});
```

---

## Localização

Idioma | Português Brasileiro (pt-BR)
Moeda | Real (R$)
Formato de Data | DD/MM/YYYY
Fuso Horário | America/Sao_Paulo


```
// Moeda
const formatCurrency = (value: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

// Data
const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('pt-BR');

// Data e hora
const formatDateTime = (date: string) =>
  new Date(date).toLocaleString('pt-BR');
```

---

## Checklist para Novos Componentes
Usar cores do design system (nunca hex/rgb direto)Adicionar animações Framer Motion onde apropriadoImplementar skeleton loadingResponsivo (mobile-first)Textos em portuguêsTypeScript com tipos explícitosUsar imports com alias @/
### Notas Adicionais
Evitar modo claro — O projeto é exclusivamente dark modePriorizar vermelho — É a cor de destaque principalAnimações sutis — Não exagerar, manter elegânciaPerformance — Usar lazy loading quando apropriadoAcessibilidade — Manter contraste adequado
---

## Ranking — Efeitos Visuais Completos

O sistema de ranking possui efeitos únicos para cada posição do pódio (1º, 2º, 3º), com partículas animadas, glows e badges temáticos. Usado em `TopRankingPodium` (dashboard) e `ClientRanking` (página completa).

### 🥇 1º Lugar — Coroa Dourada Flutuante
Coroa SVG preenchida (`Crown fill="currentColor"`) com stroke animado via `strokeDashoffset`Gradiente linear no stroke: ouro → branco → ouro6 partículas brilhantes orbitando em 360° com delays staggeredGlow radial pulsante: `scale [1.2 → 1.4 → 1.2]`Flutuação: `y: [0, -4, 0]` + rotação suave `rotate: [0, -3, 3, 0]`
```
// GoldFloatingCrown — Coroa flutuante 1º lugar
<motion.div
  animate={{ y: [0, -4, 0], rotate: [0, -3, 3, 0] }}
  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
>
  {/* 6 partículas orbitando */}
  {[...Array(6)].map((_, i) => (
    <motion.div
      key={i}
      className="absolute"
      style={{ top: "50%", left: "50%" }}
      animate={{
        x: [0, Math.cos((i * 60 * Math.PI) / 180) * 28],
        y: [0, Math.sin((i * 60 * Math.PI) / 180) * 28],
        scale: [0, 1, 0],
        opacity: [0, 1, 0],
      }}
      transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.25 }}
    >
      <div className="w-1.5 h-1.5 bg-yellow-200 rounded-full
        shadow-[0_0_3px_1px_rgba(253,224,71,0.4)]" />
    </motion.div>
  ))}

  {/* Glow radial pulsante */}
  <motion.div
    style={{ background: "radial-gradient(circle, rgba(251,191,36,0.2) 0%, transparent 65%)" }}
    animate={{ scale: [1.2, 1.4, 1.2] }}
    transition={{ duration: 2, repeat: Infinity }}
  />

  {/* Coroa preenchida + stroke animado com gradiente */}
  <Crown fill="currentColor" className="text-yellow-400" strokeWidth={0} />
  <svg viewBox="0 0 24 24">
    <defs>
      <linearGradient id="crownGradient" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#fde047" />
        <stop offset="50%" stopColor="#ffffff" />
        <stop offset="100%" stopColor="#fbbf24" />
      </linearGradient>
    </defs>
    <motion.path
      d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87..."
      fill="none"
      stroke="url(#crownGradient)"
      strokeWidth={1.5}
      initial={{ strokeDasharray: 100, strokeDashoffset: 100 }}
      animate={{ strokeDashoffset: -100 }}
      transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
    />
  </svg>
</motion.div>
```

### 🥈 2º Lugar — Badge Prata com Cristais de Gelo
5 partículas de cristal de gelo subindo com rotação (`rotate: [0, 180]`)Cristais: quadrados rotacionados 45° com gradiente `from-white to-blue-200`Anel de glow gelado: radial gradient azulado com blur e pulsaçãoShimmer wave horizontal no badge: `x: ["-100%", "200%"]`Ícone Medal com pulso de brilho: `brightness [1 → 1.3 → 1]`
```
// SilverIceBadge — Badge prata 2º lugar
<motion.div
  animate={{ y: [0, -2, 0], rotate: [0, 2, -2, 0] }}
  transition={{ duration: 3, repeat: Infinity }}
>
  {/* Cristais de gelo subindo */}
  {[...Array(5)].map((_, i) => (
    <motion.div
      animate={{
        y: [0, -25], x: [(i - 2) * 4, (i - 2) * 6],
        opacity: [0, 1, 0], scale: [0.5, 1, 0.3], rotate: [0, 180],
      }}
      transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.4 }}
    >
      <div className="w-1.5 h-1.5 bg-gradient-to-br from-white to-blue-200
        rotate-45 shadow-[0_0_6px_2px_rgba(200,220,255,0.7)]" />
    </motion.div>
  ))}

  {/* Anel gelado com blur */}
  <motion.div
    style={{ background: "radial-gradient(circle, rgba(200,220,255,0.4) 0%, transparent 70%)",
      filter: "blur(3px)" }}
    animate={{ scale: [1, 1.5, 1], opacity: [0.6, 0.3, 0.6] }}
    transition={{ duration: 2.5, repeat: Infinity }}
  />

  {/* Badge com shimmer wave */}
  <div className="bg-gradient-to-r from-gray-300 to-slate-400 rounded-full">
    <motion.div
      style={{ background: "linear-gradient(135deg, transparent 30%,
        rgba(255,255,255,0.6) 50%, transparent 70%)" }}
      animate={{ x: ["-100%", "200%"] }}
      transition={{ duration: 2, repeat: Infinity, repeatDelay: 0.5 }}
    />
    <Medal className="drop-shadow-[0_0_4px_rgba(200,220,255,0.8)]" />
  </div>
</motion.div>
```

### 🥉 3º Lugar — Badge Bronze com Fogo e Brasas
6 partículas de brasas subindo com movimento lateral alternadoBrasas: gradiente vertical `from-orange-600 via-yellow-400 to-yellow-200`Glow de fogo irregular: `scale [1, 1.3, 1.1, 1.4, 1]` simulando chamaFlame overlay no badge com opacidade oscilanteÍcone com tremor de calor: scale + rotate combinados
```
// BronzeFireBadge — Badge bronze 3º lugar
<motion.div
  animate={{ y: [0, -2, 0] }}
  transition={{ duration: 1.5, repeat: Infinity }}
>
  {/* Brasas subindo */}
  {[...Array(6)].map((_, i) => (
    <motion.div
      style={{ top: "60%", left: `${40 + (i % 3) * 10}%` }}
      animate={{
        y: [0, -30 - i * 5], x: [0, i % 2 === 0 ? 8 : -8],
        opacity: [0, 1, 0], scale: [0.8, 1.2, 0],
      }}
      transition={{ duration: 1.5 + i * 0.2, repeat: Infinity, delay: i * 0.25 }}
    >
      <div className="w-1 h-1 rounded-full bg-gradient-to-t
        from-orange-600 via-yellow-400 to-yellow-200
        shadow-[0_0_4px_2px_rgba(255,150,50,0.8)]" />
    </motion.div>
  ))}

  {/* Glow de fogo pulsante irregular */}
  <motion.div
    style={{ background: "radial-gradient(circle, rgba(255,120,50,0.5) 0%, transparent 65%)",
      filter: "blur(4px)" }}
    animate={{
      scale: [1, 1.3, 1.1, 1.4, 1],
      opacity: [0.7, 0.4, 0.6, 0.3, 0.7],
    }}
    transition={{ duration: 1.5, repeat: Infinity }}
  />

  {/* Badge com flame overlay */}
  <div className="bg-gradient-to-r from-orange-600 to-amber-700 rounded-full">
    <motion.div
      style={{ background: "linear-gradient(0deg, rgba(255,100,0,0.4) 0%,
        transparent 50%, rgba(255,200,100,0.3) 100%)" }}
      animate={{ opacity: [0.3, 0.7, 0.4, 0.8, 0.3] }}
      transition={{ duration: 0.8, repeat: Infinity }}
    />
    {/* Ícone com tremor de calor */}
    <motion.div
      animate={{ scale: [1, 1.1, 1.05, 1.12, 1], rotate: [0, -3, 3, -2, 0] }}
      transition={{ duration: 1.2, repeat: Infinity }}
    >
      <Medal className="drop-shadow-[0_0_6px_rgba(255,120,50,0.9)]" />
    </motion.div>
  </div>
</motion.div>
```

### 👑 Título "Top Rei da GG" — Texto Dourado com Shine
Texto base com gradiente dourado: `from-yellow-400 via-amber-500 to-yellow-600`Efeito de brilho deslizante sobre as letras usando `bg-clip-text`Background sweep: `backgroundPosition ['200% center' → '-200% center']`Troféu ao lado com rotação oscilante e glow dourado
```
// Título com shine sweep
<h2 className="relative text-2xl md:text-3xl font-bold overflow-hidden">
  {/* Texto dourado base */}
  <span className="text-transparent bg-clip-text
    bg-gradient-to-r from-yellow-400 via-amber-500 to-yellow-600">
    Top Rei da GG
  </span>

  {/* Shine deslizante sobre as letras */}
  <motion.span
    className="absolute inset-0 text-transparent bg-clip-text pointer-events-none"
    style={{
      backgroundImage: 'linear-gradient(90deg, transparent 0%, transparent 35%,
        rgba(255,255,255,0.9) 50%, transparent 65%, transparent 100%)',
      backgroundSize: '200% 100%',
      WebkitBackgroundClip: 'text',
    }}
    animate={{ backgroundPosition: ['200% center', '-200% center'] }}
    transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 3 }}
  >
    Top Rei da GG
  </motion.span>
</h2>
```

### 🏆 Botão "Ranking" com Glow Pulsante

```
// Botão com glow atrás pulsante + indicador ping
<div className="relative">
  <motion.div
    className="absolute inset-0 rounded-full
      bg-gradient-to-r from-yellow-500/40 to-amber-500/40 blur-lg"
    animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0.8, 0.5] }}
    transition={{ duration: 2, repeat: Infinity }}
  />
  <Button className="bg-gradient-to-r from-yellow-500 to-amber-500
    hover:from-yellow-600 hover:to-amber-600 text-black font-bold rounded-full">
    <Trophy className="w-4 h-4 mr-2" />
    Ranking
    <span className="relative ml-2 flex h-2.5 w-2.5">
      <span className="animate-ping absolute h-full w-full rounded-full
        bg-green-400 opacity-75" />
      <span className="relative rounded-full h-2.5 w-2.5 bg-green-500" />
    </span>
  </Button>
</div>
```

### 📋 Pódio — Layout e Animação de Entrada
Ordem visual: `[2º, 1º, 3º]` — centro elevadoEntrada spring staggered: `delay: index * 0.15`Avatar do 1º lugar maior (`w-32 h-32`) com box-shadow douradoHover scale: `whileHover scale: 1.08`Ring colorido por posição: amarelo, cinza, laranja
```
// Configuração do pódio
const podiumOrder = [topUsers[1], topUsers[0], topUsers[2]]; // [2º, 1º, 3º]

const getPodiumConfig = (displayIndex: number) => {
  switch (displayIndex) {
    case 0: return { position: 2, size: "w-24 h-24", ringColor: "ring-gray-300/60" };
    case 1: return { position: 1, size: "w-32 h-32", ringColor: "ring-yellow-500/70" };
    case 2: return { position: 3, size: "w-24 h-24", ringColor: "ring-orange-600/60" };
  }
};

// Entrada com spring stagger
<motion.div
  initial={{ opacity: 0, y: 30, scale: 0.8 }}
  animate={{ opacity: 1, y: 0, scale: 1 }}
  transition={{
    delay: displayIndex * 0.15,
    type: "spring", stiffness: 200, damping: 20,
  }}
/>
```

### ⭐ Flash/Estrela nos Avatares Top 3 (Lista)

```
// Efeito de flash em cruz nos avatares do top 3
<motion.div
  animate={{ opacity: [0, 0.9, 0], scale: [0.3, 1, 0.3] }}
  transition={{ duration: 2, repeat: Infinity, delay: index * 0.7 }}
>
  {/* Linha vertical */}
  <div style={{
    background: index === 0
      ? "linear-gradient(transparent, rgba(255,215,0,0.9), transparent)"
      : index === 1
      ? "linear-gradient(transparent, rgba(220,220,230,0.9), transparent)"
      : "linear-gradient(transparent, rgba(215,145,60,0.9), transparent)",
  }} />
  {/* Linha horizontal */}
  {/* Centro brilhante */}
</motion.div>
```

### 📊 Lista de Ranking — Estilos por Posição

```
// Estilos das linhas do ranking
const rowStyles = [
  "bg-gradient-to-r from-yellow-500/15 to-transparent border-l-2 border-l-yellow-500",  // 1º
  "bg-gradient-to-r from-gray-400/10 to-transparent border-l-2 border-l-gray-400",       // 2º
  "bg-gradient-to-r from-amber-600/10 to-transparent border-l-2 border-l-amber-600",     // 3º
];

// Destaque "Você" para o usuário logado
{isMe && !isTopThree ? "bg-primary/5 border-l-2 border-l-primary" : ""}
{isMe && isTopThree ? "ring-1 ring-inset ring-primary/40" : ""}

// Stagger na lista completa
<motion.div
  initial="hidden" animate="visible"
  variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.04 } } }}
>
  {ranking.map((user, index) => (
    <motion.div
      variants={{ hidden: { opacity: 0, x: -16 }, visible: { opacity: 1, x: 0 } }}
    />
  ))}
</motion.div>
```

### 🔄 Variantes ClientRanking vs TopRankingPodium

A página `ClientRanking` usa versões menores e otimizadas dos mesmos badges, com diferenças importantes:

Detalhe | TopRankingPodium | ClientRanking
--- | --- | ---
Tamanho da coroa | 48×48px | 22×22px
Partículas ouro | 6 (60°) | 4 (90°), raio 14px
Posição badge prata/bronze | top-right (-top-1 -right-1) | top-left (top: -4px, left: -4px)
Badge size | w-9 h-9 | w-6 h-6
Avatar top 3 | w-32/w-24 (pódio) | h-14 w-14 (lista)
Avatar outros | — | h-11 w-11
Gradient ID SVG | crownGradient | crownGradientRanking (evita conflito)


### 🏆 Troféu Header com Ghost Glow (ClientRanking)

```
// Troféu com camada "ghost" blur atrás para glow suave
<motion.div
  animate={{ y: [0, -3, 0], rotate: [0, -5, 5, 0] }}
  transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 2, ease: "easeInOut" }}
  className="relative"
>
  <Trophy className="w-8 h-8 text-yellow-500 drop-shadow-[0_0_8px_rgba(234,179,8,0.4)]" />
  {/* Ghost glow pulsante atrás */}
  <motion.div
    className="absolute inset-0"
    animate={{ opacity: [0.2, 0.6, 0.2] }}
    transition={{ duration: 2, repeat: Infinity }}
  >
    <Trophy className="w-8 h-8 text-yellow-300 blur-[2px]" />
  </motion.div>
</motion.div>
```

### ⭐ Flash Completo nos Top 3 (com centro brilhante)

```
// Flash em cruz com 3 camadas: vertical + horizontal + centro
<motion.div
  className="absolute pointer-events-none"
  style={{ top: -3, right: -3, width: 8, height: 8 }}
  animate={{ opacity: [0, 0.9, 0], scale: [0.3, 1, 0.3] }}
  transition={{ duration: 2, repeat: Infinity, delay: index * 0.7 }}
>
  {/* Linha vertical */}
  <div
    className="absolute left-1/2 top-0 -translate-x-1/2 w-[1px] h-full rounded-full"
    style={{
      background: index === 0
        ? "linear-gradient(transparent, rgba(255,215,0,0.9), transparent)"
        : index === 1
        ? "linear-gradient(transparent, rgba(220,220,230,0.9), transparent)"
        : "linear-gradient(transparent, rgba(215,145,60,0.9), transparent)",
    }}
  />
  {/* Linha horizontal */}
  <div
    className="absolute top-1/2 left-0 -translate-y-1/2 h-[1px] w-full rounded-full"
    style={{
      background: /* mesmas cores acima por posição */
    }}
  />
  {/* Centro brilhante com boxShadow colorido */}
  <div
    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-1 rounded-full"
    style={{
      background: index === 0 ? "rgba(255,225,50,1)"
        : index === 1 ? "rgba(230,230,240,1)"
        : "rgba(225,160,70,1)",
      boxShadow: index === 0 ? "0 0 4px 1px rgba(255,215,0,0.5)"
        : index === 1 ? "0 0 4px 1px rgba(220,220,230,0.5)"
        : "0 0 4px 1px rgba(215,145,60,0.5)",
    }}
  />
</motion.div>
```

### 🔢 Position Badge e Labels

```
// Número de posição para usuários fora do top 3
{!isTopThree && (
  <span className="absolute -top-1.5 -left-1.5 flex items-center justify-center
    rounded-full text-[10px] font-bold leading-none h-4 w-4
    bg-secondary text-muted-foreground border border-border">
    {index + 1}
  </span>
)}

// Labels descritivos para top 3
{isTopThree && (
  <p className="text-xs text-muted-foreground">
    {index === 0 ? "Campeão" : index === 1 ? "Vice" : "3º Lugar"}
  </p>
)}

// Badge "Você" inline
{isMe && (
  <span className="shrink-0 text-[10px] px-1.5 py-0.5 rounded-full
    bg-primary/20 text-primary font-semibold">
    Você
  </span>
)}

// Compras com tamanho diferenciado
<p className={`font-bold text-primary ${isTopThree ? "text-xl" : "text-lg"}`}>
  {user.total_purchases}
</p>
<p className="text-[10px] text-muted-foreground uppercase tracking-wider">
  compras
</p>
```

### 🔴 Card com Header Gradiente

```
// Card do ranking com header estilizado
<Card className="border-border overflow-hidden">
  <CardHeader className="bg-gradient-to-r from-primary/10 to-accent/10">
    <CardTitle className="flex items-center gap-2">
      <Trophy className="w-5 h-5 text-primary" />
      Top 20 Compradores
    </CardTitle>
  </CardHeader>
  <CardContent className="p-0">
    {/* Lista sem padding interno */}
  </CardContent>
</Card>
```

### 📡 Realtime Updates

```
// Canal realtime para atualizar ranking automaticamente
useEffect(() => {
  fetchRanking();
  const channel = supabase
    .channel("ranking-updates")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "profiles" },
      () => fetchRanking()
    )
    .subscribe();
  return () => { supabase.removeChannel(channel); };
}, []);
```

### 🎯 Posição do Usuário (ClientRanking)

```
// Badge de posição no header
{myPosition && (
  <motion.div
    initial={{ scale: 0.9, opacity: 0 }}
    animate={{ scale: 1, opacity: 1 }}
    className="flex items-center gap-2 px-4 py-2 rounded-lg
      bg-primary/10 border border-primary/20"
  >
    <Star className="w-4 h-4 text-primary" />
    <span className="text-sm">
      Sua posição: <strong className="text-primary">#{myPosition}</strong>
    </span>
  </motion.div>
)}
```

### ⚡ Performance & Otimização
`contain: 'layout style'` — Isolamento de layout para evitar reflows`willChange: "transform"` — GPU acceleration nas coroas`overflow: 'visible'` — Para partículas não serem cortadasRealtime via Supabase channel (`ranking-updates`) para atualização automáticaSkeleton loading com `RankingItemSkeleton` durante carregamento`ContentTransition` — Componente wrapper para transição loading → conteúdoIDs únicos nos SVG gradients (`crownGradient` vs `crownGradientRanking`) para evitar conflitos quando ambos estão na mesma páginaAvatar sizing: top 3 usa `h-14 w-14`, demais `h-11 w-11` na lista
---

## Mercado VIP — Estrutura Completa

O Mercado VIP (`ClientMarketplace`) é a loja de conteúdos digitais com sistema de destaques, filtros, categorias e compra via saldo.

### 🏗️ Arquitetura
Tabela: `marketplace_products` (título, preço, desconto, estoque, sort_order, is_featured, purchase_enabled, reseller_alert)Tabela: `marketplace_purchases` (user_id, product_id, amount)Realtime via channel `marketplace-products` para atualizações automáticasEnriquecimento com dados do autor (avatar + username) via `profiles`
### 👑 Header com Coroa Animada

```
// Coroa flutuante + glow pulsante no header
<motion.div
  animate={{ y: [0, -4, 0], rotate: [0, 5, -5, 0] }}
  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
  className="relative"
>
  <Crown className="w-9 h-9 text-yellow-500 drop-shadow-[0_0_12px_rgba(234,179,8,0.5)]" />
  <motion.div
    className="absolute inset-0"
    animate={{ opacity: [0.2, 0.7, 0.2] }}
    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
  >
    <Crown className="w-9 h-9 text-yellow-300 blur-[3px]" />
  </motion.div>
</motion.div>
```

### 🔥 Efeito Chama de Vendas

Ícone de fogo com animação multi-property: posição, escala, rotação e drop-shadow dinâmico.

```
// Chama animada com glow progressivo
<motion.div
  animate={{ 
    y: [0, -1.5, 0],
    scale: [1, 1.3, 1],
    rotate: [-3, 3, -3],
    filter: [
      "drop-shadow(0 0 2px rgba(255,120,0,0.5))",
      "drop-shadow(0 0 8px rgba(255,60,0,0.9))",
      "drop-shadow(0 0 2px rgba(255,120,0,0.5))"
    ],
  }}
  transition={{ duration: 0.7, repeat: Infinity, ease: "easeInOut" }}
>
  <Flame className="w-3 h-3" />
</motion.div>

// Container com boxShadow pulsante
<motion.div 
  className="bg-black/60 backdrop-blur-sm rounded-full px-2 py-0.5"
  animate={{
    boxShadow: [
      "0 0 4px rgba(255,120,0,0.3)",
      "0 0 12px rgba(255,80,0,0.6)",
      "0 0 4px rgba(255,120,0,0.3)"
    ],
  }}
  transition={{ duration: 1.2, repeat: Infinity }}
/>
```

### 💚 Label GRÁTIS Pulsante

```
<motion.span
  className="text-lg font-bold text-green-500 px-2 py-0.5 rounded-full bg-green-500/15"
  animate={{ opacity: [1, 0.4, 1] }}
  transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
>
  GRÁTIS
</motion.span>
```

### 📦 Categorias e Filtros

```
const CATEGORIES = [
  { value: "all", label: "Todos", icon: "🏪" },
  { value: "metodo", label: "Métodos", icon: "🔥" },
  { value: "tutorial", label: "Tutoriais", icon: "📚" },
  { value: "mentoria", label: "Mentorias", icon: "🎓" },
  { value: "arquivo", label: "Arquivos", icon: "📁" },
  { value: "pack", label: "Packs", icon: "📦" },
  { value: "vip", label: "VIP", icon: "👑" },
];

type SortMode = "featured" | "newest" | "cheapest" | "expensive" | "popular";
// "featured" mantém sort_order do banco (padrão)
```

### ⭐ Seção de Destaques
Exibe até 6 produtos com `is_featured: true`Ordenação: `sort_order ASC` do banco (sem reordenação no frontend)Prioriza produtos com imagemCards horizontais com imagem 80×80px + infoSelo "Novo" (48h): `Date.now() - created_at < 48h`Produtos em destaque também aparecem na grid geral (sem deduplicação)
### 🛒 Fluxo de Compra

```
// 1. Verifica saldo do usuário
if (profile.balance < finalPrice) { toast.error("Saldo insuficiente"); return; }

// 2. Verifica estoque
if (product.stock !== null && product.stock <= 0) { toast.error("Esgotado"); return; }

// 3. Debita saldo
await supabase.from("profiles").update({ balance: newBalance, total_purchases: +1 });

// 4. Registra compra
await supabase.from("marketplace_purchases").insert({ user_id, product_id, amount });

// 5. Registra transação
await supabase.from("transactions").insert({ type: "purchase", amount: -finalPrice });

// 6. Atualiza sold_count e stock no produto
await supabase.from("marketplace_products").update({ sold_count: +1, stock: -1 });

// 7. Redireciona para Mochila
navigate("/dashboard/backpack");
```

### 🎨 Cards do Grid
Grid responsivo: `grid-cols-2 md:grid-cols-3 lg:grid-cols-4`Imagem com `ProductImageFrame` (h-40)Hover: `whileHover={{ y: -4 }}` + border-primary/40Featured ring: `ring-1 ring-yellow-500/30`Purchased border: `border-emerald-500/20`Badges: Novo (green), Destaque (yellow), Desconto (red), Comprado (emerald)Overlay "ESGOTADO": `bg-black/60` com texto boldStagger: `staggerChildren: 0.03`AnimatePresence com `mode="popLayout"` para transições suaves
### 📋 Reseller Alert

Campo `reseller_alert` exibe aviso amarelo com borda pulsante antes da compra:

```
// Reseller Alert com borda pulsante
<motion.div className="border border-amber-500/40 bg-amber-500/10 p-3 rounded-xl">
  <motion.div
    className="absolute inset-0 rounded-xl border-2 border-amber-400/50"
    animate={{ opacity: [0.2, 0.85, 0.2] }}
    transition={{ duration: 1.5, repeat: Infinity }}
  />
  <motion.span
    animate={{ opacity: [1, 0.4, 1] }}
    transition={{ duration: 1, repeat: Infinity }}
    className="text-amber-400"
  >⚠</motion.span>
  <p className="text-[11px] text-amber-200/90">{viewProduct.reseller_alert}</p>
</motion.div>
```

### 👁️ Modal de Preview do Produto
Estrela animada para featured: `scale: [1, 1.3, 1], rotate: [0, 15, -15, 0]` + drop-shadow douradoImagem clicável → abre Lightbox (zoom)Avatar do autor (6×6) + "Criado por" usernameTags como `Badge variant="secondary"`Preço grande (text-2xl) com GRÁTIS pulsanteChama de vendas no modal (mesma animação do grid)Botões condicionais: "Comprar Agora" / "Acessar na Mochila" (emerald) / "Compra indisponível" (disabled)
### 🖼️ Image Lightbox

```
// Lightbox com AnimatePresence
<motion.div
  className="fixed inset-0 bg-black/90 z-[9998]"
  onClick={() => setViewingImage(null)}
/>
<motion.div
  initial={{ opacity: 0, scale: 0.85 }}
  animate={{ opacity: 1, scale: 1 }}
  exit={{ opacity: 0, scale: 0.85 }}
  transition={{ type: "spring", damping: 25, stiffness: 300 }}
  className="fixed inset-0 z-[9999] flex items-center justify-center"
>
  <motion.img
    src={viewingImage}
    className="rounded-2xl max-w-[92vw] max-h-[85vh] object-contain shadow-2xl shadow-black/50"
    layoutId={`product-image-${viewingImage}`}
  />
</motion.div>
```

### 📄 Content Viewer Modal
Modal separado do preview com `max-w-2xl max-h-[85vh]`Ícone Lock verde no títuloConteúdo via `ReactMarkdown` com `prose prose-sm dark:prose-invert`Fallback: "Conteúdo sendo preparado..." com ícone Lock grande
### 📊 Stats Bar (Header)

```
// 4 métricas no header com entrada staggered
const stats = useMemo(() => ({
  totalProducts: products.length,
  totalSales: products.reduce((sum, p) => sum + p.sold_count, 0),
  categoriesCount: new Set(products.map(p => p.category)).size,
  featuredCount: products.filter(p => p.is_featured).length,
}), [products]);

// Grid 4 colunas com delay progressivo
{[
  { label: "Produtos", icon: Package, color: "text-primary" },
  { label: "Vendas", icon: TrendingUp, color: "text-emerald-500" },
  { label: "Categorias", icon: Zap, color: "text-yellow-500" },
  { label: "Comprados", icon: Heart, color: "text-pink-500" },
].map((stat, i) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: i * 0.1 }}
    className="bg-background/50 border border-border/50 rounded-xl p-3"
  />
))}
```

### 🔀 Tab Switcher
`viewTab: "all" | "purchased"`"Todos" com ícone Package + contagem total"Comprados" com ícone CheckCircle2 + contagem de comprasFiltra `purchases.includes(p.id)` na tab "purchased"
### 🖼️ ProductImageFrame — Moldura Decorativa

Componente reutilizável (`components/marketplace/ProductImageFrame`) que envolve imagens com moldura SVG, glow lines e watermark.

```
// Estrutura da moldura
<div className="relative bg-muted overflow-hidden">
  {/* Imagem com hover zoom */}
  <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />

  {/* Fallback sem imagem: logo GG com gradiente */}
  <div className="bg-gradient-to-br from-primary/10 to-accent/10">
    <img src={logoGG} className="w-12 h-12 opacity-20" />
  </div>

  {/* 4 Cantos SVG com linearGradient de primary → transparent */}
  <svg className="absolute top-0 left-0 w-8 h-8">
    <path d="M0 0 L32 0 L28 4 L4 4 L4 28 L0 32 Z" fill="url(#corner-gradient)" opacity="0.7" />
    <linearGradient id="corner-gradient">
      <stop offset="0%" stopColor="hsl(var(--primary))" />
      <stop offset="100%" stopColor="transparent" />
    </linearGradient>
  </svg>
  // ... repete para top-right, bottom-left, bottom-right com IDs únicos

  {/* Linhas de glow nas bordas */}
  <div className="absolute top-0 left-8 right-8 h-[2px] bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
  <div className="absolute bottom-0 left-8 right-8 h-[2px] ..." />
  <div className="absolute left-0 top-8 bottom-8 w-[2px] bg-gradient-to-b from-transparent via-primary/40 to-transparent" />
  <div className="absolute right-0 top-8 bottom-8 w-[2px] ..." />

  {/* Vignette interna */}
  <div className="absolute inset-0 shadow-[inset_0_0_20px_rgba(0,0,0,0.3)]" />

  {/* Watermark GG pulsante */}
  <motion.div
    className="absolute bottom-1.5 right-1.5 z-10"
    animate={{ opacity: [0.5, 0.8, 0.5] }}
    transition={{ duration: 3, repeat: Infinity }}
  >
    <div className="bg-black/50 backdrop-blur-sm rounded-full px-1.5 py-0.5">
      <img src={logoGG} className="w-3.5 h-3.5" />
      <span className="text-[8px] font-bold text-white/80 tracking-wider">GG</span>
    </div>
  </motion.div>

  {/* children: badges, overlays, etc */}
</div>
```
IDs dos gradientes SVG devem ser únicos por canto: `corner-gradient`, `corner-gradient-tr`, `corner-gradient-bl`, `corner-gradient-br`Props: `imageUrl, alt, className, children, onImageClick`Aceita children para badges e overlays (ex: "ESGOTADO", "Comprado")onImageClick com `active:scale-[0.97]` para feedback tátil
### 🔧 Sparkles Animado (Header)

```
// Sparkles rotativo no saldo do header
<motion.div
  animate={{ rotate: [0, 15, -15, 0] }}
  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
>
  <Sparkles className="w-5 h-5 text-primary" />
</motion.div>
<span className="text-sm">
  Saldo: <strong className="text-lg text-primary">R$ {profile?.balance?.toFixed(2)}</strong>
</span>
```

### 🎯 Category Pills com Contagem

```
// Pills animados com whileTap + contagem dinâmica
<motion.div whileTap={{ scale: 0.95 }}>
  <Button
    variant={isActive ? "default" : "outline"}
    size="sm"
    className={isActive ? "shadow-lg shadow-primary/20" : "hover:border-primary/30"}
  >
    <span>{cat.icon}</span>
    {cat.label}
    {count > 0 && (
      <span className={isActive ? "bg-primary-foreground/20" : "bg-muted"}>
        {count}
      </span>
    )}
  </Button>
</motion.div>
```

### ⭐ Estrela Destaque (Modal)

```
// Estrela animada com drop-shadow no modal de preview
<motion.div
  animate={{ scale: [1, 1.3, 1], rotate: [0, 15, -15, 0] }}
  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
>
  <Star className="w-5 h-5 text-yellow-500 drop-shadow-[0_0_4px_rgba(234,179,8,0.5)]" />
</motion.div>
```

### ⭐ Estrela Destaque na Seção

```
// Estrela que pulsa + roda na seção "Destaques"
<motion.div
  animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
  transition={{ duration: 2, repeat: Infinity }}
>
  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
</motion.div>
<h2 className="text-sm font-semibold uppercase tracking-wider text-yellow-500">
  Destaques
</h2>
```

---

## Mochila — Produtos Adquiridos

A Mochila (`ClientBackpack`) centraliza os produtos adquiridos no Mercado VIP, organizados por categoria. O acesso é protegido por PIN de 4 dígitos.

### 🔐 Sistema de PIN

Fluxo de 3 etapas com auto-submit ao digitar 4 dígitos:

```
type PinStep = "loading" | "create" | "confirm" | "enter" | "unlocked";

// 1. Verifica se usuário tem PIN
const { data } = await supabase
  .from("profiles")
  .select("backpack_pin")
  .eq("user_id", user.id)
  .maybeSingle();

if (data?.backpack_pin) setPinStep("enter");  // já tem PIN
else setPinStep("create");                      // criar novo

// 2. Criar: guarda PIN temporário, vai para "confirm"
handleCreatePin → setNewPin(pinValue) → setPinStep("confirm")

// 3. Confirmar: compara com temporário, salva no banco
if (pinValue !== newPin) { setPinError("PINs não coincidem"); return; }
await supabase.from("profiles").update({ backpack_pin: pinValue });

// 4. Entrar: compara com banco
if (data?.backpack_pin === pinValue) setPinStep("unlocked");

// Auto-submit com useEffect
useEffect(() => {
  if (pinValue.length === 4) {
    if (pinStep === "create") handleCreatePin();
    else if (pinStep === "confirm") handleConfirmPin();
    else if (pinStep === "enter") handleEnterPin();
  }
}, [pinValue, pinStep]);
```

### 🔒 Tela de PIN — UI

```
// Card com gradiente no header
<Card className="border-primary/20 overflow-hidden">
  <div className="bg-gradient-to-br from-primary/10 to-yellow-500/10 p-6 text-center border-b border-border">
    <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-3 border border-primary/30">
      <Lock className="w-7 h-7 text-primary" />  // ou ShieldCheck para criar
    </div>
  </div>

  // InputOTP com slots de 14x14 (w-14 h-14)
  <InputOTP maxLength={4} value={pinValue} onChange={setPinValue}>
    <InputOTPGroup>
      <InputOTPSlot index={0} className="w-14 h-14 text-2xl font-bold border-primary/30" />
      <InputOTPSlot index={1} ... />
      <InputOTPSlot index={2} ... />
      <InputOTPSlot index={3} ... />
    </InputOTPGroup>
  </InputOTP>
</Card>
```

### 📂 Organização por Categoria

```
const CATEGORY_LABELS: Record<string, string> = {
  metodo: "MÉTODOS",
  painel: "PAINÉIS",
  ebook: "EBOOKS/CURSOS",
  tool: "FERRAMENTAS",
};

// Agrupamento
const grouped = purchases.reduce((acc, item) => {
  const cat = item.product?.category || "outros";
  if (!acc[cat]) acc[cat] = [];
  acc[cat].push(item);
  return acc;
}, {});

// Separadores visuais com Badge
<div className="flex items-center gap-2 mb-3">
  <div className="h-px flex-1 bg-gradient-to-r from-primary/30 to-transparent" />
  <Badge variant="outline" className="border-primary/30 text-xs uppercase tracking-wider">
    {CATEGORY_LABELS[category]}
  </Badge>
  <div className="h-px flex-1 bg-gradient-to-l from-primary/30 to-transparent" />
</div>
```

### 🃏 Cards dos Itens
Grid: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`Imagem h-36 com `group-hover:scale-105` (300ms)Gradient overlay: `bg-gradient-to-t from-card to-transparent`Hover: `whileHover={{ y: -4 }}`Stagger: `staggerChildren: 0.06`Data formatada: `pt-BR` com Clock iconBotão "Ver Conteúdo" com ícone Eye
### 📖 Renderização de Conteúdo (Markdown)

```
// ReactMarkdown com remarkGfm
<ReactMarkdown
  remarkPlugins={[remarkGfm]}
  components={{
    h1: ({ children }) => <h1 className="text-xl font-bold text-primary mb-3 border-b border-primary/20 pb-2">{children}</h1>,
    h2: ({ children }) => <h2 className="text-lg font-bold text-sky-400 mt-4 mb-2">{children}</h2>,
    h3: ({ children }) => <h3 className="text-base font-semibold text-yellow-400 mt-3 mb-1">{children}</h3>,
    
    // Detecção de CAIXA ALTA → bold + text-primary
    p: ({ children }) => {
      const text = String(children);
      const isUpperCase = text === text.toUpperCase() && text.length > 5;
      return <p className={isUpperCase ? 'font-bold text-primary' : 'text-foreground/90'}>{children}</p>;
    },
    
    // Links → botões com ícone 🔗
    a: ({ href, children }) => (
      <a href={href} target="_blank" className="inline-flex items-center gap-1 text-sky-400 font-medium underline bg-sky-400/10 px-1.5 py-0.5 rounded">
        🔗 {children}
      </a>
    ),
    
    // Code blocks → bg-black/40 com text-emerald-400
    code: ({ children, className }) => {
      const isBlock = className?.includes('language-');
      return isBlock
        ? <pre className="bg-black/40 border border-border rounded-lg p-3"><code className="text-xs text-emerald-400 font-mono">{children}</code></pre>
        : <code className="bg-primary/10 text-primary px-1.5 py-0.5 rounded text-xs font-mono">{children}</code>;
    },
    
    // Blockquote → border-l-4 com bg-primary/5
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-primary/50 pl-4 py-2 bg-primary/5 rounded-xl text-sm italic text-muted-foreground">
        {children}
      </blockquote>
    ),
  }}
/>
```

### 🔄 Realtime

```
// Subscription para novas compras
const channel = supabase
  .channel("backpack-realtime")
  .on("postgres_changes", {
    event: "*",
    schema: "public",
    table: "marketplace_purchases",
    filter: `user_id=eq.${user.id}`,
  }, () => fetchPurchases())
  .subscribe();
```

### 🎭 Estado Vazio
Ícone `ShoppingBag` com circle bg-primary/10 (w-20 h-20)Título "Mochila vazia" + descriçãoBotão "Explorar Mercado VIP" com ícone Crown → redireciona para `/dashboard/marketplace`
### 🎒 Header da Mochila

```
// Header com gradiente e badge de contagem
<motion.div
  initial={{ opacity: 0, y: -20 }}
  animate={{ opacity: 1, y: 0 }}
  className="rounded-2xl border border-primary/20 bg-gradient-to-br from-card via-card/95 to-primary/5 p-6"
>
  {/* Gradient overlay */}
  <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-yellow-500/5" />

  {/* Ícone Backpack com gradiente */}
  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-yellow-500/20 flex items-center justify-center border border-primary/30">
    <Backpack className="w-7 h-7 text-primary" />
  </div>

  {/* Título com Sparkles */}
  <h1 className="text-2xl font-bold flex items-center gap-2">
    Mochila
    <Sparkles className="w-5 h-5 text-yellow-500" />
  </h1>

  {/* Badge de contagem */}
  <Badge variant="outline" className="border-primary/30 text-primary gap-1">
    <Package className="w-3 h-3" />
    {purchases.length} {purchases.length === 1 ? "item" : "itens"}
  </Badge>
</motion.div>
```

### 📱 Skeleton Loading

```
// 6 cards skeleton durante carregamento
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
  {[...Array(6)].map((_, i) => (
    <Card key={i} className="border-border animate-pulse">
      <CardContent className="p-4 space-y-3">
        <div className="h-32 bg-muted rounded-lg" />
        <div className="h-4 bg-muted rounded w-3/4" />
        <div className="h-3 bg-muted rounded w-1/2" />
      </CardContent>
    </Card>
  ))}
</div>
```

### 🔗 Integração Mercado → Mochila
Compra no Mercado redireciona para `/dashboard/backpack`Botão "Acessar na Mochila" (emerald) no modal de produto já compradoConteúdo do produto (`content`) só é renderizado na Mochila, nunca no MercadoMochila usa `ProductImageFrame` no Dialog de conteúdoQuery da Mochila inclui join: `product:marketplace_products(id, title, description, content, image_url, category, price, tags)`
---

## Sistema de Suporte

### 🏗️ Arquitetura Geral

O sistema de suporte possui **3 interfaces independentes** que compartilham o mesmo banco de dados e canais realtime:
`ClientSupport.tsx` — Página completa do cliente (`/dashboard/support`)`AdminSupport.tsx` — Central de atendimento admin (`/admin/support`)`SupportChatWidget.tsx` — Widget flutuante (via `FloatingSupportButton`)`FloatingSupportButton.tsx` — Botão flutuante com badge de não lidas e pulse animation
### 🗄️ Banco de Dados

```
-- Tabela: support_tickets
id          UUID PK
user_id     UUID (ref auth.users)
subject     TEXT
status      TEXT  -- "open" | "in_progress" | "resolved" | "closed"
priority    TEXT  -- "low" | "medium" | "high"
department  TEXT  -- "support" | "admin" | "moderation" | "recarga"
assigned_to UUID  -- Staff responsável (nullable)
resolved_at TIMESTAMPTZ
created_at  TIMESTAMPTZ
updated_at  TIMESTAMPTZ

-- Tabela: support_messages
id          UUID PK
ticket_id   UUID (ref support_tickets)
sender_id   UUID
sender_role TEXT  -- "client" | "admin" | "moderator" | "support" | "system"
message     TEXT
is_read     BOOLEAN (default false)
created_at  TIMESTAMPTZ
```

### 📊 Status & Departamentos

```
// Configuração de status com cores semânticas
const STATUS_CONFIG = {
  open:        { label: "Aberto",       color: "text-blue-400",   dot: "bg-blue-400" },
  in_progress: { label: "Em Andamento", color: "text-yellow-400", dot: "bg-yellow-400" },
  resolved:    { label: "Resolvido",    color: "text-green-400",  dot: "bg-green-400" },
  closed:      { label: "Fechado",      color: "text-red-400",    dot: "bg-red-400" },
};

// Departamentos com ícones e cores
const DEPARTMENTS = {
  support:    { label: "Suporte",       icon: "🎧", color: "text-emerald-400" },
  admin:      { label: "Administração", icon: "👑", color: "text-red-400" },
  moderation: { label: "Moderação",     icon: "🛡️", color: "text-blue-400" },
  recarga:    { label: "Recarga",       icon: "🔋", color: "text-amber-400" },
};
```

### 👤 Interface do Cliente (ClientSupport)
**Layout Desktop:** Grid 1/3 + 2/3 — lista de tickets à esquerda, chat à direita**Layout Mobile:** Alternância animada lista ↔ chat com `AnimatePresence` e slide spring (stiffness: 300, damping: 30)**Header animado:** Ícone `Shield` cyan com animação `y: [0, -3, 0]` e glow blur overlay pulsante**Criação de ticket:** Dialog modal com input de assunto + validação (`validateTextInput`, min: 3, max: 200)**Resolução:** Botão "✓ Resolvido" altera status para "closed" e define `resolved_at`
```
// Header animado com glow
<motion.div
  animate={{ y: [0, -3, 0] }}
  transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
>
  <Shield className="w-8 h-8 text-cyan-500 drop-shadow-[0_0_8px_rgba(6,182,212,0.4)]" />
  <motion.div className="absolute inset-0"
    animate={{ opacity: [0.2, 0.6, 0.2] }}
    transition={{ duration: 2, repeat: Infinity }}>
    <Shield className="w-8 h-8 text-cyan-400 blur-[2px]" />
  </motion.div>
</motion.div>
```

### 👑 Interface Admin (AdminSupport)

Central CRM de atendimento com funcionalidades avançadas:
**Layout Desktop:** Grid 3 colunas — Lista (300px) + Chat (1fr) + Info Panel (280px, colapsável)**Layout Mobile:** 3 views animadas (list → chat → info) via `mobileView` state**Stats Row:** Barra de 4 métricas (Total, Abertos, Andando, Resolvidos) com cores semânticas**Filtros:** DropdownMenu com filtro por status + departamento + busca textual**Badges ativos:** Chips removíveis para filtros aplicados (bg-primary/15)**Toggle Suporte:** Switch para ativar/desativar globalmente (tabela `settings`, key: "support_enabled")**Deep linking:** URL param `?ticket=UUID` auto-seleciona o ticket
### 📋 Info Panel (Admin)
Avatar + nome do cliente com `UserAvatar`Select de Status com dots coloridosSelect de Departamento com ícones emojiMetadados: data de criação, tempo desde atualização, prioridadeAções rápidas: Marcar Resolvido, Fechar, Em AndamentoRespostas Rápidas via `SupportTemplates`
```
// Info panel colapsável no desktop
<div className={`grid ${showInfoPanel && selectedTicket
  ? "grid-cols-[300px_1fr_280px]"
  : "grid-cols-[300px_1fr]"}`}>
  {/* Ticket List | Chat | Info Panel */}
  <AnimatePresence>
    {showInfoPanel && selectedTicket && (
      <motion.div
        initial={{ width: 0, opacity: 0 }}
        animate={{ width: 280, opacity: 1 }}
        exit={{ width: 0, opacity: 0 }}
        transition={{ duration: 0.2 }}
      />
    )}
  </AnimatePresence>
</div>
```

### 📨 Encaminhamento de Tickets
Admin pode encaminhar ticket para qualquer departamento via DropdownMenuEncaminhamento para "Recarga" auto-atribui ao `RECARGA_OWNER_ID`Mensagem de sistema inserida automaticamente no chat informando o encaminhamentoFormato: `"📋 Este ticket foi encaminhado para o setor: 🎧 Suporte."`
### 💬 Widget Flutuante (SupportChatWidget)
**Design:** Card glassmorphism (`bg-card/95 backdrop-blur-xl rounded-2xl`)**Altura:** `h-[min(450px,calc(100vh-12rem))]`**Navegação:** 3 telas — Lista, Chat, Criação (com botão ArrowLeft para voltar)**Header:** Gradiente vermelho sutil `bg-gradient-to-r from-red-500/10 to-transparent`**Admin mode:** Vê todos os tickets + pode alterar status via Select + enviar links de tópicos**Cliente mode:** Vê apenas seus tickets + botão "Novo"**Sorting:** Tickets ativos (open, in_progress) primeiro, depois por data
### 🔴 Botão Flutuante (FloatingSupportButton)
**Design:** Botão circular 48/56px com gradiente `from-red-500 to-red-600`**Badge:** Contador de não lidas (branco sobre vermelho, max "99+")**Pulse:** Ring animation quando nova mensagem chega (`scale: 2.5, opacity: 0`, repeat: 2)**Posicionamento:** `bottom-24 md:bottom-4` em dashboards, `bottom-4` em landing**Visibilidade:** Oculto em `/dashboard/chat` e `/admin/support`**Setting:** Respeita flag `support_enabled` da tabela settings
```
// Pulse ring animation
<motion.span
  initial={{ scale: 1, opacity: 0.5 }}
  animate={{ scale: 2.5, opacity: 0 }}
  transition={{ duration: 1.5, repeat: 2, ease: "easeOut" }}
  className="absolute inset-0 rounded-full bg-red-500 pointer-events-none"
/>

// Badge de não lidas
<motion.span
  initial={{ scale: 0, opacity: 0 }}
  animate={{ scale: 1, opacity: 1 }}
  exit={{ scale: 0, opacity: 0 }}
  className="absolute -top-1.5 -right-1.5 h-5 min-w-5 px-1
             rounded-full bg-white text-red-600 text-[11px] font-bold"
>
  {unreadCount > 99 ? "99+" : unreadCount}
</motion.span>
```

### 🤖 Mensagens de Sistema

Quando o status de um ticket é alterado, uma mensagem com `sender_role: "system"` é inserida automaticamente:

```
// Formato: "[status:in_progress] Ticket alterado para Em Andamento"
const statusMatch = msg.message.match(/\[status:(\w+)\]\s*(.*)/);

// Renderização centralizada com bolha colorida
<div className={`inline-flex items-center gap-2 px-3 py-1.5
  rounded-full text-[11px] font-medium border ${cfg.bg} ${cfg.color}`}>
  <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
  <span>{displayText}</span>
  <span className="text-[10px] opacity-60">{time}</span>
</div>
```

### 🖼️ Envio de Imagens
**Upload:** Botão de imagem + suporte a Ctrl+V (paste)**Compressão:** Canvas resize (maxWidth: 800px) + JPEG quality 0.7**Storage:** Bucket `chat-images` com path `{userId}/{timestamp}.jpg`**Formato mensagem:** `[img:https://...url...]`**Rendering:** Regex `/\[img:(https?:\/\/[^\]]+)\]/g` parseia e renderiza como `<img>`**Lightbox:** Clique na imagem abre fullscreen com spring (stiffness: 300, damping: 25)**Limite:** 10MB por arquivo, apenas tipos `image/*`
```
// Regex para detectar imagens
const IMG_REGEX = /\[img:(https?:\/\/[^\]]+)\]/g;

// Compressão client-side via Canvas
const compressImage = (file, maxWidth = 800, quality = 0.7) => {
  const canvas = document.createElement("canvas");
  let w = img.width, h = img.height;
  if (w > maxWidth) { h = (maxWidth / w) * h; w = maxWidth; }
  canvas.toBlob(resolve, "image/jpeg", quality);
};
```

### 📌 Links de Tópicos
Popover com lista de salas tipo "topic" ativas via botão `Hash`Formato: `"📌 Confira o tópico: 📋 **NomeSala**\n👉 Acesse em: Chat > NomeSala"`Query: `chat_rooms.room_type = "topic" AND is_active = true`
### 📝 Templates de Resposta
Componente `SupportTemplates` com modo compacto e expandidoTabela `support_templates`: title, content, shortcut, category, variables, usage_countCallback `onSelectTemplate` preenche o campo de mensagemPresente na barra de input (Admin) e no Info Panel
### ✅ Badges de Verificação por Cargo

```
// Cores por cargo nas mensagens
const ROLE_CONFIG = {
  admin:     { label: "Admin",     color: "text-red-400",     bg: "bg-red-500/20" },
  moderator: { label: "Moderador", color: "text-blue-400",    bg: "bg-blue-500/20" },
  support:   { label: "Suporte",   color: "text-emerald-400", bg: "bg-emerald-500/20" },
};

// Badge: Nome + BadgeCheck + Role Label
<span className="text-xs font-semibold">{senderName}</span>
<BadgeCheck className="w-3 h-3" />
<span className="text-[9px] px-1.5 py-0.5 rounded-full bg-primary-foreground/20">
  {roleLabel}
</span>
```

### 🔄 Realtime (Canais)

Canal | Tabela | Função
--- | --- | ---
client-tickets-rt | support_tickets (UPDATE) | Atualiza status na lista do cliente
client-ticket-{id} | support_messages (INSERT) | Novas mensagens no chat do cliente
admin-support-tickets | support_tickets (*) | Recarrega lista + stats no admin
admin-support-messages-unread | support_messages (INSERT) | Contadores de não lidas no admin
admin-ticket-{id} | support_messages (INSERT) | Novas mensagens no chat admin
support-unread-notifications | support_messages (INSERT/UPDATE) | Badge flutuante + toast + som
widget-unread-updates | support_messages (INSERT) | Contadores no widget
ticket-{id} | support_messages (INSERT) | Novas mensagens no widget


### 🔔 Notificações (FloatingSupportButton)
**Refs:** `isOpenRef` e `unreadCountRef` evitam re-subscriptions**Som:** `playSound("message")` via `useNotificationSound`**Toast:** Preview (max 80 chars) com botão "Abrir" que abre o widget**Imagem:** Se `[img:...]`, exibe "📷 Imagem" no toast**Track role:** Admin rastreia "client", cliente rastreia "admin"
```
// Lógica de notificação
if (!isOpenRef.current) {
  setUnreadCount(prev => prev + 1);
  setHasNewMessage(true);
  setTimeout(() => setHasNewMessage(false), 3000);
  playSound("message");
  toast.info("💬 Nova mensagem do suporte", {
    description: message.slice(0, 80) + "...",
    action: { label: "Abrir", onClick: () => setIsOpen(true) },
  });
} else {
  fetchUnreadCount(); // Refetch se aberto
}
```

### 👁️ Leitura de Mensagens
**Cliente:** Marca como lidas mensagens de `sender_role = "admin"`**Admin:** Marca como lidas mensagens de `sender_role = "client"`**Automático:** Novas mensagens da contraparte marcadas se chat aberto
### ⚡ Auto-progressão de Status

```
// Ao enviar primeira resposta em ticket "open"
const sendMessage = async () => {
  await supabase.from("support_messages").insert({ ... });
  if (selectedTicket.status === "open") {
    updateTicketStatus("in_progress"); // Auto-progressão
  }
};
```

### 🧱 Componentes Estáveis (Anti-Flicker)
`TicketItem`, `MessageBubble` — Definidos fora do componente principal (evita remount)`StatusBadge`, `DeptBadge`, `UserAvatar` — Sub-componentes extraídosJSX blocks como `ticketListContent` são variáveis, NÃO componentes internos
### 🛡️ Validação de Input
Todos os inputs passam por `validateTextInput`Assunto: min 3, max 200 caracteresMensagens: max 4096 caracteres
### 📊 Ordenação de Tickets

```
// Admin: Prioridade por status
const statusPriority = { open: 0, in_progress: 1, resolved: 2, closed: 3 };
tickets.sort((a, b) => statusPriority[a.status] - statusPriority[b.status]);

// Widget: Ativos primeiro, depois por data
const activeStatuses = ["open", "in_progress"];
tickets.sort((a, b) => {
  const aActive = activeStatuses.includes(a.status) ? 0 : 1;
  if (aActive !== bActive) return aActive - bActive;
  return new Date(b.created_at) - new Date(a.created_at);
});
```

### 👥 Resolução de Perfis e Cargos

```
// Fetch paralelo ao carregar mensagens
const allSenderIds = [...new Set(messages.map(m => m.sender_id))];
const [{ data: profiles }, { data: roles }] = await Promise.all([
  supabase.from("profiles").select("user_id, username, full_name, avatar_url")
    .in("user_id", allSenderIds),
  supabase.from("user_roles").select("user_id, role")
    .in("user_id", allSenderIds),
]);
// Armazenados em: senderProfiles + senderRoles (state maps)
```

### 📁 Arquivos do Sistema

Arquivo | Responsabilidade
--- | ---
pages/client/ClientSupport.tsx | Página completa de suporte do cliente (675 linhas)
pages/admin/AdminSupport.tsx | Central CRM de atendimento admin (1003 linhas)
components/support/SupportChatWidget.tsx | Widget flutuante de suporte (861 linhas)
components/support/FloatingSupportButton.tsx | Botão flutuante + notificações (242 linhas)
components/admin/SupportTemplates.tsx | Templates de resposta rápida
components/admin/SupportMetrics.tsx | Métricas de suporte
components/skeletons/SupportSkeletons.tsx | Skeletons de loading
hooks/useNotificationSound.ts | Hook de som de notificação
lib/inputValidation.ts | Validação e sanitização de inputs


---

## Ranking Top 20

### Visão Geral

O sistema de Ranking exibe os **Top 20 compradores** da plataforma em tempo real, com efeitos visuais distintos para o pódio (Top 3) e indicação da posição do usuário logado. Localizado em `/ranking` via `ClientRanking.tsx`.

### Arquitetura de Dados

Fonte | Tipo | Descrição
--- | --- | ---
ranking_view | View (segura) | Expõe apenas username, total_purchases e avatar_url — sem dados sensíveis
profiles | Tabela base | Fonte original de total_purchases, atualizada a cada compra aprovada
ranking-updates | Canal Realtime | Escuta postgres_changes em profiles para atualizar ranking automaticamente


### Query de Dados

```
// Busca segura via ranking_view (sem expor dados sensíveis)
const { data, error } = await supabase
  .from("ranking_view")
  .select("username, total_purchases, avatar_url")
  .order("total_purchases", { ascending: false })
  .limit(20);

// Detecção da posição do usuário logado
const position = data?.findIndex((u) => u.username === profile.username);
setMyPosition(position >= 0 ? position + 1 : null);
```

### Realtime — Atualização Automática

```
// Canal que escuta mudanças na tabela profiles
const channel = supabase
  .channel("ranking-updates")
  .on(
    "postgres_changes",
    { event: "*", schema: "public", table: "profiles" },
    () => fetchRanking() // Re-fetch completo a cada mudança
  )
  .subscribe();

// Cleanup no unmount
return () => supabase.removeChannel(channel);
```

### Efeitos Visuais do Pódio (Top 3)

Posição | Componente | Efeitos | Detalhes
--- | --- | --- | ---
🥇 1º Lugar | GoldFloatingCrown | Coroa flutuante + partículas | SVG Crown com stroke animado via linearGradient, 4 partículas em órbita trigonométrica (cos/sin), glow radial pulsante
🥈 2º Lugar | SilverBadge | Medalha prateada + cristais | 4 partículas de gelo com rotação, shine sweep horizontal (translateX), gradiente gray-300 → slate-200 → gray-400
🥉 3º Lugar | BronzeBadge | Medalha bronze + chamas | 5 partículas de fogo ascendentes, glow laranja pulsante irregular, flame overlay com opacidade oscilante


### GoldFloatingCrown — Coroa Dourada Animada

```
// Coroa flutuante do 1º lugar com partículas orbitais
<motion.div
  animate={{ y: [0, -2, 0], rotate: [0, -3, 3, 0] }}
  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
>
  {/* 4 partículas em órbita trigonométrica */}
  {[...Array(4)].map((_, i) => (
    <motion.div
      animate={{
        x: [0, Math.cos((i * 90 * Math.PI) / 180) * 14],
        y: [0, Math.sin((i * 90 * Math.PI) / 180) * 14],
        scale: [0, 1, 0],
        opacity: [0, 0.8, 0],
      }}
      transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.35 }}
    />
  ))}

  {/* Glow radial pulsante */}
  <motion.div
    style={{ background: "radial-gradient(circle, rgba(251,191,36,0.2)...)" }}
    animate={{ scale: [1.1, 1.3, 1.1] }}
  />

  {/* Stroke animado com gradient dourado → branco → âmbar */}
  <motion.path
    stroke="url(#crownGradientRanking)"
    strokeWidth={1.2}
    initial={{ strokeDasharray: 100, strokeDashoffset: 100 }}
    animate={{ strokeDashoffset: -100 }}
    transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
  />
</motion.div>
```

### SilverBadge — Medalha de Prata

```
// Medalha prateada com cristais de gelo e shine sweep
<motion.div animate={{ y: [0, -2, 0] }} transition={{ duration: 2.5, repeat: Infinity }}>
  {/* 4 cristais de gelo ascendentes */}
  {[...Array(4)].map((_, i) => (
    <motion.div
      animate={{
        y: [0, -18],
        x: [(i - 1.5) * 6, (i - 1.5) * 8],
        opacity: [0, 1, 0],
        scale: [0.5, 1, 0.3],
      }}
      transition={{ duration: 2, repeat: Infinity, delay: i * 0.4 }}
    >
      <div className="w-1 h-1 bg-gradient-to-br from-white to-blue-200 rotate-45
        shadow-[0_0_4px_1px_rgba(200,220,255,0.6)]" />
    </motion.div>
  ))}

  {/* Shine sweep horizontal */}
  <motion.div
    style={{ background: "linear-gradient(135deg, transparent 30%, rgba(255,255,255,0.6) 50%, transparent 70%)" }}
    animate={{ x: ["-100%", "200%"] }}
    transition={{ duration: 2, repeat: Infinity, repeatDelay: 0.5 }}
  />

  {/* Medalha com gradiente prateado */}
  <div className="bg-gradient-to-br from-gray-300 via-slate-200 to-gray-400">
    <Medal className="h-4 w-4 drop-shadow-[0_0_3px_rgba(200,220,255,0.7)]" />
  </div>
</motion.div>
```

### BronzeBadge — Medalha de Bronze

```
// Medalha bronze com efeito de chamas e fogo
<motion.div animate={{ y: [0, -2, 0] }} transition={{ duration: 2, repeat: Infinity }}>
  {/* 5 partículas de fogo ascendentes */}
  {[...Array(5)].map((_, i) => (
    <motion.div
      animate={{
        y: [0, -20 - i * 4],
        x: [0, i % 2 === 0 ? 6 : -6],
        opacity: [0, 1, 0],
        scale: [0.7, 1.1, 0],
      }}
      transition={{ duration: 1.3 + i * 0.15, repeat: Infinity, delay: i * 0.2 }}
    >
      <div className="w-1 h-1 rounded-full bg-gradient-to-t 
        from-orange-600 via-yellow-400 to-yellow-200
        shadow-[0_0_3px_1px_rgba(255,150,50,0.7)]" />
    </motion.div>
  ))}

  {/* Fire glow pulsante irregular */}
  <motion.div
    style={{ background: "radial-gradient(circle, rgba(255,120,50,0.4)...)" }}
    animate={{
      scale: [1, 1.3, 1.1, 1.35, 1],
      opacity: [0.6, 0.4, 0.55, 0.35, 0.6],
    }}
    transition={{ duration: 1.5, repeat: Infinity }}
  />

  {/* Flame overlay oscilante */}
  <motion.div
    style={{ background: "linear-gradient(0deg, rgba(255,100,0,0.35)...)" }}
    animate={{ opacity: [0.3, 0.65, 0.4, 0.7, 0.3] }}
    transition={{ duration: 0.8, repeat: Infinity }}
  />
</motion.div>
```

### Estilos de Linha (Row Styles)

```
// Gradientes de fundo para Top 3
const rowStyles = [
  "bg-gradient-to-r from-yellow-500/15 to-transparent border-l-2 border-l-yellow-500",  // Ouro
  "bg-gradient-to-r from-gray-400/10 to-transparent border-l-2 border-l-gray-400",      // Prata
  "bg-gradient-to-r from-amber-600/10 to-transparent border-l-2 border-l-amber-600",    // Bronze
];

// Destaque do usuário logado
{isMe && !isTopThree ? "bg-primary/5 border-l-2 border-l-primary" : ""}
{isMe && isTopThree ? "ring-1 ring-inset ring-primary/40" : ""}

// Badge "Você" inline
<span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/20 text-primary font-semibold">
  Você
</span>
```

### Flash Effect — Brilho nos Avatares Top 3

```
// Estrela de brilho cruzado (cross-shine) com cores por posição
<motion.div
  animate={{
    opacity: [0, 0.9, 0],
    scale: [0.3, 1, 0.3],
  }}
  transition={{ duration: 2, repeat: Infinity, delay: index * 0.7 }}
>
  {/* Linha vertical */}
  <div style={{
    background: index === 0
      ? "linear-gradient(transparent, rgba(255,215,0,0.9), transparent)"   // Ouro
      : index === 1
      ? "linear-gradient(transparent, rgba(220,220,230,0.9), transparent)" // Prata
      : "linear-gradient(transparent, rgba(215,145,60,0.9), transparent)"  // Bronze
  }} />
  {/* Linha horizontal + ponto central com glow */}
</motion.div>
```

### Avatares — Tamanhos e Ring

Posição | Tamanho | Ring / Efeito
--- | --- | ---
1º Lugar | h-14 w-14 | ring-2 ring-yellow-500/50 + shadow-[0_0_15px_rgba(234,179,8,0.3)]
2º Lugar | h-14 w-14 | ring-2 ring-gray-400/50
3º Lugar | h-14 w-14 | ring-2 ring-orange-600/50
4º–20º | h-11 w-11 | ring-1 ring-border + badge numérico no canto


### Animações de Entrada

```
// Lista com stagger de 40ms entre itens
<motion.div
  initial="hidden"
  animate="visible"
  variants={{
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.04 } },
  }}
>
  {ranking.map((user, index) => (
    <motion.div
      variants={{
        hidden: { opacity: 0, x: -16 },  // Slide da esquerda
        visible: { opacity: 1, x: 0 },
      }}
    />
  ))}
</motion.div>

// Header da página com troféu animado
<motion.div
  animate={{ y: [0, -3, 0], rotate: [0, -5, 5, 0] }}
  transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 2 }}
>
  <Trophy className="w-8 h-8 text-yellow-500 
    drop-shadow-[0_0_8px_rgba(234,179,8,0.4)]" />
  {/* Glow overlay pulsante */}
  <motion.div animate={{ opacity: [0.2, 0.6, 0.2] }}>
    <Trophy className="w-8 h-8 text-yellow-300 blur-[2px]" />
  </motion.div>
</motion.div>
```

### Posição do Usuário Logado

```
// Badge flutuante com posição do usuário
{myPosition && (
  <motion.div
    initial={{ scale: 0.9, opacity: 0 }}
    animate={{ scale: 1, opacity: 1 }}
    className="flex items-center gap-2 px-4 py-2 rounded-lg 
      bg-primary/10 border border-primary/20"
  >
    <Star className="w-4 h-4 text-primary" />
    <span>Sua posição: <strong className="text-primary">#{myPosition}</strong></span>
  </motion.div>
)}
```

### Skeleton Loading

```
// RankingItemSkeleton — shimmer animado por item
<div className="flex items-center justify-between p-4">
  <div className="flex items-center gap-4">
    <Skeleton className="w-10 h-10 rounded-full" />  {/* Avatar */}
    <div className="space-y-2">
      <Skeleton className="h-4 w-28" />               {/* Username */}
      <Skeleton className="h-3 w-16" />               {/* Subtítulo */}
    </div>
  </div>
  <div className="text-right space-y-1">
    <Skeleton className="h-6 w-12 ml-auto" />         {/* Número */}
    <Skeleton className="h-3 w-16 ml-auto" />         {/* Label */}
  </div>
</div>

// ContentTransition gerencia loading → conteúdo
<ContentTransition isLoading={isLoading} skeleton={<RankingItemSkeleton />}>
  {/* Lista renderizada após carregamento */}
</ContentTransition>
```

### Componentes Relacionados

Componente | Arquivo | Responsabilidade
--- | --- | ---
ClientRanking | pages/client/ClientRanking.tsx | Página principal com lista, query, realtime e efeitos
GoldFloatingCrown | Inline em ClientRanking | Coroa SVG animada com partículas orbitais para 1º lugar
SilverBadge | Inline em ClientRanking | Medalha prateada com cristais de gelo para 2º lugar
BronzeBadge | Inline em ClientRanking | Medalha bronze com efeito de chamas para 3º lugar
RankingItemSkeleton | skeletons/RankingSkeletons.tsx | Skeleton de loading individual por item
RankingSkeleton | skeletons/RankingSkeletons.tsx | Skeleton completo da página (header + card + 8 itens)
TopRankingPodium | dashboard/TopRankingPodium.tsx | Pódio visual no dashboard com cards 3D separados
ContentTransition | ui/content-transition.tsx | Wrapper que alterna entre skeleton e conteúdo real


---

## Autenticação & Segurança

### Visão Geral

Sistema de autenticação robusto com **RBAC** (Role-Based Access Control), redirecionamento inteligente, 2FA via e-mail e proteção contra credenciais vazadas. Gerenciado pelo `AuthContext.tsx` com sessão persistente.

### Fluxo de Autenticação

```
// AuthContext — Estado global de autenticação
interface AuthContextType {
  user: User | null;          // Supabase Auth user
  session: Session | null;    // JWT session
  profile: Profile | null;    // Dados do perfil (profiles table)
  role: AppRole | null;       // "admin" | "moderator" | "support" | "client"
  isAdmin: boolean;           // role === "admin"
  isStaff: boolean;           // admin | moderator | support
  signIn / signUp / signOut / refreshProfile
}

// Redirecionamento pós-login baseado em role
Staff (admin/moderator/support) → /admin
Client → /dashboard
```

### Roles & Permissões (RBAC)

Role | Rotas Admin | Descrição
--- | --- | ---
admin | Todas (18 rotas) | Acesso total: produtos, finanças, gateways, configurações
moderator | 6 rotas | Dashboard, produtos, pedidos, usuários, chat, suporte
support | 4 rotas | Dashboard, suporte, chat, usuários (somente leitura)
client | 0 rotas admin | Acesso apenas ao painel do cliente (/dashboard/*)


### Permissões Dinâmicas

```
// RolePermissionsContext — Permissões customizáveis por role
// Armazenadas em settings.key = 'role_permissions'
// Admin pode habilitar/desabilitar rotas para moderador e suporte
// canAccessRoute(role, '/admin/orders') → boolean
// isRouteHiddenForRole(role, '/admin/chat') → boolean
```

### Segurança

Recurso | Implementação
--- | ---
Senha Vazada | Verificação via API HaveIBeenPwned (SHA-1 k-Anonymity)
Força da Senha | Componente PasswordStrength com barra visual e requisitos
Rate Limiting | Tabela rate_limits com cooldown progressivo após falhas
2FA via E-mail | OTP de 6 dígitos com expiração, tabela otp_codes
Sessões Confiáveis | Device fingerprint + IP na tabela trusted_2fa_sessions
RLS (Row Level Security) | Todas as tabelas protegidas por políticas no banco
Criptografia Gateway | AES-GCM para credenciais de gateways de pagamento
Validação de Input | Função SQL validate_input() + lib/inputValidation.ts
ProtectedRoute | Componente wrapper que valida role antes de renderizar


### Cadastro — handle_new_user()

```
// Trigger automático no auth.users (AFTER INSERT)
// 1. Cria perfil na tabela profiles com username
// 2. Gera referral_code único (prefixo do username + hash)
// 3. Vincula referred_by se código de indicação fornecido
// 4. Atribui role 'client' na tabela user_roles
```

---

## Sistema de Pagamentos & Saldo

### Visão Geral

Sistema de pagamentos centralizado com suporte a múltiplos gateways PIX (MisticPay, PixGo), gerenciamento de saldo, histórico de transações e confirmação automática via webhooks. Página do cliente: `ClientBalance.tsx`.

### Arquitetura de Pagamento

```
// Fluxo completo de depósito PIX
1. Cliente seleciona gateway ativo → Modal de depósito
2. Edge Function "payment-gateway" gera QR Code PIX
3. Cliente visualiza QR Code + código copia-e-cola + timer 35min
4. Webhook do gateway confirma pagamento → Edge Function "payment-webhook"
5. Cron "check-pending-payments" verifica pendentes (fallback a cada 1min por 2h)
6. Confirmação: credita saldo + pontos fidelidade + notificação sonora/visual

// Hub unificado: mesma edge function serve site e bot Telegram
// Resiliência: retries automáticos + resolução de UUID PixGo
```

### Tabelas Envolvidas

Tabela | Função
--- | ---
transactions | Histórico completo (deposit, purchase, refund, commission, bonus)
payment_gateways | Configuração de gateways (credenciais criptografadas AES-GCM)
webhook_logs | Auditoria imutável de webhooks recebidos (payload, status, erro)
profiles.balance | Saldo atual do usuário (atualizado atomicamente)


### Componentes do Cliente

```
// AnimatedCounter — Saldo com animação incremental
function AnimatedCounter({ value, prefix }) {
  // Incremento suave em 40 steps ao longo de 1.2s
}

// getLoyaltyBadge(points, dynamicLevels)
// Retorna badge visual baseado em loyalty_levels do banco
// Fallback: DIAMANTE(5000) > OURO(2000) > PRATA(1000) > BRONZE(500) > INICIANTE

// Gateway selection → QR Code modal → Timer countdown
// Notificação sonora: public/sounds/payment.mp3 ao confirmar
```

### Edge Functions de Pagamento

Função | Responsabilidade
--- | ---
payment-gateway | Hub unificado: gera PIX para site e bot, suporta MisticPay e PixGo
payment-webhook | Recebe confirmações dos gateways, credita saldo e notifica
check-pending-payments | Cron que verifica pagamentos pendentes (fallback de webhooks)
pix-payment | Endpoint legado para pagamentos PIX diretos
gateway-credentials | CRUD seguro de credenciais com criptografia AES-GCM
test-gateway | Testa conexão com gateway antes de ativar


---

## Loja de Cartões (CC/GG)

### Visão Geral

Sistema especializado na venda de cartões e logins com categorização por níveis, detecção automática de bandeiras e importação em massa. Loja: `ClientStore.tsx` | Admin: `AdminProducts.tsx`.

### Tipos e Níveis

```
// Tipos de produto (enum product_type)
"GG" | "CC" | "LOGIN" | "COMBO"

// Níveis (enum product_level)  
"BLACK" | "CLASSIC" | "GOLD" | "PERSONAL" | "PERS_GREEN" | 
"PLATINUM" | "STANDARD" | "INFINITE" | "AMEX"

// Bandeiras detectadas automaticamente via BIN
"Visa" | "Mastercard" | "Elo" | "American Express" | "Hipercard"
```

### Fluxo de Compra

```
// 1. Cliente navega na loja com filtros avançados
Filtros: tipo, nível, banco, bandeira, busca por BIN

// 2. Seleciona produto → modal de confirmação
// 3. Aplica cupom (opcional) → valida via tabela coupons
// 4. Compra atômica:
   a) Verifica saldo suficiente
   b) Debita balance do perfil
   c) Marca produto como is_sold = true, sold_to = user_id
   d) Salva dados sensíveis em product_data (JSONB no order)
   e) Cria transaction (type: 'purchase')
   f) Cria order (status: 'completed')
   g) Incrementa total_purchases no perfil

// 5. Modal pós-compra exibe dados completos do cartão
// 6. Dados acessíveis em /dashboard/orders via get_purchased_product_data()
```

### Importação em Massa (Admin)

```
// BulkCardImport — Formato de importação
[Status] ➜ NUMERO|MM|AAAA|CVV ➜ ➜ [R: Mensagem]

// Detecção automática via BIN (6 primeiros dígitos)
cardBrandDetector.ts → identifica Visa, Mastercard, Elo, etc.
// Ajuste dinâmico de preço por nível configurado nas settings
```

### Segurança de Dados

```
// Listagem pública: apenas campos mascarados
card_number_masked, bin, bank_name, card_brand, level

// Dados sensíveis: somente após compra via RPC
get_purchased_product_data(p_order_id) → SECURITY DEFINER
  - Verifica ownership (auth.uid() = order.user_id)
  - Retorna product_data JSONB completo
  - card_number_full, cvv, expiry_date
```

### Realtime & Estoque

```
// Canal realtime para atualização automática de estoque
supabase.channel("store-products")
  .on("postgres_changes", { table: "products" }, () => fetchProducts())

// Trigger notify_stock_renewal() → posta no chat "Novidades"
// Trigger notify_stock_telegram() → notifica canal Telegram
```

---

## Sistema de Pedidos

### Visão Geral

Gerenciamento completo de pedidos com status, reembolsos automáticos e notificações. Cliente: `ClientOrders.tsx` | Admin: `AdminOrders.tsx`.

### Status de Pedido

Status | Cor | Descrição
--- | --- | ---
pending | Amarelo | Aguardando pagamento ou processamento
completed | Verde | Pedido concluído, dados liberados ao cliente
cancelled | Vermelho | Pedido cancelado (não reembolsável)
refunded | Azul | Reembolso processado, saldo devolvido


### Reembolso Atômico

```
// RPC process_order_refund(p_order_id) — SECURITY DEFINER
1. Lock na row do pedido (FOR UPDATE)
2. Valida: não pode ser já reembolsado ou cancelado
3. Credita amount de volta no balance do perfil
4. Cria transaction type='refund'
5. Atualiza order status='refunded'
6. Retorna { success, refunded_amount, new_balance, username }
```

### Triggers Automáticos

```
// notify_on_new_order() — Notifica todos os admins + cliente
// notify_on_order_status_change() — Notifica cliente por status
//   completed → "✅ Pedido concluído!"
//   cancelled → "❌ Pedido cancelado"
//   refunded  → "↩️ Reembolso realizado"

// process_referral_commission() — Comissão automática
//   Só dispara quando status muda para 'completed'
//   Verifica referred_by no perfil do comprador
//   Calcula % da settings.referral_commission_percentage
```

---

## Sistema de Bate-Papo

### Visão Geral

Chat em tempo real com salas categorizadas, presença condicional, áudio HD, enquetes, imagens, reações e moderação.`ClientChat.tsx` (2176 linhas) e`AdminChat.tsx`.

### Tabelas do Chat

Tabela | Função
--- | ---
chat_rooms | Salas (chat/tópico), categorias, ícones, lock, pin
chat_messages | Mensagens com reply_to, audio_url, edited_at
chat_room_members | Membros com last_read_at para contagem de não-lidas
chat_message_reactions | Reações com emoji por mensagem/usuário
chat_message_reads | Confirmação de leitura (double-check)
chat_polls / poll_options / poll_votes | Enquetes com votação
seen_mentions | Rastreamento de menções @username


### Hooks Especializados

Hook | Função
--- | ---
useRoomPresence | Presença real na sala selecionada (Supabase Presence)
usePassiveRoomPresence | Presença passiva em todas as salas (contadores)
useChatPagePresence | Marca usuário como online na página de chat
useFakeOnlineUsers | Inflação de presença com usuários simulados
useTypingIndicator | Indicador 'digitando...' via canal Realtime
useMessageReactions | CRUD de reações em mensagens
useMessageReads | Confirmação de leitura (✓✓ azul)


### Funcionalidades Avançadas

```
// Tipos de sala
"chat" — Todos podem postar (respeitando lock)
"topic" — Leitura pública, postagem exclusiva para staff

// Categorias dinâmicas
Agrupadas visualmente com ícones customizáveis (emojis)

// Moderação
- Filtro de SQL Injection refinado (validateTextInput)
- Staff pode deletar qualquer mensagem
- Salas podem ser trancadas (is_locked)
- Mensagem fixada (pinned_message_id)

// Mídia
- Áudio: gravação via VoiceRecorder → Storage "chat-audio"
- Imagens: upload com compressão Canvas → Storage "chat-images"
- Lightbox para visualização em tela cheia

// Notificações automáticas
- Estoque novo → chat "Novidades" (trigger notify_stock_renewal)
- Produto marketplace → chat "Geral" + "Novidades" (trigger)
- Menções @username com badge de notificação
```

---

## Dashboards (Cliente & Admin)

### Dashboard do Cliente

Painel principal em `ClientDashboard.tsx` com saudação dinâmica, stats animados, pódio do ranking, ticker de vendas e carrossel VIP.

```
// Saudação dinâmica baseada na hora
getGreeting() → "Bom dia ☀️" / "Boa tarde 🌤️" / "Boa noite 🌙"

// Componentes do Dashboard
- MobileDashboardCards → cards otimizados para mobile
- TopRankingPodium → pódio 3D com efeitos visuais do top 3
- LiveTickerBar → ticker horizontal com últimas vendas (orders_ticker view)
- VipCarousel → carrossel de produtos em destaque do marketplace
- WelcomeBanners → banners configuráveis via settings

// Stats cards com ícones animados
AnimatedWallet, AnimatedPackage, AnimatedShoppingBag, AnimatedTrophy

// Fidelidade dinâmica
getLoyaltyBadge(points, dynamicLevels) → busca loyalty_levels do banco
```

### Dashboard Admin

```
// AdminDashboard.tsx — Painel administrativo
Componentes:
- DashboardWelcome → saudação + quick stats
- AnimatedStatsCards → 6 cards com variação % vs dia anterior
- DashboardSummaryCards → cards resumo (receita, retiradas, lucro)
- QuickActions → ações rápidas (novo produto, broadcast, etc.)
- RecentOrders → últimos pedidos com username
- SalesCharts → gráficos de vendas (Recharts)
- LiveActivityFeed → feed em tempo real de atividades

// Canais Realtime
admin-orders → atualiza pedidos + stats
admin-products → atualiza contagem de produtos
```

### Layout Responsivo

```
// DashboardLayout.tsx — Layout compartilhado
Desktop: sidebar fixa (250px) + conteúdo
Mobile: header colapsável + bottom tab bar

// Admin: 18 links na sidebar + CommandPalette (⌘K)
// Client: 10 links na sidebar

// Componentes mobile
MobileHeader / AdminMobileHeader → cabeçalho compacto
BottomTabBar / AdminBottomTabBar → navegação inferior
FloatingSupportButton → botão de suporte flutuante
FloatingTelegramBot → link para bot do Telegram
FloatingChatBanner → banner do chat (configurável)
```

---

## Sistema de Notificações

### Visão Geral

Notificações em tempo real com sino animado, sons customizáveis, deep linking e disparo automático via triggers do banco. Admin pode enviar notificações manuais e broadcasts.

### Tabela notifications

```
// Estrutura
{ user_id, title, message, type, icon, link, is_read, created_at }

// Tipos: "order" | "payment" | "support" | "system"
// Ícones: "shopping-cart" | "wallet" | "message-circle" | "headphones"
// Link: deep link para rota específica (ex: "/dashboard/orders")
```

### Triggers Automáticos

Trigger | Quando Dispara
--- | ---
notify_on_new_order | Novo pedido → notifica todos admins + cliente
notify_on_order_status_change | Mudança de status → notifica cliente
notify_on_deposit | Depósito confirmado → notifica cliente
notify_on_new_ticket | Novo ticket de suporte → notifica admins
notify_on_support_message | Nova mensagem de suporte → notifica contraparte


### Componentes

```
// NotificationBell — Sino com contador animado
useNotifications() → { notifications, unreadCount, markAsRead, markAllAsRead }
Realtime via RealtimeNotificationContext
Deep linking: clique → navega para n.link ou fallback por tipo

// Broadcast (Admin)
AdminNotifications → BroadcastForm + BroadcastProgress
Edge Function "send-broadcast" → envio em lotes para Telegram
BroadcastProgress → barra de progresso em tempo real

// Sons
useNotificationSound() → toca som em novas notificações
usePaymentNotifications() → som de pagamento confirmado
useFirstLoginSound() → som de boas-vindas no primeiro acesso
```

---

## CRM & Gestão de Usuários

### Visão Geral

Gestão completa de usuários com Perfil 360°, controle de saldos, segmentos, notas internas e gestão de roles.`AdminUsers.tsx` +`AdminCRM.tsx`.

### Perfil 360° (UserProfile360)

```
// Visão completa do usuário em um modal
- Dados pessoais: username, email, Telegram ID, avatar
- Financeiro: saldo, comissão, total de compras
- Fidelidade: pontos, nível, badges conquistados
- Histórico: pedidos, transações, tickets de suporte
- Notas internas: anotações da equipe (user_notes)
- Ações: ajustar saldo, enviar notificação, alterar role
```

### Controle de Saldo (UserBalanceModal)

```
// Operações de saldo pelo admin
- Adicionar saldo (type: 'bonus')
- Remover saldo (type: 'adjustment')
- Cada operação cria transaction com balance_after
- Notificação automática ao usuário
```

### Segmentos de Clientes

```
// CustomerSegments — Agrupamento dinâmico
Tabela: customer_segments + user_segments
Condições: baseadas em total_purchases, balance, created_at, etc.
Segmentos dinâmicos: recalculados automaticamente
Segmentos manuais: usuários adicionados manualmente
Uso: filtragem para broadcasts, relatórios, ações em massa
```

### Rastreabilidade Humana

```
// Feed de Atividade (AdminActivityLogs)
Tabela: activity_logs
Campos: user_id, action, entity_type, entity_id, details, ip_address
Exibe username em vez de UUID em todo o painel
Auditoria: login, compra, reembolso, alteração de role, etc.
```

---

## Financeiro & Comissões

### Visão Geral

Sistema financeiro com comissões por indicação, faturamento societário (50/50), retiradas de lucro e relatórios.`AdminCommissions.tsx`.

### Comissões por Indicação

```
// Fluxo automático (trigger process_referral_commission)
1. Pedido muda para 'completed'
2. Verifica se comprador tem referred_by no perfil
3. Busca % na settings.referral_commission_percentage (default 10%)
4. Calcula commission_amount = order.amount * %
5. Credita em profiles.commission_balance do referrer
6. Registra em referral_commissions + transactions
7. Notifica referrer

// Resgate de comissão (RPC redeem_commission_balance)
commission_balance → balance (transferência atômica)
Cria transaction type='commission_withdrawal'
```

### Faturamento Societário

```
// RPC get_shared_revenue() — Cálculo de lucro líquido
- shared_amount: receita dividida 50/50 entre sócios
- excluded_amount: itens marcados counts_for_revenue=false
- total_amount: receita bruta total
- Versões "today_*" para métricas diárias

// ProfitWithdrawals — Registro de retiradas
Tabela: profit_withdrawals (amount, created_by, description)
Somente admins com permissão especial podem marcar "Ganhos Individuais"
```

### Relatórios

```
// RPC get_transaction_summary()
total_deposits, total_purchases, total_refunds, 
total_commissions, total_bonuses, transaction_count

// RPC get_deposit_totals()
total_amount, deposit_count, today_amount, today_count
```

---

## Fidelidade & Badges

### Visão Geral

Sistema de fidelidade com níveis dinâmicos, pontos por compra, badges conquistáveis e benefícios por nível. Gerenciado em `AdminCRM.tsx` →`LoyaltyManagement`.

### Tabelas

Tabela | Função
--- | ---
loyalty_levels | Níveis (nome, min_points, ícone, cor, desconto, benefícios)
loyalty_points | Histórico de pontos (earn/spend, referência, descrição)
badges | Conquistas (condição, recompensa em pontos, ícone, cor)
user_badges | Badges conquistados por cada usuário
profiles.loyalty_points | Pontos acumulados do usuário
profiles.loyalty_level_id | Nível atual (FK para loyalty_levels)


```
// Condições de badges (condition_type)
"purchases" — Baseado em total_purchases
"points" — Baseado em loyalty_points  
"balance" — Baseado em saldo

// Exibição no Dashboard
getLoyaltyBadge(points, dynamicLevels) — Badge visual no header
TopRankingPodium — Pontos exibidos no pódio
```

---

## Sistema de Cupons

### Visão Geral

Cupons de desconto configuráveis com tipos percentual/fixo, limites de uso, valor mínimo e expiração. Admin: `AdminCoupons.tsx`.

### Tabelas

```
// coupons
{ code, discount_type, discount_value, min_purchase, max_uses, 
  current_uses, is_active, expires_at, description }

// discount_type: "percentage" | "fixed"
// Validação: is_active AND current_uses < max_uses AND NOT expired

// coupon_uses — Histórico de uso
{ coupon_id, user_id, order_id, discount_amount, used_at }
// Rastreável por pedido e usuário
```

### Fluxo na Loja

```
// ClientStore — Aplicação de cupom
1. Cliente digita código no campo de cupom
2. Validação: ativo? expirado? usos restantes? compra mínima?
3. Calcula desconto: percentage → amount * % | fixed → valor direto
4. Exibe preço com desconto no modal de confirmação
5. Ao comprar: registra coupon_uses, incrementa current_uses
6. order.coupon_id vincula ao cupom utilizado
```

---

## Integração Telegram Bot

### Visão Geral

Bot do Telegram integrado para compras, depósitos, consulta de saldo e notificações. Edge Function: `telegram-bot/index.ts`. Configuração: `AdminBotMenu.tsx`.

### Edge Functions do Telegram

Função | Responsabilidade
--- | ---
telegram-bot | Handler principal de webhooks do Telegram (mensagens, callbacks)
telegram-set-webhook | Configura URL de webhook no Telegram
send-telegram-notification | Envia notificação individual para usuário
send-broadcast | Broadcast em massa para todos os usuários com Telegram
notify-stock-telegram | Notifica canal de estoque novo


### Menu do Bot (AdminBotMenu)

```
// Tabela: bot_menu_config
{ button_key, title, callback_data, button_type, icon, 
  description, parent_key, sort_order, is_active, url }

// Tipos: "callback" (ação interna) | "url" (link externo)
// Hierarquia: parent_key permite sub-menus
// Admin pode reordenar, ativar/desativar botões
```

### Mini App (AdminMiniApp)

```
// Telegram Mini App integrado
Settings: mini_app_enabled, mini_app_features, mini_app_url
Acesso via MiniApp.tsx — versão simplificada da loja
Vinculação de conta obrigatória para operações financeiras
```

### FloatingTelegramBot

```
// Botão flutuante no dashboard do cliente
Busca settings.bot_username → link para t.me/botname
Exibido no canto inferior do layout
```

---

## Ferramentas Avançadas (Admin)

### Visão Geral

Painel de ferramentas em `AdminTools.tsx` com 4 tabs: Base de Conhecimento, Automações, Import/Export e Backups.

### Módulos

Módulo | Componente | Descrição
--- | --- | ---
FAQ | KnowledgeBase | Base de conhecimento com categorias, busca e contadores de utilidade
Automações | AutomationsManager | Regras automáticas (trigger → ação) com logs de execução
Import/Export | ImportExport | CSV import/export de produtos, pedidos, usuários, transações
Backups | BackupManager | Backup completo do banco com download e histórico


### Gateways de Pagamento (AdminGateways)

```
// PaymentGatewaysManager — Gestão completa
- CRUD de gateways com credenciais criptografadas
- GatewayConfigModal — configuração detalhada
- Teste de conexão via edge function "test-gateway"
- Prioridade, taxas, limites de depósito
- Modo sandbox para testes
```

### Configurações (AdminSettings)

```
// Tabela: settings (key-value JSONB)
Chaves principais:
- store_name, bot_username, mini_app_url
- referral_commission_percentage
- platform_owner_id (proprietário principal)
- role_permissions (RBAC dinâmico)
- welcome_banners (banners do dashboard)
- reseller_alert_enabled, support_enabled
- chat_banner_enabled
```

---

## Arquitetura de Banco de Dados

### Visão Geral

Banco PostgreSQL via Lovable Cloud com 30+ tabelas, Views seguras, RLS em todas as tabelas, 20+ funções SECURITY DEFINER e triggers automáticos.

### Tabelas Principais

Grupo | Tabelas
--- | ---
Usuários | profiles, user_roles, user_notes, user_badges, user_segments
Produtos | products, categories, marketplace_products, marketplace_purchases
Pedidos | orders, transactions, coupon_uses, coupons
Chat | chat_rooms, chat_messages, chat_room_members, chat_message_reactions, chat_message_reads, chat_polls, chat_poll_options, chat_poll_votes, seen_mentions
Suporte | support_tickets, support_messages, support_templates
Financeiro | payment_gateways, webhook_logs, referral_commissions, profit_withdrawals
Fidelidade | loyalty_levels, loyalty_points, badges
Notificações | notifications, broadcast_messages, broadcast_progress
Segurança | otp_codes, rate_limits, trusted_2fa_sessions, activity_logs
Config | settings, bot_menu_config, customer_segments, automations, automation_logs, backup_history, knowledge_base


### Views Seguras

```
// ranking_view — Expõe apenas dados públicos do ranking
Campos: id, user_id, username, avatar_url, total_purchases, loyalty_points
Sem: balance, email, dados sensíveis

// orders_ticker — View para ticker de vendas no dashboard
Campos: id, user_id, amount, product_name, card_brand, created_at

// products_public — View pública de produtos (sem dados sensíveis)
Campos: dados mascarados apenas
```

### Enums

```
// app_role: 'admin' | 'moderator' | 'support' | 'client'
// order_status: 'pending' | 'completed' | 'cancelled' | 'refunded'
// product_type: 'GG' | 'CC' | 'LOGIN' | 'COMBO'
// product_level: 'BLACK' | 'CLASSIC' | 'GOLD' | ... | 'AMEX'
// transaction_type: 'deposit' | 'purchase' | 'refund' | 'commission' | 'bonus' | 'commission_withdrawal' | 'adjustment'
```

### Padrões de RLS

```
// Padrão 1: Admin full access
has_role(auth.uid(), 'admin'::app_role) → ALL

// Padrão 2: Usuário vê apenas seus dados
auth.uid() = user_id → SELECT

// Padrão 3: Staff compartilhado
has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'moderator') 
  OR has_role(auth.uid(), 'support') → SELECT/UPDATE

// Padrão 4: Público condicional
is_active = true → SELECT (categorias, cupons, produtos)

// Padrão 5: Service-only (sem acesso direto)
USING (false) WITH CHECK (false) → rate_limits, otp_codes
```

### Funções RPC Principais

Função | Uso
--- | ---
has_role(uuid, role) | Verifica role sem recursão de RLS (SECURITY DEFINER)
get_user_role(uuid) | Retorna role do usuário
handle_new_user() | Trigger: cria perfil + role no cadastro
process_order_refund(uuid) | Reembolso atômico com lock
process_marketplace_refund(uuid) | Reembolso de produto VIP
process_referral_commission() | Trigger: comissão automática
redeem_commission_balance(uuid) | Resgate de comissão → saldo
get_shared_revenue() | Cálculo de faturamento societário
get_deposit_totals() | Totais de depósitos (geral + hoje)
get_transaction_summary() | Resumo por tipo de transação
get_purchased_product_data(uuid) | Dados sensíveis do pedido (owner-only)
validate_input(text) | Sanitização SQL/XSS no banco
generate_referral_code(text) | Gera código de indicação único


---

## Edge Functions & Backend

### Visão Geral

16 Edge Functions em Deno (TypeScript) servindo como backend serverless. Deploy automático via Lovable Cloud. Validação manual de JWT em funções protegidas.

### Catálogo Completo

Função | Grupo | Descrição
--- | --- | ---
payment-gateway | Pagamento | Hub unificado PIX (site + bot), suporta múltiplos gateways
payment-webhook | Pagamento | Recebe confirmações de gateways, credita saldo
check-pending-payments | Pagamento | Cron: verifica pendentes (fallback webhook)
pix-payment | Pagamento | Endpoint legado para PIX direto
gateway-credentials | Pagamento | CRUD de credenciais com AES-GCM
test-gateway | Pagamento | Testa conexão com gateway
telegram-bot | Telegram | Handler de webhooks do bot
telegram-set-webhook | Telegram | Configura webhook URL no Telegram
send-telegram-notification | Telegram | Notificação individual
send-broadcast | Telegram | Broadcast em massa com progresso
notify-stock-telegram | Telegram | Alerta de estoque novo
check-email-exists | Auth | Verifica se e-mail já está cadastrado
two-factor-auth | Auth | Gera/valida OTP para 2FA
send-recovery-email | Auth | E-mail de recuperação de senha
send-test-email | Auth | Testa configuração SMTP
redeem-commission | Financeiro | Resgate de comissão para saldo
cleanup-old-audio | Manutenção | Limpa áudios antigos do storage


### Secrets Configurados

```
// Secrets disponíveis nas Edge Functions
SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
SUPABASE_DB_URL, SUPABASE_PUBLISHABLE_KEY
TELEGRAM_BOT_TOKEN
GATEWAY_ENCRYPTION_KEY (AES-GCM para credenciais)
PIXGO_API_KEY
RESEND_API_KEY, SMTP_PASSWORD
LOVABLE_API_KEY
STRIPE_SECRET_KEY, ELEVENLABS_API_KEY
```

### Storage Buckets

Bucket | Público | Uso
--- | --- | ---
avatars | Sim | Fotos de perfil dos usuários
chat-audio | Sim | Mensagens de áudio do chat
chat-images | Sim | Imagens enviadas no chat
marketplace-images | Sim | Imagens de produtos do Mercado VIP
broadcast-images | Sim | Imagens para broadcasts
backups | Não | Backups do banco (acesso restrito)


---

## Realtime — Sincronização em Tempo Real

### Visão Geral

A plataforma opera sob política de **"Realtime em Tudo"**, utilizando Supabase Realtime para sincronização instantânea em todos os módulos, eliminando recarregamento manual.

### Canais Ativos

Canal | Tabela | Módulo
--- | --- | ---
ranking-updates | profiles | Ranking — posições atualizadas
admin-orders | orders | Dashboard Admin — pedidos
admin-products | products | Dashboard Admin — estoque
store-products | products | Loja — estoque atualizado
admin-support-tickets | support_tickets | Suporte Admin
support-messages-* | support_messages | Chat de suporte em tempo real
support-unread-notifications | support_messages | Contador de não-lidas
chat-messages-* | chat_messages | Chat — novas mensagens
typing-* | Presence | Chat — indicador de digitação
room-presence-* | Presence | Chat — presença online
user-notifications | notifications | Sino de notificações
payment-confirmed | transactions | Confirmação de pagamento


### Padrão de Implementação

```
// Padrão universal de canal Realtime
useEffect(() => {
  fetchData(); // Fetch inicial

  const channel = supabase
    .channel("unique-channel-name")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "table_name" },
      (payload) => {
        // Opção 1: Re-fetch completo
        fetchData();
        // Opção 2: Atualização incremental
        setData(prev => [...prev, payload.new]);
      }
    )
    .subscribe();

  return () => supabase.removeChannel(channel);
}, []);

// Presença (Presence API)
const channel = supabase.channel("room-presence")
  .on("presence", { event: "sync" }, () => {
    const state = channel.presenceState();
    setOnlineUsers(Object.keys(state).length);
  })
  .subscribe(async (status) => {
    if (status === "SUBSCRIBED") {
      await channel.track({ user_id, username });
    }
  });
```

---

## Rotas & Lazy Loading

### Mapa de Rotas

Rota | Componente | Tipo
--- | --- | ---
/ | Index (Landing) | Público
/auth | Auth (Login/Register) | Público
/reset-password | ResetPassword | Público
/mini-app | MiniApp (Telegram) | Público
/dashboard | ClientDashboard | Protegida (client)
/dashboard/store | ClientStore | Protegida
/dashboard/marketplace | ClientMarketplace | Protegida
/dashboard/backpack | ClientBackpack | Protegida
/dashboard/orders | ClientOrders | Protegida
/dashboard/balance | ClientBalance | Protegida
/dashboard/ranking | ClientRanking | Protegida
/dashboard/chat | ClientChat | Protegida
/dashboard/support | ClientSupport | Protegida
/dashboard/profile | ClientProfile | Protegida
/admin | AdminDashboard | Staff only
/admin/products | AdminProducts | Staff (RBAC)
/admin/orders | AdminOrders | Staff (RBAC)
/admin/users | AdminUsers | Staff (RBAC)
/admin/crm | AdminCRM | Admin only
/admin/transactions | AdminTransactions | Admin only
/admin/commissions | AdminCommissions | Admin only
/admin/chat | AdminChat | Staff (RBAC)
/admin/notifications | AdminNotifications | Admin only
/admin/support | AdminSupport | Staff (RBAC)
/admin/activity | AdminActivityLogs | Admin only
/admin/gateways | AdminGateways | Admin only
/admin/marketplace | AdminMarketplace | Admin only
/admin/coupons | AdminCoupons | Admin only
/admin/tools | AdminTools | Admin only
/admin/docs | AdminDocs | Staff (RBAC)
/admin/settings | AdminSettings | Admin only


### Otimização

```
// Lazy Loading — Todas as páginas internas
const ClientDashboard = lazy(() => import("./pages/client/ClientDashboard"));
// Páginas públicas (Index, Auth) carregam eager (first-visit)

// Suspense com PageLoader
<Suspense fallback={<PageLoader />}>
  <Routes>...</Routes>
</Suspense>

// ProtectedRoute — Wrapper de autenticação
<ProtectedRoute requireAuth requireStaff>
  <AdminDashboard />
</ProtectedRoute>

// Providers hierárquicos
AuthProvider → RolePermissionsProvider → RealtimeNotificationProvider
  → TooltipProvider → BrowserRouter → ErrorBoundary
```

---

## Ícones SVG Animados — Detalhes Completos

Todos os ícones dos Stats Cards e menus são **SVGs customizados animados com Framer Motion**. Cada ícone é construído peça por peça com animações de entrada e loops infinitos.

### 📦 AnimatedPackage (Caixa 3D)

Usado no card "Total Produtos". Caixa isométrica com fita animada.

```
// Arquivo: src/components/animated/AnimatedIcons.tsx
// Uso: <AnimatedPackage size={36} />

// Estrutura SVG (viewBox 0 0 64 64):
// 1. Corpo da caixa — path isométrico com gradiente
<motion.path d="M8 22L32 10L56 22V48L32 58L8 48V22Z"
  fill="url(#boxGrad)"  // gradiente primary→accent 12% opacidade
  stroke="hsl(var(--primary) / 0.3)"
  initial={{ scale: 0.7, opacity: 0 }}
  animate={{ scale: 1, opacity: 1 }}
  transition={{ type: "spring", stiffness: 200 }}
/>

// 2. Linhas divisórias — pathLength animation
<motion.line x1="32" y1="34" x2="32" y2="58"  // linha vertical
  initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
  transition={{ delay: 0.4, duration: 0.5 }}
/>

// 3. Fita animada — dash offset infinito (efeito de movimento)
<motion.path d="M20 16L32 22L44 16"
  stroke="hsl(var(--primary))" strokeWidth="2"
  strokeDasharray="5 5"
  animate={{ strokeDashoffset: [0, -20] }}
  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
/>

// 4. Sparkle — pulso de brilho
<motion.circle cx="44" cy="14" r="2"
  fill="hsl(var(--primary))"
  animate={{ opacity: [0, 1, 0], scale: [0.5, 1.5, 0.5] }}
  transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
/>

// Hover: scale 1.1 + rotate 3°
whileHover={{ scale: 1.1, rotate: 3 }}
```

### 🛍️ AnimatedShoppingBag (Sacola)

Usado no card "Pedidos". Sacola com alça desenhada e estrela pulsante.

```
// Arquivo: src/components/animated/AnimatedIcons.tsx
// Uso: <AnimatedShoppingBag size={36} />

// 1. Corpo da sacola — spring entry
<motion.path d="M12 24L16 54C16...H44C46...L52 24H12Z"
  fill="url(#bagGrad)"  // gradiente primary→accent 12%
  initial={{ y: 10, opacity: 0 }}
  animate={{ y: 0, opacity: 1 }}
  transition={{ type: "spring", stiffness: 200 }}
/>

// 2. Alça — path drawing animation
<motion.path d="M24 24V16C24 11.58 27.58 8 32 8C36.42 8 40 11.58 40 16V24"
  stroke="hsl(var(--primary))" strokeWidth="2.5"
  initial={{ pathLength: 0 }}
  animate={{ pathLength: 1 }}
  transition={{ delay: 0.3, duration: 0.8 }}
/>

// 3. Estrela/sparkle central — pulso infinito
<motion.path d="M32 36L34 40L38 41L34 42L32 46L30 42L26 41L30 40Z"
  fill="hsl(var(--primary))"
  animate={{ scale: [1, 1.3, 1], opacity: [0.7, 1, 0.7] }}
  transition={{ duration: 2, repeat: Infinity }}
/>

// Hover: scale 1.1 + y: -2 (flutua pra cima)
whileHover={{ scale: 1.1, y: -2 }}
```

### 👥 AnimatedUsers (Pessoas)

Usado no card "Usuários". 3 silhuetas com pulse ring.

```
// Arquivo: src/components/animated/AnimatedAdminIcons.tsx
// Uso: <AnimatedUsers size={36} />

// 1. Pessoa central — cabeça (circle) + corpo (path arc)
<motion.circle cx="32" cy="20" r="8"
  fill="hsl(var(--primary) / 0.2)"
  initial={{ scale: 0 }} animate={{ scale: 1 }}
  transition={{ type: "spring", stiffness: 200 }}
/>
<motion.path d="M18 48C18 40.268 24.268 34 32 34..."
  initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
  transition={{ delay: 0.3, duration: 0.6 }}
/>

// 2. Pessoa esquerda — slide da esquerda
<motion.circle cx="16" cy="24" r="6"
  fill="hsl(var(--accent) / 0.15)"
  initial={{ x: -10, opacity: 0 }}
  animate={{ x: 0, opacity: 1 }}
  transition={{ delay: 0.4, type: "spring" }}
/>

// 3. Pessoa direita — slide da direita
<motion.circle cx="48" cy="24" r="6"
  initial={{ x: 10, opacity: 0 }}
  animate={{ x: 0, opacity: 1 }}
  transition={{ delay: 0.5, type: "spring" }}
/>

// 4. Pulse ring — anel pulsante expandindo
<motion.circle cx="32" cy="20" r="12"
  fill="none" stroke="hsl(var(--primary) / 0.2)"
  animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
  transition={{ duration: 3, repeat: Infinity }}
/>
```

### 💰 AnimatedWallet (Carteira)

Usado no card "Faturamento". Carteira com moedas flutuantes.

```
// Arquivo: src/components/animated/AnimatedIcons.tsx
// Uso: <AnimatedWallet size={36} />

// 1. Corpo da carteira — spring entry
<motion.rect x="6" y="16" width="48" height="36" rx="6"
  fill="url(#walletGrad)"  // gradiente primary→accent 10%
  stroke="hsl(var(--primary) / 0.3)"
  initial={{ scale: 0.8 }} animate={{ scale: 1 }}
  transition={{ type: "spring", stiffness: 200 }}
/>

// 2. Aba superior — scale Y animation
<motion.path d="M6 22C6 18.69..."
  fill="hsl(var(--primary) / 0.2)"
  initial={{ scaleY: 0 }} animate={{ scaleY: 1 }}
  transition={{ delay: 0.2 }}
/>

// 3. Botão/fecho — pulso infinito
<motion.circle cx="50" cy="34" r="5"
  fill="hsl(var(--primary))"
  animate={{ scale: [1, 1.2, 1] }}
  transition={{ duration: 2, repeat: Infinity, repeatDelay: 2 }}
/>

// 4. Moeda 1 flutuando — bounce vertical + "$"
<motion.circle cx="20" cy="10" r="6"
  fill="hsl(var(--primary) / 0.8)"
  animate={{ y: [0, -4, 0], opacity: 1 }}
  transition={{ delay: 0.5, duration: 2, repeat: Infinity, repeatType: "reverse" }}
/>
<motion.text x="20" y="13" fontSize="8">$</motion.text>

// 5. Moeda 2 — ritmo diferente (2.5s)
<motion.circle cx="34" cy="8" r="5"
  fill="hsl(var(--accent) / 0.6)"
  animate={{ y: [0, -3, 0] }}
  transition={{ delay: 0.8, duration: 2.5, repeat: Infinity, repeatType: "reverse" }}
/>
```

### 🏆 AnimatedTrophy (Troféu)

Usado no ranking e menus. Troféu com estrela giratória e sparkles.

```
// Arquivo: src/components/animated/AnimatedIcons.tsx
// Uso: <AnimatedTrophy size={36} />

// 1. Corpo do troféu — spring bounce
<motion.path d="M20 8H44V28C44 34.63..."
  fill="url(#trophyGrad)"
  initial={{ scale: 0, y: 10 }}
  animate={{ scale: 1, y: 0 }}
  transition={{ type: "spring", stiffness: 200 }}
/>

// 2. Alças — path drawing esquerda e direita
<motion.path d="M20 14H14C11.79..."  // esquerda
  initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
  transition={{ delay: 0.4, duration: 0.6 }}
/>

// 3. Base — scaleX progressivo
<motion.rect x="26" y="40" width="12" height="4"
  initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}
  transition={{ delay: 0.6 }}
/>

// 4. Estrela central — rotação + scale infinito
<motion.path d="M32 16L34 22L40 23..."
  fill="hsl(var(--primary))"
  animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
  transition={{ duration: 3, repeat: Infinity }}
  style={{ transformOrigin: "32px 24px" }}
/>

// 5. Sparkles — 3 pontos com fade+scale escalonados
{sparkles}.map → animate={{ opacity: [0,1,0], scale: [0,1.5,0] }}
  transition={{ delay: spark.delay, duration: 1.5, repeat: Infinity, repeatDelay: 2 }}
/>
```

### 💳 AnimatedCreditCard

Usado em contextos de pagamento. Card com shimmer sweep.

```
// 1. Corpo — spring scale
initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}

// 2. Faixa magnética — scaleX
initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} delay: 0.3

// 3. Chip — pisca infinito
animate={{ opacity: [0, 1, 0.7, 1] }}
transition={{ delay: 0.5, duration: 1, repeat: Infinity, repeatDelay: 3 }}

// 4. Números — dots com stagger entry
{[0,1,2,3].map(group => transition={{ delay: 0.6 + group * 0.1 }})}

// 5. Shimmer sweep — rect deslizando horizontalmente
<motion.rect fill="url(#shimmer)"
  initial={{ x: -20 }} animate={{ x: 84 }}
  transition={{ duration: 2, repeat: Infinity, repeatDelay: 4 }}
/>

// Hover: scale 1.1 + rotate -5°
```

### 👑 AnimatedCrown (CRM)

```
// Jóias pulsantes nos 3 pontos da coroa
animate={{ scale: [1, 1.2, 1] }}
transition={{ delay: 0.5 + i * 0.1, duration: 2, repeat: Infinity }}

// Sparkle estrela no topo
animate={{ scale: [1, 1.3, 1], opacity: [0.7, 1, 0.7] }}
transition={{ duration: 2, repeat: Infinity }}

// Hover: scale 1.1 + y: -2
```

### ⚙️ AnimatedGear (Engrenagem)

```
// Rotação contínua lenta (20s por volta)
animate={{ rotate: 360 }}
transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
transformOrigin: "32px 32px"

// Centro pulsante
animate={{ opacity: [0.5, 1, 0.5] }}
transition={{ duration: 2, repeat: Infinity }}
```

### 🔧 AnimatedWrench (Chave)

```
// Entrada com rotação
initial={{ rotate: -30, opacity: 0 }}
animate={{ rotate: 0, opacity: 1 }}
transition={{ type: "spring", stiffness: 150 }}

// Sparkles nos cantos
animate={{ opacity: [0, 1, 0], scale: [0.5, 1.5, 0.5] }}

// Hover: scale 1.1 + rotate -10° (spring 300)
```

### 🪙 AnimatedCoins (Moedas)

```
// Stack de 3 ellipses com stagger
{[0,1,2].map(i => 
  initial={{ scaleX: 0, opacity: 0 }}
  animate={{ scaleX: 1, opacity: 1 }}
  transition={{ delay: 0.1 * i, type: "spring" }}
)}

// Moeda flutuante com "$"
animate={{ y: [0, -5, 0] }}
transition={{ delay: 0.5, duration: 2, repeat: Infinity, repeatType: "reverse" }}
```

### 💬 AnimatedChat (Bolhas)

```
// 2 balões de chat sobrepostos
// Bolha 1: spring scale | Bolha 2: slide da direita (delay 0.3)

// Typing dots — 3 bolinhas saltando
{[0,1,2].map(i =>
  animate={{ y: [0, -3, 0] }}
  transition={{ delay: i * 0.15, duration: 0.6, repeat: Infinity, repeatDelay: 1.5 }}
)}
```

### 🔔 AnimatedBell (Sino)

```
// Shake do sino (6 keyframes)
animate={{ rotate: [0, 8, -8, 5, -5, 0] }}
transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 4 }}
transformOrigin: "32px 8px"

// Dot de notificação vermelho pulsante
<motion.circle cx="46" cy="14" r="5" fill="hsl(var(--destructive))"
  animate={{ scale: [1, 1.2, 1] }}
  transition={{ duration: 1.5, repeat: Infinity }}

// Ondas de som
animate={{ opacity: [0, 0.7, 0] }}
transition={{ delay: i * 0.3, duration: 1.5, repeat: Infinity, repeatDelay: 3 }}
```

### 📐 Padrão Técnico Comum

```
// Todos os ícones seguem este padrão:
interface AnimatedIconProps {
  size?: number;      // default: 48
  className?: string;
}

// Cores: SEMPRE usam tokens CSS HSL
fill="hsl(var(--primary) / 0.2)"    // nunca hex direto
stroke="hsl(var(--primary) / 0.3)"

// Gradientes: definidos em <defs> com id único
<linearGradient id="boxGrad">
  <stop offset="0%" stopColor="hsl(var(--primary) / 0.12)" />
  <stop offset="100%" stopColor="hsl(var(--accent) / 0.12)" />
</linearGradient>

// ViewBox: sempre 0 0 64 64
// Spring stiffness padrão: 200
// Delays escalonados: 0.1s, 0.2s, 0.3s...
// Sparkles: opacity[0,1,0] + scale[0.5,1.5,0.5]
```

---

## Landing Page — Estrutura Completa

### Visão Geral

Página inicial (`Index.tsx`) composta por 6 seções modulares. Estética cyberpunk/hacker com efeito Matrix Rain e tipografia monospace.

### Componentes

Componente | Descrição
--- | ---
Header | Navbar fixa com blur ao scroll, logo GG, links âncora (Recursos, Depoimentos, FAQ), botão Login/Dashboard
Hero | Efeito Matrix Rain (colunas de caracteres japoneses + hex caindo), typing effect no título, parallax com useScroll, botão CTA com glow
Stats | Contadores animados (scroll-triggered) com métricas do sistema
Features | Grid de cards com ícones animados descrevendo funcionalidades
Testimonials | Carrossel de depoimentos de clientes com avatares
FAQ | Accordion com perguntas frequentes (shadcn Accordion)
Footer | Rodapé com links e créditos


### Hero — Efeitos Visuais

```
// Matrix Rain — Colunas de caracteres caindo
function MatrixColumn({ delay, left }) {
  const chars = "アイウエオカキクケコ0123456789ABCDEF<>{}[]";
  return (
    <motion.div
      initial={{ y: "-100%" }}
      animate={{ y: "100vh" }}
      transition={{ duration: 8 + Math.random() * 6, delay, repeat: Infinity, ease: "linear" }}
      className="absolute font-mono text-[10px] text-cyber/20"
      style={{ left }}
    />
  );
}

// useTypingEffect — Efeito de digitação no título
function useTypingEffect(text, speed = 40, delay = 0) {
  // Incrementa caractere a caractere em intervalos de 40ms
}

// Parallax no hero via useScroll + useTransform
const { scrollYProgress } = useScroll();
const y = useTransform(scrollYProgress, [0, 1], [0, -200]);
```

### Header — Comportamento

```
// Blur progressivo no scroll
const [scrolled, setScrolled] = useState(false);
useEffect(() => {
  const onScroll = () => setScrolled(window.scrollY > 20);
  window.addEventListener("scroll", onScroll, { passive: true });
}, []);

// scrolled → bg-background/95 backdrop-blur-sm border-b
// !scrolled → bg-transparent

// Login/Dashboard inteligente: exibe "Dashboard" se logado, "Entrar" se não
{user ? (
  <Button onClick={() => navigate("/dashboard")}>Dashboard</Button>
) : (
  <Button onClick={() => navigate("/auth")}>Entrar</Button>
)}
```

---

## Interface Mobile — Headers, Tabs & Responsivo

### Visão Geral

Design mobile-first com header compacto, bottom tab bar estilo Mini App e layout adaptativo. Detecção via `useIsMobile()` (breakpoint md: 768px).

### MobileHeader (Cliente)

```
// Header fixo com blur — MobileHeader.tsx
<div className="md:hidden fixed top-0 left-0 right-0 z-50">
  <div className="bg-card/90 backdrop-blur-xl border-b border-border">
    {/* Avatar (9x9) + Saudação "Olá 👋" com mãozinha animada */}
    <motion.span
      animate={{ rotate: [0, 14, -8, 14, -4, 10, 0] }}
      transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 3 }}
    >👋</motion.span>
    
    {/* Pill de saldo (R$ X.XX) clicável → navega para balance */}
    <motion.button whileTap={{ scale: 0.95 }}
      className="bg-primary/10 border border-primary/20 rounded-full">
      R$ {balance}
    </motion.button>
    
    {/* NotificationBell + Settings icon */}
  </div>
  
  {/* LiveTickerBar abaixo do header (apenas no /dashboard) */}
  {isDashboard && <LiveTickerBar />}
</div>
```

### BottomTabBar (Cliente)

```
// Barra inferior com 5 tabs — BottomTabBar.tsx
const mainTabs = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Início", color: "text-red-500" },
  { to: "/dashboard/store", icon: Package, label: "Loja", color: "text-blue-500" },
  { to: "/dashboard/balance", icon: Wallet, label: "Saldo", highlight: true, color: "text-emerald-500" },
  { to: "/dashboard/marketplace", icon: Crown, label: "Mercado", color: "text-yellow-500" },
];
// 5º botão "Mais" → abre painel com tabs extras

// Saldo tem "highlight: true" → visual diferenciado
// Efeito Neon glow nos ícones ativos
// AnimatePresence no painel "Mais"
// Ícones com drop-shadow colorido e flutuação
// safe-area-inset-bottom para dispositivos com notch
```

### AdminMobileHeader & AdminBottomTabBar
Mesmo padrão do cliente mas com links admin (Dashboard, Produtos, Pedidos, Usuários, Mais)Efeito "Snake RGB" no nome do admin no headerPainel "Mais" com todas as 18 rotas administrativasBadge de contagem de notificações no sino
### Padding do Conteúdo

```
// DashboardLayout — Padding adaptativo
<main className={cn(
  "flex-1 overflow-y-auto overflow-x-hidden",
  showMiniApp
    ? "px-4 pt-[120px] pb-20"  // Mobile: espaço para header + ticker + bottom bar
    : "md:p-8 p-4 pt-20 md:pt-8"  // Desktop: padding normal
)} />
```

---

## Perfil do Usuário & Upload de Avatar

### ClientProfile.tsx

Página completa de perfil com edição de dados, avatar, código de indicação e estatísticas.

### Seções do Perfil
**Avatar:** Upload via `AvatarUpload` com preview, remoção e compressão**Dados:** Username, nome completo (editáveis), email (somente leitura)**Código de Indicação:** Botão copiar + compartilhar + contagem de indicados**Nível de Fidelidade:** Badge dinâmico com ícone e cor por nível**Stats Cards:** Saldo, total de compras, pontos, data de cadastro (AnimatedCounter)**Segurança:** Toggle de 2FA (ativa/desativa via edge function)
### AvatarUpload — Componente

```
// AvatarUpload.tsx — Upload de foto de perfil
// Validação: PNG, JPG, JPEG, GIF. Max: 5MB
const ACCEPTED_FORMATS = ["image/png", "image/jpeg", "image/jpg", "image/gif"];
const MAX_SIZE_MB = 5;

// Fluxo:
// 1. Clique na câmera ou no avatar → abre file picker
// 2. Valida formato e tamanho
// 3. Upload para Storage bucket "avatars" (path: {userId}/{timestamp}.ext)
// 4. Atualiza profiles.avatar_url com URL pública
// 5. Refresh do perfil via callback onAvatarUpdated

// Modo compact (perfil) vs modo normal
// Botão de remover avatar com confirmação
// Loader durante upload (Loader2 spinning)
// Avatar com ring-2 ring-primary/20 e fallback de iniciais
```

### AnimatedCounter

```
// Contagem incremental animada para valores numéricos
function AnimatedCounter({ value, prefix = "" }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    // Incremento em 40 passos ao longo de 1.2s
    let step = 0;
    const interval = setInterval(() => {
      step++;
      setDisplay(Math.ceil((value * step) / 40));
      if (step >= 40) clearInterval(interval);
    }, 30);
    return () => clearInterval(interval);
  }, [value]);
  return <span>{prefix}{display}</span>;
}
```

---

## Welcome Banners, Live Ticker & VIP Carousel

### WelcomeBanners

Banners configuráveis via `settings.welcome_banners`, exibidos apenas no dashboard.

```
// 2 tipos de banner configuráveis:
banner_offline: { title, message, enabled }  // Aviso amarelo com AlertTriangle
banner_support: { title, message, enabled }  // Aviso azul com MessageCircle

// Estilos por tipo:
"offline-orders": borderColor: "border-yellow-500/30", bgGlow: "bg-yellow-500/5"
"support-info":   borderColor: "border-sky-500/30",    bgGlow: "bg-sky-500/5"

// Dismissível: botão X + AnimatePresence para saída suave
// Barra decorativa no topo: bg-gradient-to-r animada
```

### LiveTickerBar

Ticker horizontal de atividade recente no header mobile, com atualização Realtime.

```
// LiveTickerBar.tsx — Ticker de vendas em tempo real
// Dados: View orders_ticker + Realtime INSERT

interface TickerItem {
  type: "purchase" | "achievement" | "level_up" | "streak";
  username: string;
  message: string;  // "comprou Visa Gold"
  amount?: number;
}

// Realtime: canal "ticker-orders" escuta INSERT em orders
// Resolve username via profiles query
// Animação: scroll horizontal contínuo via CSS
// Pausa no hover (isPaused state)
// Ícones: Radio (ao vivo), Zap (compra), Trophy (conquista)
// Inclui NotificationBell integrado no canto
```

### VipCarousel

Carrossel automático de produtos VIP em destaque no dashboard.

```
// VipCarousel.tsx — Carrossel com Embla + Autoplay
const [emblaRef] = useEmblaCarousel(
  { loop: true, align: "start", dragFree: true },
  [Autoplay({ delay: 3500, stopOnInteraction: true, stopOnMouseEnter: true })]
);

// Ordenado por sold_count descendente
// Cards com:
//   - Imagem (h-24 sm:h-32) com overlay gradiente
//   - Badge "GRÁTIS" pulsante se preço = 0
//   - Preço com desconto riscado
//   - Sold count com ícone Flame
// Coroa animada (rotate: [0, 10, -10, 0]) no header
// Badge "HOT" pulsante (animate-pulse)
// Botões de navegação prev/next com hover scale
// Card com borda yellow-500/20 e bg animado com opacity [0.5, 0.8, 0.5]
```

---

## Ferramentas Admin — Backup, Automações, Import/Export, FAQ

### AdminTools.tsx

Página com 4 abas: Base de Conhecimento, Automações, Import/Export, Backup. Ícone animado `AnimatedWrench` no header.

### 📚 Base de Conhecimento (KnowledgeBase)
Tabela: `knowledge_base`CRUD de artigos com Markdown editor (`@uiw/react-md-editor`)Categorias, tags, slug auto-geradoContadores: views, helpful, not_helpfulToggle publicar/despublicar
### ⚡ Automações (AutomationsManager)
Tabela: `automations` + `automation_logs`Trigger types: evento no banco, cron, ação manualAction types: notificação, webhook, emailHistórico de execuções com status e erro
### 📊 Import/Export (ImportExport)
Export de tabelas para CSV/JSONImport de produtos via CSV com `BulkCardImport`Importação em massa de cartões com detecção automática de bandeira via BINPreview antes de confirmar importação
### 💾 Backup (BackupManager)
Tabela: `backup_history`Storage bucket: `backups` (privado)Backup seletivo por tabelasDownload de backups anterioresHistórico com tamanho, total de registros, status
---

## Configurações do Sistema

### AdminSettings.tsx

Central de configurações com múltiplas abas. Ícone animado `AnimatedGear` (rotação contínua 20s). Admin Master (MASTER_ADMIN_ID) tem permissões extras.

### Abas de Configuração

Aba | Configurações
--- | ---
Loja | Nome da loja, bot Telegram username, usuário de suporte
Menu GG | Textos do menu do bot: header, regras, checkers, preços, como usar
Comissões | Percentual de comissão por indicação (settings.referral_commission_percentage)
Banners | Welcome banners: título, mensagem, ativo/inativo para cada banner
SMTP | Configuração de email: host, porta, user, pass, from — com botão de teste
2FA | Habilitar/desabilitar 2FA globalmente para todos os usuários
Roles | RolePermissionsCard: configurar rotas permitidas por role (moderator, support)


### Permissões Dinâmicas (RolePermissionsCard)

```
// Armazenado em settings.key = "role_permissions"
// Admin pode ligar/desligar rotas para moderator e support
// Exemplo: moderator pode acessar /admin/orders mas não /admin/gateways
// RolePermissionsContext lê essas configurações
// canAccessRoute(role, path) → boolean
// DashboardLayout filtra links visíveis baseado no role
```

---

## Sistema de Skeletons (Loading States)

### Visão Geral

Cada módulo tem skeletons personalizados que refletem a estrutura real da página, proporcionando feedback instantâneo e reduzindo perceived loading time.

### Catálogo de Skeletons

Arquivo | Skeletons
--- | ---
AdminSkeletons.tsx | AdminDashboardSkeleton, AdminProductsSkeleton, AdminOrdersSkeleton
ChatSkeletons.tsx | ChatPageSkeleton (com ChatShimmer, RoomListSkeleton, MessagesSkeleton, ChatIndicators)
ClientSkeletons.tsx | ProfileSkeleton, BalanceSkeleton, OrdersSkeleton
DashboardSkeleton.tsx | DashboardSkeleton (cliente: stats + pódio + ticker)
OrderSkeletons.tsx | OrderDetailSkeleton, OrderListSkeleton
RankingSkeletons.tsx | RankingItemSkeleton, RankingSkeleton (header + card + 8 itens)
StoreSkeletons.tsx | StoreGridSkeleton, StoreFilterSkeleton
SupportSkeletons.tsx | SupportTicketSkeleton, SupportChatSkeleton
UserSkeletons.tsx | UserTableSkeleton, UserProfileSkeleton


### ContentTransition

```
// Wrapper que alterna skeleton ↔ conteúdo com AnimatePresence
<ContentTransition isLoading={isLoading} skeleton={<CustomSkeleton />}>
  {/* Conteúdo real renderizado após loading */}
</ContentTransition>

// Skeleton base: shimmer animado via Tailwind
<Skeleton className="h-4 w-28" />  // animate-pulse embutido no shadcn
```

---

## Command Palette (⌘K)

### Visão Geral

Paleta de comandos estilo Spotlight/VS Code ativada via `Ctrl+K` ou `⌘K`. Disponível apenas para admins. Usa componente `cmdk` (shadcn Command).

### Funcionalidades

```
// CommandPalette.tsx — 3 grupos de comandos
// 1. "navigation" — Navegação rápida para qualquer rota admin
//    Dashboard, Produtos, Pedidos, Usuários, CRM, Transações...
//    Cada item tem ícone + título + description + keywords

// 2. "actions" — Ações rápidas
//    Novo produto, Nova notificação, Broadcast, etc.

// 3. "quick" — Acessos rápidos
//    Painel cliente, Ranking, Marketplace

// Atalho global
useEffect(() => {
  const down = (e: KeyboardEvent) => {
    if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      setOpen(toggle);
    }
  };
  document.addEventListener("keydown", down);
}, []);

// Busca: filtra por title, description e keywords
// Execução: fecha paleta + navega/executa ação
```

---

## Tratamento de Erros & ErrorBoundary

### ErrorBoundary

```
// ErrorBoundary.tsx — Captura erros React
// Envolve todo o <Routes> no App.tsx

// Detecção especial de "chunk error" (lazy loading)
const isChunkError = error?.message?.includes("Importing a module")
  || error?.message?.includes("Failed to fetch")
  || error?.message?.includes("dynamically imported module");

// Chunk error → botão "Recarregar" (window.location.reload)
// Outro erro → botão "Tentar novamente" (reset state)
// Exibe mensagem amigável com ícone e descrição
```

### Padrões de Erro
**Queries:** TanStack Query com retry automático (3x default)**Supabase:** `if (error) throw error` + toast.error()**Edge Functions:** try/catch com JSON response { error: "mensagem" }**Formulários:** Validação client-side via `validateTextInput()`**Auth:** Cooldown progressivo após falhas consecutivas**Pagamento:** Fallback cron se webhook falhar + retry automático
---

## PWA, SEO & Performance

### PWA (Progressive Web App)

```
// vite-plugin-pwa configurado
// public/manifest.json — manifest da PWA
// Permite instalação como app nativo
// Service Worker para cache de assets

// Meta tags no index.html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="theme-color" content="#0a0a0a" />
<link rel="manifest" href="/manifest.json" />
```

### SEO
`robots.txt` configurado para permitir indexaçãoHTML semântico com tags corretasLanding page com meta description otimizadaAlt text em imagens
### Performance
**Lazy Loading:** Todas as rotas internas via `React.lazy()`**Suspense:** PageLoader com logo GG como fallback**QueryClient:** TanStack Query com cache inteligente**Imagens:** Compressão canvas antes de upload (chat, suporte)**Realtime:** Channels com cleanup no useEffect return**SVG Icons:** viewBox 0 0 64 64 otimizado, gradientes em defs**CSS:** Tailwind CSS purgado — apenas classes usadas no bundle**GPU:** `willChange: "transform"` nas animações pesadas (coroas, partículas)
---

## Pedidos & Transações (Admin)

### AdminOrders
Lista de todos os pedidos com username do comprador (resolve via profiles)Filtros: status (pending/completed/cancelled/refunded), busca por usernameAções: reembolso atômico via RPC `process_order_refund()`Modal de detalhes com dados do produto (product_data JSON)Paginação e realtime updates
### AdminTransactions
Histórico completo de transações financeirasTipos: deposit, purchase, refund, commission, bonus, adjustment, commission_withdrawalFiltro por tipo com badges coloridosExibe username em vez de UUIDSummary cards via RPC `get_transaction_summary()`Export para CSV
---

## Componentes Flutuantes

### Componentes Globais

3 componentes flutuantes no App.tsx, visíveis em todas as páginas:

### FloatingSupportButton
Botão circular com gradiente red-500 → red-600Badge de não-lidas com pulse ring animationAbre SupportChatWidget (glassmorphism card)Oculto em /dashboard/chat e /admin/supportRespeita setting `support_enabled`
### FloatingTelegramBot
Ícone do Telegram com link externo para o botBusca username do bot via `settings.store.telegram_bot`Visível apenas para clientes logados na landing
### FloatingChatBanner
Banner fixo promovendo o Bate-PapoConfigurável via `settings.chat_banner_enabled`Dismissível com localStorage para não reaparecerAnimatePresence para entrada/saída suave
---
