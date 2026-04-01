# Content from https://ggstoree.com/docs.html

# 📋 GG Store — Documentação Técnica Completa

Gerado automaticamente. Última atualização: abril 2026. Documento estático — sem JavaScript.

* * *

## 🎨 1\. Identidade Visual

#### Paleta de Cores (HSL)

| Token | HSL | Uso |
| --- | --- | --- |
| `primary` | `0 85% 55%` | Vermelho principal, CTAs |
| `accent` | `0 75% 45%` | Vermelho secundário, hover |
| `background` | `0 0% 4%` | Fundo principal |
| `card` | `0 0% 7%` | Cards e containers |
| `secondary` | `0 0% 12%` | Elementos secundários |
| `muted` | `0 0% 15%` | Textos desabilitados |
| `border` | `0 0% 18%` | Bordas e divisores |
| `foreground` | `0 0% 95%` | Texto principal |
| `success` | `142 76% 36%` | Sucesso |
| `warning` | `38 92% 50%` | Alertas |
| `destructive` | `0 84% 60%` | Erros |

#### Gradientes

```
--gradient-primary: linear-gradient(135deg, hsl(0 85% 55%) 0%, hsl(0 75% 40%) 100%);
--gradient-dark: linear-gradient(180deg, hsl(0 0% 7%) 0%, hsl(0 0% 4%) 100%);
--gradient-card: linear-gradient(145deg, hsl(0 0% 10%) 0%, hsl(0 0% 6%) 100%);
```

#### Sombras

```
--shadow-glow: 0 0 30px -5px hsl(0 85% 55% / 0.4);
--shadow-card: 0 4px 20px -2px hsl(0 0% 0% / 0.5);
```

#### Tema

- ⚫ Apenas Dark Mode — Não há modo claro
- 🔴 Preto + Vermelho — Identidade visual consistente
- ✨ Glassmorphism — Efeitos de blur e transparência

## 🔤 2\. Tipografia

| Tipo | Fonte | Uso |
| --- | --- | --- |
| **Sans (body)** | Inter | Textos gerais, parágrafos, labels |
| **Display** | Space Grotesk | Títulos, headings, destaques |

```
// Título principal
<h1 className="font-display text-4xl font-bold">

// Texto comum
<p className="font-sans text-base">

// Texto com gradiente
<span className="text-gradient">
```

## ✨ 3\. Animações & Transições

#### Container com Stagger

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

#### Efeitos de Hover

```
<motion.div
  whileHover={{ scale: 1.02 }}
  whileTap={{ scale: 0.98 }}
  className="hover-glow hover-scale"
/>
```

#### Animações Tailwind

- `animate-pulse-glow` — Pulsação com glow vermelho
- `animate-slide-up` — Entrada de baixo para cima
- `animate-fade-in` — Fade in suave
- `animate-shimmer` — Efeito shimmer para loading

## 🎯 4\. Efeitos do Menu & Ícones Flutuantes

#### Ícone Flutuante com Glow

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

#### Função getGlowColor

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

#### Label com Highlight (Bate-Papo)

```
// Efeito de texto brilhante pulsante
<motion.span
  className="font-extrabold text-blue-400"
  animate={{
    textShadow: [\
      "0 0 3px rgba(96,165,250,0.5)",\
      "0 0 5px rgba(96,165,250,0.7), 0 0 10px rgba(96,165,250,0.4)",\
      "0 0 3px rgba(96,165,250,0.5)",\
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

#### Entrada Staggered dos Links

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

## 🧩 5\. Stack de Componentes

#### UI Kit

- **Primitivos:** Radix UI
- **Componentes:** shadcn/ui
- **Ícones:** Lucide React
- **Toasts:** Sonner
- **Charts:** Recharts

#### State Management

- **Server State:** TanStack Query
- **Auth State:** React Context
- **Local State:** useState/useReducer

#### Variantes de Botão

```
<Button variant="hero">Ação Principal</Button>    // gradiente vermelho + glow
<Button variant="glass">Ação Secundária</Button>  // glassmorphism
<Button variant="default">Botão Normal</Button>   // padrão
```

## 📂 6\. Arquitetura de Pastas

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

## 📝 7\. Padrões de Código

#### TypeScript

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

#### Imports

```
// ✅ Usar alias @/
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

// ❌ Evitar imports relativos longos
import { Button } from "../../../components/ui/button";
```

#### Queries com TanStack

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

## 🌐 8\. Localização

|     |     |
| --- | --- |
| **Idioma** | Português Brasileiro (pt-BR) |
| **Moeda** | Real (R$) |
| **Formato de Data** | DD/MM/YYYY |
| **Fuso Horário** | America/Sao\_Paulo |

```
// Moeda
const formatCurrency = (value: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

// Data
const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('pt-BR');
```

## ✅ 9\. Checklist para Novos Componentes

- ✅ Usar cores do design system (nunca hex/rgb direto)
- ✅ Adicionar animações Framer Motion onde apropriado
- ✅ Implementar skeleton loading
- ✅ Responsivo (mobile-first)
- ✅ Textos em português
- ✅ TypeScript com tipos explícitos
- ✅ Usar imports com alias @/

#### Notas Adicionais

- Evitar modo claro — O projeto é exclusivamente dark mode
- Priorizar vermelho — É a cor de destaque principal
- Animações sutis — Não exagerar, manter elegância
- Performance — Usar lazy loading quando apropriado
- Acessibilidade — Manter contraste adequado

## 🏆 10\. Ranking — Efeitos Visuais Completos

O sistema de ranking possui efeitos únicos para cada posição do pódio (1º, 2º, 3º), com partículas animadas, glows e badges temáticos. Usado em `TopRankingPodium` (dashboard) e `ClientRanking` (página completa).

#### 🥇 1º Lugar — Coroa Dourada Flutuante

- Coroa SVG preenchida (`Crown fill="currentColor"`) com stroke animado via `strokeDashoffset`
- Gradiente linear no stroke: ouro → branco → ouro
- 6 partículas brilhantes orbitando em 360° com delays staggered
- Glow radial pulsante: `scale [1.2 → 1.4 → 1.2]`
- Flutuação: `y: [0, -4, 0]` \+ rotação suave `rotate: [0, -3, 3, 0]`

```
// GoldFloatingCrown — Coroa flutuante 1º lugar
<motion.div
  animate={{ y: [0, -4, 0], rotate: [0, -3, 3, 0] }}
  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
>
  {/* 6 partículas orbitando */}
  {[...Array(6)].map((_, i) => (
    <motion.div key={i} className="absolute"
      style={{ top: "50%", left: "50%" }}
      animate={{
        x: [0, Math.cos((i * 60 * Math.PI) / 180) * 28],
        y: [0, Math.sin((i * 60 * Math.PI) / 180) * 28],
        scale: [0, 1, 0], opacity: [0, 1, 0],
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
    <motion.path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87..."
      fill="none" stroke="url(#crownGradient)" strokeWidth={1.5}
      initial={{ strokeDasharray: 100, strokeDashoffset: 100 }}
      animate={{ strokeDashoffset: -100 }}
      transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
    />
  </svg>
</motion.div>
```

#### 🥈 2º Lugar — Badge Prata com Cristais de Gelo

- 5 partículas de cristal de gelo subindo com rotação (`rotate: [0, 180]`)
- Cristais: quadrados rotacionados 45° com gradiente `from-white to-blue-200`
- Anel de glow gelado: radial gradient azulado com blur e pulsação
- Shimmer wave horizontal no badge: `x: ["-100%", "200%"]`
- Ícone Medal com pulso de brilho: `brightness [1 → 1.3 → 1]`

```
// SilverIceBadge — Badge prata 2º lugar
<motion.div animate={{ y: [0, -2, 0], rotate: [0, 2, -2, 0] }}
  transition={{ duration: 3, repeat: Infinity }}>
  {/* Cristais de gelo subindo */}
  {[...Array(5)].map((_, i) => (
    <motion.div animate={{
        y: [0, -25], x: [(i - 2) * 4, (i - 2) * 6],
        opacity: [0, 1, 0], scale: [0.5, 1, 0.3], rotate: [0, 180],
      }}
      transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.4 }}>
      <div className="w-1.5 h-1.5 bg-gradient-to-br from-white to-blue-200
        rotate-45 shadow-[0_0_6px_2px_rgba(200,220,255,0.7)]" />
    </motion.div>
  ))}
  {/* Badge com shimmer wave */}
  <div className="bg-gradient-to-r from-gray-300 to-slate-400 rounded-full">
    <motion.div style={{ background: "linear-gradient(135deg, transparent 30%, rgba(255,255,255,0.6) 50%, transparent 70%)" }}
      animate={{ x: ["-100%", "200%"] }}
      transition={{ duration: 2, repeat: Infinity, repeatDelay: 0.5 }} />
    <Medal className="drop-shadow-[0_0_4px_rgba(200,220,255,0.8)]" />
  </div>
</motion.div>
```

#### 🥉 3º Lugar — Badge Bronze com Fogo e Brasas

- 6 partículas de brasas subindo com movimento lateral alternado
- Brasas: gradiente vertical `from-orange-600 via-yellow-400 to-yellow-200`
- Glow de fogo irregular: `scale [1, 1.3, 1.1, 1.4, 1]` simulando chama
- Flame overlay no badge com opacidade oscilante
- Ícone com tremor de calor: scale + rotate combinados

```
// BronzeFireBadge — Badge bronze 3º lugar
<motion.div animate={{ y: [0, -2, 0] }}
  transition={{ duration: 1.5, repeat: Infinity }}>
  {[...Array(6)].map((_, i) => (
    <motion.div
      style={{ top: "60%", left: `${40 + (i % 3) * 10}%` }}
      animate={{
        y: [0, -30 - i * 5], x: [0, i % 2 === 0 ? 8 : -8],
        opacity: [0, 1, 0], scale: [0.8, 1.2, 0],
      }}
      transition={{ duration: 1.5 + i * 0.2, repeat: Infinity, delay: i * 0.25 }}>
      <div className="w-1 h-1 rounded-full bg-gradient-to-t
        from-orange-600 via-yellow-400 to-yellow-200
        shadow-[0_0_4px_2px_rgba(255,150,50,0.8)]" />
    </motion.div>
  ))}
  <motion.div style={{ background: "radial-gradient(circle, rgba(255,120,50,0.5) 0%, transparent 65%)" }}
    animate={{ scale: [1, 1.3, 1.1, 1.4, 1], opacity: [0.7, 0.4, 0.6, 0.3, 0.7] }}
    transition={{ duration: 1.5, repeat: Infinity }} />
</motion.div>
```

#### 👑 Título "Top Rei da GG" — Texto Dourado com Shine

```
<h2 className="relative text-2xl md:text-3xl font-bold overflow-hidden">
  <span className="text-transparent bg-clip-text
    bg-gradient-to-r from-yellow-400 via-amber-500 to-yellow-600">
    Top Rei da GG
  </span>
  <motion.span className="absolute inset-0 text-transparent bg-clip-text pointer-events-none"
    style={{ backgroundImage: 'linear-gradient(90deg, transparent 0%, transparent 35%,
      rgba(255,255,255,0.9) 50%, transparent 65%, transparent 100%)',
      backgroundSize: '200% 100%', WebkitBackgroundClip: 'text' }}
    animate={{ backgroundPosition: ['200% center', '-200% center'] }}
    transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 3 }}>
    Top Rei da GG
  </motion.span>
</h2>
```

#### 📋 Pódio — Layout e Animação

```
const podiumOrder = [topUsers[1], topUsers[0], topUsers[2]]; // [2º, 1º, 3º]

// Entrada com spring stagger
<motion.div
  initial={{ opacity: 0, y: 30, scale: 0.8 }}
  animate={{ opacity: 1, y: 0, scale: 1 }}
  transition={{ delay: displayIndex * 0.15, type: "spring", stiffness: 200, damping: 20 }}
/>
```

#### ⭐ Flash nos Avatares Top 3

```
<motion.div
  animate={{ opacity: [0, 0.9, 0], scale: [0.3, 1, 0.3] }}
  transition={{ duration: 2, repeat: Infinity, delay: index * 0.7 }}>
  {/* Linha vertical com gradient por posição */}
  {/* Ouro: rgba(255,215,0,0.9) | Prata: rgba(220,220,230,0.9) | Bronze: rgba(215,145,60,0.9) */}
</motion.div>
```

#### 📊 Lista — Estilos por Posição

```
const rowStyles = [\
  "bg-gradient-to-r from-yellow-500/15 to-transparent border-l-2 border-l-yellow-500",  // 1º\
  "bg-gradient-to-r from-gray-400/10 to-transparent border-l-2 border-l-gray-400",       // 2º\
  "bg-gradient-to-r from-amber-600/10 to-transparent border-l-2 border-l-amber-600",     // 3º\
];

// Destaque "Você" para o usuário logado
{isMe && !isTopThree ? "bg-primary/5 border-l-2 border-l-primary" : ""}

// Stagger na lista: staggerChildren: 0.04
// Cada item: hidden { opacity: 0, x: -16 } → visible { opacity: 1, x: 0 }
```

#### Avatares — Tamanhos e Ring

| Posição | Tamanho | Ring / Efeito |
| --- | --- | --- |
| 1º Lugar | `h-14 w-14` | `ring-2 ring-yellow-500/50 + shadow-[0_0_15px_rgba(234,179,8,0.3)]` |
| 2º Lugar | `h-14 w-14` | `ring-2 ring-gray-400/50` |
| 3º Lugar | `h-14 w-14` | `ring-2 ring-orange-600/50` |
| 4º–20º | `h-11 w-11` | `ring-1 ring-border + badge numérico` |

#### 🔄 Realtime Updates

```
const channel = supabase.channel("ranking-updates")
  .on("postgres_changes", { event: "*", schema: "public", table: "profiles" },
    () => fetchRanking())
  .subscribe();
```

## 🔐 11\. Autenticação & Segurança

Sistema de autenticação robusto com RBAC, redirecionamento inteligente, 2FA via e-mail e proteção contra credenciais vazadas. Gerenciado pelo `AuthContext.tsx`.

#### Fluxo de Autenticação

```
interface AuthContextType {
  user: User | null;          // Supabase Auth user
  session: Session | null;    // JWT session
  profile: Profile | null;    // Dados do perfil (profiles table)
  role: AppRole | null;       // "admin" | "moderator" | "support" | "client"
  isAdmin: boolean;           // role === "admin"
  isStaff: boolean;           // admin | moderator | support
}

// Redirecionamento pós-login baseado em role
Staff (admin/moderator/support) → /admin
Client → /dashboard
```

#### Roles & Permissões (RBAC)

| Role | Rotas Admin | Descrição |
| --- | --- | --- |
| `admin` | Todas (18 rotas) | Acesso total |
| `moderator` | 6 rotas | Dashboard, produtos, pedidos, usuários, chat, suporte |
| `support` | 4 rotas | Dashboard, suporte, chat, usuários (somente leitura) |
| `client` | 0 rotas admin | Acesso apenas ao painel do cliente (/dashboard/\*) |

#### Segurança

| Recurso | Implementação |
| --- | --- |
| Senha Vazada | Verificação via API HaveIBeenPwned (SHA-1 k-Anonymity) |
| Força da Senha | Componente PasswordStrength com barra visual |
| Rate Limiting | Tabela rate\_limits com cooldown progressivo |
| 2FA via E-mail | OTP de 6 dígitos com expiração, tabela otp\_codes |
| Sessões Confiáveis | Device fingerprint + IP na tabela trusted\_2fa\_sessions |
| RLS | Todas as tabelas protegidas por políticas no banco |
| Criptografia Gateway | AES-GCM para credenciais de gateways |
| Validação de Input | Função SQL validate\_input() + lib/inputValidation.ts |
| ProtectedRoute | Componente wrapper que valida role antes de renderizar |

## 💰 12\. Sistema de Pagamentos & Saldo

Sistema centralizado com múltiplos gateways PIX (MisticPay, PixGo), saldo, histórico e webhooks.

```
// Fluxo completo de depósito PIX
1. Cliente seleciona gateway ativo → Modal de depósito
2. Edge Function "payment-gateway" gera QR Code PIX
3. Cliente visualiza QR Code + código copia-e-cola + timer 35min
4. Webhook do gateway confirma pagamento → Edge Function "payment-webhook"
5. Cron "check-pending-payments" verifica pendentes (fallback a cada 1min por 2h)
6. Confirmação: credita saldo + pontos fidelidade + notificação sonora/visual
```

#### Tabelas

| Tabela | Função |
| --- | --- |
| `transactions` | Histórico completo (deposit, purchase, refund, commission, bonus) |
| `payment_gateways` | Configuração de gateways (credenciais AES-GCM) |
| `webhook_logs` | Auditoria de webhooks recebidos |
| `profiles.balance` | Saldo atual do usuário |

#### Edge Functions de Pagamento

| Função | Responsabilidade |
| --- | --- |
| `payment-gateway` | Hub unificado PIX (site + bot) |
| `payment-webhook` | Recebe confirmações, credita saldo |
| `check-pending-payments` | Cron: verifica pendentes |
| `pix-payment` | Endpoint legado PIX |
| `gateway-credentials` | CRUD com AES-GCM |
| `test-gateway` | Testa conexão |

## 🏪 13\. Loja de Cartões (CC/GG)

```
// Tipos de produto (enum product_type)
"GG" | "CC" | "LOGIN" | "COMBO"

// Níveis (enum product_level)
"BLACK" | "CLASSIC" | "GOLD" | "PERSONAL" | "PERS_GREEN" |
"PLATINUM" | "STANDARD" | "INFINITE" | "AMEX"

// Bandeiras detectadas automaticamente via BIN
"Visa" | "Mastercard" | "Elo" | "American Express" | "Hipercard"
```

#### Fluxo de Compra

```
1. Cliente navega na loja com filtros avançados (tipo, nível, banco, bandeira, BIN)
2. Seleciona produto → modal de confirmação
3. Aplica cupom (opcional) → valida via tabela coupons
4. Compra atômica: valida saldo → debita → registra order + transaction → marca is_sold
5. Pós-compra: pontos de fidelidade + notificação + alerta Telegram
```

## 🛒 14\. Mercado VIP (Marketplace)

Marketplace de produtos digitais (métodos, painéis, ebooks, ferramentas). Página: `ClientMarketplace.tsx`.

```
// Categorias fixas
"metodo" | "painel" | "ebook" | "tool"

// Fluxo de compra
1. Verifica saldo e estoque
2. Debita saldo, registra em marketplace_purchases + transactions
3. Atualiza sold_count e stock
4. Redireciona para Mochila (/dashboard/backpack)
```

#### Cards do Grid

- Grid: `grid-cols-2 md:grid-cols-3 lg:grid-cols-4`
- Imagem com `ProductImageFrame` (moldura SVG + glow lines + watermark GG)
- Hover: `whileHover={{ y: -4 }}`
- Badges: Novo (green), Destaque (yellow), Desconto (red), Comprado (emerald)
- Overlay "ESGOTADO": `bg-black/60`
- Stagger: `staggerChildren: 0.03`

## 🎒 15\. Mochila — Produtos Adquiridos

Centraliza produtos adquiridos no Mercado VIP. Protegido por PIN de 4 dígitos.

```
// Sistema de PIN
type PinStep = "loading" | "create" | "confirm" | "enter" | "unlocked";

// Auto-submit ao digitar 4 dígitos via useEffect
// InputOTP com slots 14x14 (w-14 h-14)
// Card com gradiente no header from-primary/10 to-yellow-500/10

// Organização por categoria
const CATEGORY_LABELS = {
  metodo: "MÉTODOS", painel: "PAINÉIS",
  ebook: "EBOOKS/CURSOS", tool: "FERRAMENTAS"
};

// Conteúdo renderizado via ReactMarkdown com remarkGfm
// Markdown customizado: h1=primary, h2=sky-400, h3=yellow-400
// Detecção de CAIXA ALTA → bold + text-primary
```

## 🎧 16\. Sistema de Suporte

Tickets com 4 status (open → in\_progress → resolved → closed), 4 departamentos, realtime e UI CRM completa.

#### Tabelas

| Tabela | Função |
| --- | --- |
| `support_tickets` | Tickets com status, departamento, prioridade, assigned\_to |
| `support_messages` | Mensagens com sender\_role (client/admin/system) |
| `support_templates` | Respostas rápidas com shortcut e variáveis |

#### Admin Interface

- Layout Desktop: Grid 3 colunas — Lista (300px) + Chat (1fr) + Info Panel (280px)
- Layout Mobile: 3 views animadas (list → chat → info)
- Stats Row: Total, Abertos, Andando, Resolvidos
- Toggle Suporte: Switch global via settings
- Deep linking: URL param `?ticket=UUID`

#### Widget Flutuante

- Botão circular 48/56px com gradiente red-500 → red-600
- Badge de não-lidas + pulse ring animation
- Card glassmorphism com 3 telas (Lista, Chat, Criação)
- Oculto em /dashboard/chat e /admin/support

#### Canais Realtime (8 canais)

| Canal | Tabela | Função |
| --- | --- | --- |
| `client-tickets-rt` | support\_tickets (UPDATE) | Atualiza status na lista do cliente |
| `admin-support-tickets` | support\_tickets (\*) | Recarrega lista + stats no admin |
| `support-unread-notifications` | support\_messages (INSERT/UPDATE) | Badge flutuante + toast + som |

## 💬 17\. Chat em Tempo Real

Chat com salas categorizadas, presença online, reações, enquetes, menções e áudio.

#### Tabelas

| Tabela | Função |
| --- | --- |
| `chat_rooms` | Salas (chat/topic, públicas/privadas, trancáveis) |
| `chat_messages` | Mensagens com reply\_to e audio\_url |
| `chat_message_reactions` | Reações com emoji |
| `chat_message_reads` | Confirmação de leitura (✓✓) |
| `chat_polls` | Enquetes com votação |
| `seen_mentions` | Rastreamento de @menções |

#### Hooks Especializados

| Hook | Função |
| --- | --- |
| `useRoomPresence` | Presença real na sala (Supabase Presence) |
| `usePassiveRoomPresence` | Contadores de presença em todas as salas |
| `useFakeOnlineUsers` | Inflação de presença com usuários simulados |
| `useTypingIndicator` | Indicador 'digitando...' |
| `useMessageReactions` | CRUD de reações |
| `useMessageReads` | Confirmação de leitura (✓✓ azul) |

## 📊 18\. Dashboards (Cliente & Admin)

#### Dashboard do Cliente

```
getGreeting() → "Bom dia ☀️" / "Boa tarde 🌤️" / "Boa noite 🌙"

// Componentes:
MobileDashboardCards, TopRankingPodium, LiveTickerBar,
VipCarousel, WelcomeBanners

// Stats cards com ícones animados:
AnimatedWallet, AnimatedPackage, AnimatedShoppingBag, AnimatedTrophy
```

#### Dashboard Admin

```
DashboardWelcome, AnimatedStatsCards (6 cards com variação % vs dia anterior),
DashboardSummaryCards, QuickActions, RecentOrders, SalesCharts (Recharts),
LiveActivityFeed

// Canais Realtime: admin-orders, admin-products
```

#### Layout Responsivo

```
Desktop: sidebar fixa (250px) + conteúdo
Mobile: header colapsável + bottom tab bar

// Admin: 18 links na sidebar + CommandPalette (⌘K)
// Client: 10 links na sidebar
```

## 🔔 19\. Sistema de Notificações

```
// Tabela notifications
{ user_id, title, message, type, icon, link, is_read, created_at }
// Tipos: "order" | "payment" | "support" | "system"
```

#### Triggers Automáticos

| Trigger | Quando Dispara |
| --- | --- |
| `notify_on_new_order` | Novo pedido → notifica admins + cliente |
| `notify_on_order_status_change` | Mudança de status → notifica cliente |
| `notify_on_deposit` | Depósito confirmado → notifica cliente |
| `notify_on_new_ticket` | Novo ticket → notifica admins |
| `notify_on_support_message` | Nova mensagem → notifica contraparte |

```
// Sons
useNotificationSound() → novas notificações
usePaymentNotifications() → pagamento confirmado
useFirstLoginSound() → boas-vindas no primeiro acesso
```

## 👥 20\. CRM & Gestão de Usuários

```
// Perfil 360° (UserProfile360)
- Dados pessoais, financeiro, fidelidade, histórico, notas internas
- Ações: ajustar saldo, enviar notificação, alterar role

// Controle de Saldo (UserBalanceModal)
- Adicionar (type: 'bonus') ou Remover (type: 'adjustment')
- Cada operação cria transaction com balance_after

// Segmentos de Clientes
- customer_segments + user_segments
- Dinâmicos (recalculados) ou manuais

// Rastreabilidade: activity_logs com username em vez de UUID
```

## 💰 21\. Financeiro & Comissões

```
// Comissões por Indicação (trigger process_referral_commission)
1. Pedido muda para 'completed'
2. Verifica referred_by no perfil
3. Calcula % (settings.referral_commission_percentage, default 10%)
4. Credita em profiles.commission_balance
5. Registra em referral_commissions + transactions

// Faturamento Societário — RPC get_shared_revenue()
shared_amount: receita dividida 50/50
excluded_amount: itens com counts_for_revenue=false

// ProfitWithdrawals — Registro de retiradas

// RPCs: get_transaction_summary(), get_deposit_totals()
```

## ⭐ 22\. Fidelidade & Badges

| Tabela | Função |
| --- | --- |
| `loyalty_levels` | Níveis (nome, min\_points, ícone, cor, desconto) |
| `loyalty_points` | Histórico de pontos (earn/spend) |
| `badges` | Conquistas (condição, recompensa) |
| `user_badges` | Badges conquistados por usuário |

```
// Condições de badges: "purchases" | "points" | "balance"
// getLoyaltyBadge(points, dynamicLevels) → Badge visual no header
```

## 🎫 23\. Sistema de Cupons

```
// coupons
{ code, discount_type, discount_value, min_purchase, max_uses,
  current_uses, is_active, expires_at }

// discount_type: "percentage" | "fixed"
// Validação: is_active AND current_uses < max_uses AND NOT expired

// coupon_uses — Histórico de uso
{ coupon_id, user_id, order_id, discount_amount, used_at }
```

## 🤖 24\. Integração Telegram Bot

| Função | Responsabilidade |
| --- | --- |
| `telegram-bot` | Handler de webhooks do bot |
| `telegram-set-webhook` | Configura webhook URL |
| `send-telegram-notification` | Notificação individual |
| `send-broadcast` | Broadcast em massa com progresso |
| `notify-stock-telegram` | Alerta de estoque novo |

```
// Bot Menu dinâmico via tabela bot_menu_config
// AdminBotMenu.tsx — CRUD do menu com preview
// FloatingTelegramBot — Link flutuante no app
```

## 🗄️ 25\. Banco de Dados

PostgreSQL via Lovable Cloud com 30+ tabelas, Views seguras, RLS em todas as tabelas, 20+ funções SECURITY DEFINER.

#### Tabelas Principais

| Grupo | Tabelas |
| --- | --- |
| Usuários | `profiles, user_roles, user_notes, user_badges, user_segments` |
| Produtos | `products, categories, marketplace_products, marketplace_purchases` |
| Pedidos | `orders, transactions, coupon_uses, coupons` |
| Chat | `chat_rooms, chat_messages, chat_room_members, chat_message_reactions, chat_message_reads, chat_polls, chat_poll_options, chat_poll_votes, seen_mentions` |
| Suporte | `support_tickets, support_messages, support_templates` |
| Financeiro | `payment_gateways, webhook_logs, referral_commissions, profit_withdrawals` |
| Fidelidade | `loyalty_levels, loyalty_points, badges` |
| Notificações | `notifications, broadcast_messages, broadcast_progress` |
| Segurança | `otp_codes, rate_limits, trusted_2fa_sessions, activity_logs` |
| Config | `settings, bot_menu_config, customer_segments, automations, automation_logs, backup_history, knowledge_base` |

#### Views Seguras

```
ranking_view — Expõe apenas dados públicos (username, avatar, total_purchases, loyalty_points)
orders_ticker — View para ticker de vendas (id, user_id, amount, product_name, card_brand)
products_public — View pública de produtos (sem dados sensíveis)
```

#### Enums

```
app_role: 'admin' | 'moderator' | 'support' | 'client'
order_status: 'pending' | 'completed' | 'cancelled' | 'refunded'
product_type: 'GG' | 'CC' | 'LOGIN' | 'COMBO'
product_level: 'BLACK' | 'CLASSIC' | 'GOLD' | ... | 'AMEX'
transaction_type: 'deposit' | 'purchase' | 'refund' | 'commission' | 'bonus' | 'commission_withdrawal' | 'adjustment'
```

#### Padrões de RLS

```
Padrão 1: Admin full access → has_role(auth.uid(), 'admin') → ALL
Padrão 2: Usuário vê apenas seus dados → auth.uid() = user_id → SELECT
Padrão 3: Staff compartilhado → admin OR moderator OR support
Padrão 4: Público condicional → is_active = true → SELECT
Padrão 5: Service-only → USING (false) WITH CHECK (false)
```

#### Funções RPC Principais

| Função | Uso |
| --- | --- |
| `has_role(uuid, role)` | Verifica role sem recursão (SECURITY DEFINER) |
| `handle_new_user()` | Trigger: cria perfil + role no cadastro |
| `process_order_refund(uuid)` | Reembolso atômico com lock |
| `process_referral_commission()` | Trigger: comissão automática |
| `get_shared_revenue()` | Cálculo de faturamento societário |
| `get_deposit_totals()` | Totais de depósitos |
| `get_transaction_summary()` | Resumo por tipo de transação |
| `validate_input(text)` | Sanitização SQL/XSS no banco |

## ⚡ 26\. Edge Functions & Backend

16 Edge Functions em Deno (TypeScript) servindo como backend serverless.

| Função | Grupo | Descrição |
| --- | --- | --- |
| `payment-gateway` | Pagamento | Hub unificado PIX (site + bot) |
| `payment-webhook` | Pagamento | Recebe confirmações, credita saldo |
| `check-pending-payments` | Pagamento | Cron: verifica pendentes |
| `gateway-credentials` | Pagamento | CRUD com AES-GCM |
| `telegram-bot` | Telegram | Handler de webhooks |
| `send-broadcast` | Telegram | Broadcast em massa |
| `check-email-exists` | Auth | Verifica e-mail cadastrado |
| `two-factor-auth` | Auth | Gera/valida OTP |
| `send-recovery-email` | Auth | Recuperação de senha |
| `redeem-commission` | Financeiro | Resgate de comissão |
| `cleanup-old-audio` | Manutenção | Limpa áudios antigos |

#### Storage Buckets

| Bucket | Público | Uso |
| --- | --- | --- |
| `avatars` | Sim | Fotos de perfil |
| `chat-audio` | Sim | Mensagens de áudio |
| `chat-images` | Sim | Imagens do chat |
| `marketplace-images` | Sim | Imagens de produtos VIP |
| `broadcast-images` | Sim | Imagens para broadcasts |
| `backups` | Não | Backups do banco |

## 🔄 27\. Realtime — Sincronização em Tempo Real

Política de "Realtime em Tudo" — sincronização instantânea em todos os módulos.

| Canal | Tabela | Módulo |
| --- | --- | --- |
| `ranking-updates` | profiles | Ranking — posições |
| `admin-orders` | orders | Dashboard Admin |
| `store-products` | products | Loja — estoque |
| `chat-messages-*` | chat\_messages | Chat |
| `typing-*` | Presence | Indicador de digitação |
| `room-presence-*` | Presence | Presença online |
| `user-notifications` | notifications | Sino |
| `payment-confirmed` | transactions | Pagamento |

```
// Padrão universal
useEffect(() => {
  fetchData();
  const channel = supabase.channel("nome").on("postgres_changes",
    { event: "*", schema: "public", table: "tabela" },
    () => fetchData()
  ).subscribe();
  return () => supabase.removeChannel(channel);
}, []);
```

## 🗺️ 28\. Rotas & Lazy Loading

| Rota | Componente | Tipo |
| --- | --- | --- |
| `/` | Index (Landing) | Público |
| `/auth` | Auth (Login/Register) | Público |
| `/reset-password` | ResetPassword | Público |
| `/mini-app` | MiniApp (Telegram) | Público |
| `/dashboard` | ClientDashboard | Protegida |
| `/dashboard/store` | ClientStore | Protegida |
| `/dashboard/marketplace` | ClientMarketplace | Protegida |
| `/dashboard/backpack` | ClientBackpack | Protegida |
| `/dashboard/orders` | ClientOrders | Protegida |
| `/dashboard/balance` | ClientBalance | Protegida |
| `/dashboard/ranking` | ClientRanking | Protegida |
| `/dashboard/chat` | ClientChat | Protegida |
| `/dashboard/support` | ClientSupport | Protegida |
| `/dashboard/profile` | ClientProfile | Protegida |
| `/admin` | AdminDashboard | Staff only |
| `/admin/products` | AdminProducts | Staff (RBAC) |
| `/admin/orders` | AdminOrders | Staff (RBAC) |
| `/admin/users` | AdminUsers | Staff (RBAC) |
| `/admin/crm` | AdminCRM | Admin only |
| `/admin/transactions` | AdminTransactions | Admin only |
| `/admin/commissions` | AdminCommissions | Admin only |
| `/admin/chat` | AdminChat | Staff (RBAC) |
| `/admin/notifications` | AdminNotifications | Admin only |
| `/admin/support` | AdminSupport | Staff (RBAC) |
| `/admin/gateways` | AdminGateways | Admin only |
| `/admin/marketplace` | AdminMarketplace | Admin only |
| `/admin/coupons` | AdminCoupons | Admin only |
| `/admin/tools` | AdminTools | Admin only |
| `/admin/settings` | AdminSettings | Admin only |
| `/admin/docs` | AdminDocs | Público |

```
// Lazy Loading: React.lazy() para todas as páginas internas
// Suspense fallback: PageLoader com logo GG
// ProtectedRoute valida role antes de renderizar
// Providers: AuthProvider → RolePermissionsProvider → RealtimeNotificationProvider
```

## 🎭 29\. Ícones SVG Animados — Detalhes Completos

12 ícones SVG customizados com animações Framer Motion. Arquivos: `src/components/animated/AnimatedIcons.tsx` e `AnimatedAdminIcons.tsx`.

Todos seguem viewBox `0 0 64 64`, cores via tokens HSL `hsl(var(--primary) / 0.2)`, gradientes em `<defs>`.

#### 📦 AnimatedPackage (Caixa 3D)

```
// Hexagonal box com ribbon animado
// 1. Box body: spring scale 0.7→1
// 2. Middle + top lines: pathLength 0→1 (delay 0.3-0.4s)
// 3. Ribbon: strokeDashoffset infinito (3s, linear)
// 4. Sparkle: opacity[0,1,0] + scale[0.5,1.5,0.5] (2s)
// Hover: scale 1.1 + rotate 3°
```

#### 🛍️ AnimatedShoppingBag

```
// Sacola com alça path-drawn e estrela pulsante
// 1. Bag body: spring de baixo (y: 10→0)
// 2. Handle: pathLength 0→1 (delay 0.3, 0.8s)
// 3. Star center: scale[1,1.3,1] + opacity[0.7,1,0.7] (2s)
// Hover: scale 1.1 + y: -2
```

#### 💰 AnimatedWallet

```
// Carteira com moedas flutuando
// 1. Wallet body: spring scale 0.8→1
// 2. Flap: scaleY 0→1 (delay 0.2)
// 3. Button/clasp: scale[1,1.2,1] pulsante (2s)
// 4. Moeda 1: y[0,-4,0] bounce + "$" text (delay 0.5, 2s)
// 5. Moeda 2: ritmo diferente (delay 0.8, 2.5s)
// Hover: scale 1.1
```

#### 🏆 AnimatedTrophy

```
// Troféu com estrela giratória e sparkles
// 1. Corpo: spring bounce (scale 0→1, y 10→0)
// 2. Alças: pathLength 0→1 (delay 0.4, 0.6s)
// 3. Base: scaleX progressivo (delay 0.6-0.7)
// 4. Estrela: rotate[0,10,-10,0] + scale[1,1.1,1] (3s)
//    transformOrigin: "32px 24px"
// 5. 3 sparkles: opacity[0,1,0] + scale[0,1.5,0] escalonados
```

#### 💳 AnimatedCreditCard

```
// Card com shimmer sweep
// 1. Body: spring scale 0.8→1
// 2. Stripe: scaleX 0→1 (delay 0.3)
// 3. Chip: pisca opacity[0,1,0.7,1] (1s + repeatDelay 3)
// 4. Number dots: 4 groups com stagger (delay 0.6 + group*0.1)
// 5. Shimmer rect: x -20→84 (2s + repeatDelay 4)
// Hover: scale 1.1 + rotate -5°
```

#### 👑 AnimatedCrown (CRM)

```
// 3 jóias pulsantes: scale[1,1.2,1] (delay 0.5+i*0.1, 2s)
// Sparkle estrela: scale[1,1.3,1] + opacity[0.7,1,0.7]
// Hover: scale 1.1 + y: -2
```

#### ⚙️ AnimatedGear

```
// Rotação contínua lenta
animate={{ rotate: 360 }}
transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
// Centro pulsante: opacity[0.5,1,0.5] (2s)
```

#### 🔧 AnimatedWrench

```
// Entrada com rotação: initial rotate -30→0, spring 150
// Sparkles nos cantos: opacity[0,1,0] + scale[0.5,1.5,0.5]
// Hover: scale 1.1 + rotate -10° (spring 300)
```

#### 🪙 AnimatedCoins

```
// Stack de 3 ellipses com stagger entry (spring, delay 0.1*i)
// Moeda flutuante com "$": y[0,-5,0] (delay 0.5, 2s)
```

#### 💬 AnimatedChat

```
// 2 balões sobrepostos (spring + slide da direita delay 0.3)
// 3 typing dots saltando: y[0,-3,0] (delay i*0.15, 0.6s + repeatDelay 1.5)
```

#### 🔔 AnimatedBell

```
// Shake: rotate[0,8,-8,5,-5,0] (0.8s + repeatDelay 4)
// transformOrigin: "32px 8px"
// Dot vermelho pulsante: scale[1,1.2,1] (1.5s)
// Ondas de som: opacity[0,0.7,0] (delay i*0.3, 1.5s + repeatDelay 3)
```

#### 📐 Padrão Técnico

```
interface AnimatedIconProps {
  size?: number;      // default: 48
  className?: string;
}

// Cores: SEMPRE tokens CSS HSL
fill="hsl(var(--primary) / 0.2)"    // nunca hex direto

// Gradientes em <defs> com id único
// ViewBox: sempre 0 0 64 64
// Spring stiffness padrão: 200
// Delays escalonados: 0.1s, 0.2s, 0.3s...
```

## 🏠 30\. Landing Page

Página inicial (`Index.tsx`) com estética cyberpunk/hacker, efeito Matrix Rain e tipografia monospace.

#### Componentes

| Componente | Descrição |
| --- | --- |
| `Header` | Navbar fixa com blur ao scroll, logo GG, botão Login/Dashboard |
| `Hero` | Matrix Rain (caracteres japoneses + hex caindo), typing effect, parallax |
| `Stats` | Contadores animados (scroll-triggered) |
| `Features` | Grid de cards com ícones animados |
| `Testimonials` | Carrossel de depoimentos |
| `FAQ` | Accordion com perguntas frequentes |
| `Footer` | Rodapé com links |

```
// Matrix Rain
function MatrixColumn({ delay, left }) {
  const chars = "アイウエオカキクケコ0123456789ABCDEF<>{}[]";
  return <motion.div
    initial={{ y: "-100%" }}
    animate={{ y: "100vh" }}
    transition={{ duration: 8 + Math.random() * 6, delay, repeat: Infinity, ease: "linear" }}
  />;
}

// Header blur progressivo no scroll
scrolled → bg-background/95 backdrop-blur-sm border-b
!scrolled → bg-transparent
```

## 📱 31\. Interface Mobile

Mobile-first com `useIsMobile()` (breakpoint md: 768px).

#### MobileHeader (Cliente)

```
// Header fixo com blur
Avatar (9x9) + Saudação "Olá 👋" com mãozinha animada (rotate keyframes)
Pill de saldo clicável → navega para balance
NotificationBell + Settings
LiveTickerBar abaixo (apenas no /dashboard)
```

#### BottomTabBar (Cliente)

```
// 5 tabs: Início, Loja, Saldo (highlight), Mercado, Mais
// Efeito Neon glow nos ícones ativos
// safe-area-inset-bottom para notch
// Painel "Mais" com tabs extras + AnimatePresence
```

#### Admin

```
// Mesmo padrão mas com links admin
// Efeito "Snake RGB" no nome do admin
// Painel "Mais" com 18 rotas administrativas
```

## 👤 32\. Perfil & Avatar

```
// AvatarUpload.tsx
Formatos: PNG, JPG, JPEG, GIF. Max: 5MB
Upload: Storage bucket "avatars" ({userId}/{timestamp}.ext)
Preview, remoção com confirmação, loader spinning

// ClientProfile.tsx
Avatar, Username, Nome completo (editáveis), Email (read-only)
Código de indicação (copiar + compartilhar + contagem)
Nível de fidelidade (badge dinâmico)
Stats cards com AnimatedCounter
Toggle 2FA via edge function

// AnimatedCounter — Incremento em 40 steps ao longo de 1.2s
```

## 🎉 33\. Welcome Banners, Ticker & VIP Carousel

```
// WelcomeBanners — via settings.welcome_banners
banner_offline: Aviso amarelo com AlertTriangle
banner_support: Aviso azul com MessageCircle
Dismissível + AnimatePresence

// LiveTickerBar — Ticker horizontal realtime
Dados: View orders_ticker + Realtime INSERT
Scroll horizontal contínuo, pausa no hover
Ícones: Radio (ao vivo), Zap (compra), Trophy (conquista)

// VipCarousel — Embla + Autoplay (delay 3500ms)
Ordenado por sold_count descendente
Badge "GRÁTIS" pulsante, preço riscado, Flame icon
Coroa animada + Badge "HOT" + prev/next
```

## 🛠️ 34\. Ferramentas Admin

4 abas: Base de Conhecimento, Automações, Import/Export, Backup.

- **Knowledge Base:** CRUD com Markdown editor, categorias, tags, contadores
- **Automações:** Trigger types (evento, cron, manual), logs de execução
- **Import/Export:** CSV/JSON, BulkCardImport com detecção de BIN
- **Backup:** Seletivo por tabelas, bucket privado, histórico

## ⚙️ 35\. Configurações do Sistema

| Aba | Configurações |
| --- | --- |
| Loja | Nome, bot username, usuário suporte |
| Menu GG | Textos do menu do bot |
| Comissões | Percentual de comissão por indicação |
| Banners | Welcome banners (título, mensagem, ativo/inativo) |
| SMTP | Email config (host, porta, user, pass, from) + teste |
| 2FA | Habilitar/desabilitar globalmente |
| Roles | Rotas permitidas por role (moderator, support) |

```
// Permissões dinâmicas (settings.key = "role_permissions")
canAccessRoute(role, path) → boolean
DashboardLayout filtra links visíveis baseado no role
```

## 💀 36\. Sistema de Skeletons

| Arquivo | Skeletons |
| --- | --- |
| `AdminSkeletons.tsx` | AdminDashboardSkeleton, AdminProductsSkeleton, AdminOrdersSkeleton |
| `ChatSkeletons.tsx` | ChatPageSkeleton (ChatShimmer, RoomListSkeleton, MessagesSkeleton) |
| `ClientSkeletons.tsx` | ProfileSkeleton, BalanceSkeleton, OrdersSkeleton |
| `DashboardSkeleton.tsx` | DashboardSkeleton (stats + pódio + ticker) |
| `RankingSkeletons.tsx` | RankingItemSkeleton, RankingSkeleton (8 itens) |
| `StoreSkeletons.tsx` | StoreGridSkeleton, StoreFilterSkeleton |
| `SupportSkeletons.tsx` | SupportTicketSkeleton, SupportChatSkeleton |

```
// ContentTransition: alterna skeleton ↔ conteúdo com AnimatePresence
<ContentTransition isLoading={isLoading} skeleton={<CustomSkeleton />}>
  {/* Conteúdo real */}
</ContentTransition>
```

## ⌘ 37\. Command Palette (⌘K)

```
// Ativada via Ctrl+K / ⌘K. Apenas para admins. Usa cmdk (shadcn Command).
// 3 grupos:
// 1. "navigation" — Navegação rápida (Dashboard, Produtos, etc.)
// 2. "actions" — Ações rápidas (Novo produto, Broadcast, etc.)
// 3. "quick" — Acessos rápidos (Painel cliente, Ranking)
// Busca por title, description e keywords
```

## 🛡️ 38\. Tratamento de Erros

```
// ErrorBoundary.tsx — Envolve Routes no App.tsx
// Detecta chunk errors (lazy loading) → botão "Recarregar"
// Outros erros → botão "Tentar novamente"

// Padrões:
// Queries: TanStack Query retry 3x
// Supabase: if (error) throw error + toast.error()
// Edge Functions: try/catch com JSON { error: "msg" }
// Auth: Cooldown progressivo
// Pagamento: Cron fallback se webhook falhar
```

## 🌐 39\. PWA, SEO & Performance

- **PWA:** vite-plugin-pwa, manifest.json, service worker, instalável como app
- **SEO:** robots.txt, HTML semântico, meta description, alt text
- **Lazy Loading:** React.lazy() + Suspense com PageLoader
- **Cache:** TanStack Query com cache inteligente
- **Imagens:** Compressão canvas antes de upload
- **Realtime:** Channels com cleanup no useEffect return
- **CSS:** Tailwind purgado
- **GPU:** willChange: "transform" nas animações pesadas

## 📦 40\. Pedidos & Transações (Admin)

#### AdminOrders

- Lista com username do comprador (resolve via profiles)
- Filtros: status, busca por username
- Reembolso atômico via RPC `process_order_refund()`
- Paginação e realtime updates

#### AdminTransactions

- Tipos: deposit, purchase, refund, commission, bonus, adjustment
- Filtro por tipo com badges coloridos
- Summary via `get_transaction_summary()`
- Export para CSV

## 🎈 41\. Componentes Flutuantes

- **FloatingSupportButton:** Botão circular red-500→red-600, badge de não-lidas, pulse ring, abre SupportChatWidget. Oculto em /dashboard/chat e /admin/support. Respeita `support_enabled`.
- **FloatingTelegramBot:** Ícone Telegram com link externo. localStorage dismiss. Oculto para admins.
- **FloatingChatBanner:** Banner com link para o chat. localStorage dismiss. Configurável via settings. Animação de entrada spring.

* * *

GG Store — Documentação Técnica Completa • Gerada automaticamente • Abril 2026