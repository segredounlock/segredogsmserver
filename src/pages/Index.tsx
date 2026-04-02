import { useMemo, useState, useEffect, useRef } from 'react';
import { getGreeting, formatDateBR, formatDateTimeBR, formatWeekdayShort } from '@/lib/brazil-time';
import { statusColors } from '@/lib/order-utils';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '@/i18n/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { getDisplayName } from '@/lib/user-utils';
import { DashboardLayout } from '@/components/DashboardLayout';
import { WelcomeBanners } from '@/components/WelcomeBanners';
import { AnimatedCounter } from '@/components/AnimatedCounter';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, DollarSign, Eye, ArrowRight, Wallet, Store, Zap, Clock, Star, Calendar, Ticket } from 'lucide-react';
import { AnimatedPackage, AnimatedShoppingBag, AnimatedWallet, AnimatedTrophy } from '@/components/animated/AnimatedIcons';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { mockOrders, mockChartData } from '@/lib/mockData';
import { motion } from 'framer-motion';



const Index = () => {
  const { t } = useLanguage();
  const { user, loading } = useAuth();

  const { data: orders = [], isLoading: ordersLoading } = useQuery({
    queryKey: ['dashboard-orders', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  // Use mock data as fallback when no real data
  const displayOrders = orders.length > 0 ? orders : mockOrders;

  const stats = useMemo(() => {
    const total = displayOrders.length;
    const pending = displayOrders.filter(o => o.status === 'pending').length;
    const completed = displayOrders.filter(o => o.status === 'completed').length;
    const processing = displayOrders.filter(o => o.status === 'processing').length;
    return { total, pending, completed, processing };
  }, [displayOrders]);

  const chartData = useMemo(() => {
    if (orders.length === 0) return mockChartData;
    const last7 = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d;
    });
    return last7.map(date => {
      const dayStr = date.toISOString().slice(0, 10);
      const label = formatWeekdayShort(date.toISOString());
      const count = orders.filter(o => o.created_at?.slice(0, 10) === dayStr).length;
      return { name: label, pedidos: count };
    });
  }, [orders]);

  if (!loading && !user) {
    return <LandingPage />;
  }

  // Time-based greeting like GG Store
  const greeting = getGreeting();
  const displayName = getDisplayName(user);

  const statCards = [
    { animatedIcon: <AnimatedShoppingBag size={24} />, value: stats.total, label: 'Total de Pedidos', bgColor: 'hsl(var(--stat-orange) / 0.12)' },
    { animatedIcon: <AnimatedPackage size={24} />, value: stats.pending, label: 'Pendentes', bgColor: 'hsl(var(--stat-pink) / 0.12)' },
    { animatedIcon: <AnimatedWallet size={24} />, value: stats.processing, label: 'Processando', bgColor: 'hsl(var(--stat-teal) / 0.12)' },
    { animatedIcon: <AnimatedTrophy size={24} />, value: stats.completed, label: 'Concluídos', bgColor: 'hsl(var(--stat-green) / 0.12)' },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-4 md:space-y-6 w-full overflow-hidden">
        {/* Welcome Banners */}
        <WelcomeBanners />

        {/* Greeting — desktop only (mobile shown in header) */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="hidden md:flex flex-row items-center justify-between gap-4"
        >
          <div>
            <h1 className="font-heading text-2xl font-bold md:text-3xl">
              {greeting.text}, <span className="snake-text-effect">{displayName}</span>!{' '}
              <motion.span
                className="inline-block origin-[70%_80%]"
                animate={{ rotate: [0, 14, -8, 14, -4, 10, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 3, ease: 'easeInOut' }}
              >
                {greeting.emoji}
              </motion.span>
            </h1>
            <p className="text-sm text-muted-foreground mt-1">Bem-vindo de volta ao painel</p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" asChild>
              <Link to="/services" className="gap-2">
                <Store className="h-4 w-4" /> Ver Serviços
              </Link>
            </Button>
            <Button size="sm" asChild>
              <Link to="/services" className="gap-2">
                <Zap className="h-4 w-4" /> Novo Pedido
              </Link>
            </Button>
          </div>
        </motion.div>

        {/* Mobile greeting — compact */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden flex items-center justify-between"
        >
          <h2 className="font-heading text-lg font-bold">
            {greeting.text}, <span className="snake-text-effect">{displayName}</span>!{' '}
            <motion.span
              className="inline-block origin-[70%_80%]"
              animate={{ rotate: [0, 14, -8, 14, -4, 10, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 3, ease: 'easeInOut' }}
            >
              {greeting.emoji}
            </motion.span>
          </h2>
          <Badge variant="secondary" className="text-[10px] gap-1 shrink-0">
            <Star className="h-3 w-3 text-warning" /> INICIANTE
          </Badge>
        </motion.div>

        {/* Balance Card — dark style with green accent */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <Card className="border-0 overflow-hidden relative" style={{ background: 'linear-gradient(135deg, hsl(var(--primary) / 0.15), hsl(var(--accent) / 0.1))' }}>
            <motion.div
              className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-success to-transparent"
              animate={{ opacity: [0.4, 0.8, 0.4] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-xs text-muted-foreground flex items-center gap-2">
                  <Wallet className="h-4 w-4 text-success" />
                  Seu Saldo
                </p>
                <motion.p
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200 }}
                  className="font-heading text-2xl md:text-3xl font-bold text-success mt-1"
                >
                  R$ <AnimatedCounter value={125.50} decimals={2} />
                </motion.p>
                <div className="flex items-center gap-3 mt-1.5">
                  <span className="text-[11px] text-muted-foreground">Comissão: <span className="text-success font-medium">R$ 4,96</span></span>
                  <span className="text-[11px] text-warning font-medium flex items-center gap-1">
                    <Star className="h-3 w-3" /> 10 pts
                  </span>
                </div>
              </div>
              <Button
                size="icon"
                className="h-11 w-11 rounded-xl bg-success hover:bg-success/90 text-white shadow-lg shadow-success/30"
                asChild
              >
                <Link to="/balance">
                  <span className="text-xl font-bold">+</span>
                </Link>
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* Semana + Cupons */}
        <div className="grid grid-cols-2 gap-3">
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="border-0 shadow-card relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-success to-success/30" />
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground flex items-center gap-1.5 font-medium">
                  <Calendar className="h-3.5 w-3.5" /> Semana
                </p>
                <div className="mt-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Pedidos</span>
                    <span className="text-sm font-bold text-primary"><AnimatedCounter value={stats.total} /></span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Pontos</span>
                    <span className="text-sm font-bold">10</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
            <Card className="border-0 shadow-card relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-warning to-warning/30" />
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground flex items-center gap-1.5 font-medium">
                  <Ticket className="h-3.5 w-3.5" /> Cupons
                </p>
                <div className="mt-3">
                  <p className="text-xs text-muted-foreground">Sem cupons</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Stats Row — 3 columns */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { animatedIcon: <AnimatedPackage size={28} />, label: 'Produtos', value: stats.total, bg: 'bg-primary/10' },
            { animatedIcon: <AnimatedShoppingBag size={28} />, label: 'Compras', value: stats.completed, bg: 'bg-success/10' },
            { animatedIcon: <AnimatedTrophy size={28} />, label: 'Pontos', value: 10, bg: 'bg-warning/10' },
          ].map((item, i) => (
            <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 + i * 0.08 }}>
              <Card className="border-0 shadow-card">
                <CardContent className="flex flex-col items-center gap-3 p-5">
                  <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${item.bg}`}>
                    {item.animatedIcon}
                  </div>
                  <p className="font-heading text-xl font-bold"><AnimatedCounter value={item.value} /></p>
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Quick Actions 2x2 — 3D tilt cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4" style={{ perspective: '800px' }}>
          {[
            { icon: Store, label: 'Loja', desc: 'Ver serviços', url: '/services', color: 'text-primary', bg: 'bg-primary/15', glow: 'hsl(var(--primary))' },
            { icon: Wallet, label: 'Saldo', desc: 'Adicionar', url: '/balance', color: 'text-success', bg: 'bg-success/15', glow: 'hsl(var(--success))' },
            { icon: Clock, label: 'Pedidos', desc: 'Histórico', url: '/orders', color: 'text-warning', bg: 'bg-warning/15', glow: 'hsl(142 71% 45%)' },
            { icon: Zap, label: 'Suporte', desc: 'Ajuda', url: '/support', color: 'text-cyan-400', bg: 'bg-cyan-400/15', glow: 'hsl(188 80% 60%)' },
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, rotateY: -30, z: -100 }}
              animate={{ opacity: 1, rotateY: 0, z: 0 }}
              transition={{ type: 'spring', stiffness: 120, damping: 14, delay: 0.3 + i * 0.1 }}
              whileHover={{
                rotateY: 8,
                rotateX: -5,
                scale: 1.05,
                z: 30,
                transition: { type: 'spring', stiffness: 300, damping: 15 },
              }}
              whileTap={{ scale: 0.95, rotateY: 0, rotateX: 0 }}
              style={{ transformStyle: 'preserve-3d' }}
            >
              <Link to={item.url}>
                <Card
                  className="border-0 shadow-card cursor-pointer overflow-hidden relative group"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  {/* Glow effect on hover */}
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-500 rounded-xl"
                    style={{ background: `radial-gradient(circle at 50% 0%, ${item.glow}, transparent 70%)` }}
                  />
                  <CardContent className="flex flex-col items-center gap-3 p-6 relative z-10">
                    <motion.div
                      className={`h-16 w-16 rounded-2xl flex items-center justify-center ${item.bg}`}
                      whileHover={{
                        rotateZ: [0, -10, 10, -5, 0],
                        transition: { duration: 0.5 },
                      }}
                      style={{ transformStyle: 'preserve-3d', transform: 'translateZ(20px)' }}
                    >
                      <item.icon className={`h-8 w-8 ${item.color}`} />
                    </motion.div>
                    <p className="text-sm font-heading font-bold" style={{ transform: 'translateZ(15px)' }}>{item.label}</p>
                    <p className="text-xs text-muted-foreground" style={{ transform: 'translateZ(10px)' }}>{item.desc}</p>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Chart + Recent Orders */}
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="border-0 shadow-card overflow-hidden">
            <CardContent className="p-3 md:p-5">
              <h3 className="font-heading text-base md:text-lg font-semibold mb-4">Pedidos nos últimos 7 dias</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartData} margin={{ top: 5, right: 15, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} allowDecimals={false} tickLine={false} axisLine={false} width={30} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                  <Bar dataKey="pedidos" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-card overflow-hidden">
            <CardContent className="p-3 md:p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-heading text-base md:text-lg font-semibold flex items-center gap-2">
                  <Clock className="h-4 w-4 md:h-5 md:w-5 text-primary" />
                  Pedidos Recentes
                </h3>
                <Button variant="ghost" size="sm" asChild className="text-primary text-xs px-2 h-7">
                  <Link to="/orders" className="gap-1">Ver todos <ArrowRight className="h-3 w-3" /></Link>
                </Button>
              </div>
              {ordersLoading ? (
                <p className="text-sm text-muted-foreground py-8 text-center">Carregando...</p>
              ) : (
                <div className="space-y-1">
                  {displayOrders.slice(0, 5).map(order => (
                    <div key={order.id} className="flex items-center gap-2.5 p-2.5 rounded-lg hover:bg-muted/50 transition-colors">
                      <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                        order.status === 'completed' ? 'bg-success/10' :
                        order.status === 'processing' ? 'bg-primary/10' :
                        order.status === 'pending' ? 'bg-warning/10' : 'bg-destructive/10'
                      }`}>
                        <Zap className={`h-4 w-4 ${
                          order.status === 'completed' ? 'text-success' :
                          order.status === 'processing' ? 'text-primary' :
                          order.status === 'pending' ? 'text-warning' : 'text-destructive'
                        }`} />
                      </div>
                      <div className="min-w-0 flex-1 overflow-hidden">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs md:text-sm font-medium truncate min-w-0 flex-1">{order.service_name}</p>
                          <div className="flex items-center gap-1 shrink-0">
                            <span className={`h-2 w-2 rounded-full shrink-0 ${
                              order.status === 'completed' ? 'bg-success' :
                              order.status === 'processing' ? 'bg-primary animate-pulse' :
                              order.status === 'pending' ? 'bg-warning' : 'bg-destructive'
                            }`} />
                            <span className={`text-[11px] font-medium whitespace-nowrap ${
                              order.status === 'completed' ? 'text-success' :
                              order.status === 'processing' ? 'text-primary' :
                              order.status === 'pending' ? 'text-warning' : 'text-destructive'
                            }`}>
                              {order.status === 'completed' ? 'Concluído' :
                               order.status === 'processing' ? 'Processando' :
                               order.status === 'pending' ? 'Pendente' :
                               order.status === 'cancelled' ? 'Cancelado' : 'Rejeitado'}
                            </span>
                          </div>
                        </div>
                        <p className="text-[10px] md:text-xs text-muted-foreground">
                          {formatDateTimeBR(order.created_at)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

/* ─── Landing page for unauthenticated visitors ─── */
import { Layout } from '@/components/Layout';
import { Shield, Headphones, Smartphone as SmartphoneLanding, Hash, Send, Unlock, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';

interface ServiceCard {
  id: string;
  name: string;
  credit: number | null;
  sell_price: number | null;
  group_name: string | null;
  service_type: string;
  extra_data: any;
  image_url: string | null;
}

const cleanName = (name: string) =>
  name.replace(/[✅✔️⚠️‼️☁️🔥💎⭐️🚀💰🛡️]/g, '').replace(/\[SERVER \d+\]/gi, '').trim();

const getTime = (extra: any): string =>
  extra?.TIME || extra?.DELIVERYTIME || extra?.time || '';

// Color palette for service avatars
const avatarColors = [
  ['#DC2626', '#B91C1C'], // red (primary)
  ['#10B981', '#059669'], // green (success)
  ['#F59E0B', '#D97706'], // amber (warning)
  ['#EF4444', '#DC2626'], // red variant
  ['#EC4899', '#DB2777'], // pink
  ['#06B6D4', '#0891B2'], // cyan
  ['#F97316', '#EA580C'], // orange
  ['#E11D48', '#BE123C'], // rose
];

const getAvatarColor = (name: string) => {
  const hash = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  return avatarColors[hash % avatarColors.length];
};

const ServiceGridCard = ({ service, onClick }: { service: ServiceCard; onClick: () => void }) => {
  const name = cleanName(service.name);
  const time = getTime(service.extra_data);
  const price = service.sell_price ?? service.credit ?? 0;
  const initials = cleanName(service.group_name || name).substring(0, 2).toUpperCase();
  const [bg1, bg2] = getAvatarColor(service.group_name || service.name);
  const [imgError, setImgError] = useState(false);
  const hasImage = service.image_url && !imgError;

  return (
    <button
      onClick={onClick}
      className="flex items-center gap-3 p-4 bg-card rounded-xl border border-border/40 hover:shadow-lg hover:border-primary/30 transition-all duration-200 text-left w-full group"
    >
      {/* Service image or fallback avatar */}
      {hasImage ? (
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-muted/50 overflow-hidden border border-border/30">
          <img
            src={service.image_url!}
            alt={name}
            className="h-12 w-12 object-contain"
            loading="lazy"
            onError={() => setImgError(true)}
          />
        </div>
      ) : (
        <div
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl text-white font-bold text-sm shadow-sm"
          style={{ background: `linear-gradient(135deg, ${bg1}, ${bg2})` }}
        >
          {initials}
        </div>
      )}
      {/* Info */}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium leading-tight line-clamp-2 group-hover:text-primary transition-colors">
          {name}
        </p>
        <div className="flex items-center gap-3 mt-2">
          <span className="text-sm font-bold text-success">
            R$ {price.toFixed(2)}
          </span>
          {time && (
            <span className="text-xs text-warning font-medium flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {time}
            </span>
          )}
        </div>
      </div>
    </button>
  );
};

const SectionHeader = ({ title }: { title: string }) => (
  <div className="flex items-center gap-3 mb-5">
    <div className="w-1 h-8 rounded-full bg-success" />
    <h2 className="font-heading text-base font-bold uppercase tracking-wider text-success">
      {title}
    </h2>
  </div>
);

const LandingPage = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [heroSlide, setHeroSlide] = useState(0);

  const { data: services = [], isLoading } = useQuery({
    queryKey: ['public-services'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('services')
        .select('id, name, credit, sell_price, group_name, service_type, extra_data, image_url')
        .eq('is_active', true)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as ServiceCard[];
    },
  });

  // Hero carousel auto-advance
  const heroSlides = [
    {
      title: t('landing.hero.title'),
      subtitle: t('landing.hero.subtitle'),
      desc: t('landing.hero.description'),
      gradient: 'from-[#1a0a0a] via-[#2a0a0a] to-[#0a0a0a]',
    },
    {
      title: t('landing.features.fast.title'),
      subtitle: t('landing.features.fast.desc'),
      desc: t('landing.features.support.desc'),
      gradient: 'from-[#0a0a0a] via-[#2a0808] to-[#3a0a0a]',
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroSlide(prev => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const recentServices = services.slice(0, 12);
  const bestSelling = useMemo(() => {
    return [...services]
      .filter(s => (s.sell_price ?? s.credit ?? 0) > 0)
      .sort(() => 0.5 - Math.random()) // shuffle for variety
      .slice(0, 12);
  }, [services]);

  const uniqueGroups = useMemo(() => {
    const groups = new Map<string, string>();
    services.forEach(s => {
      if (s.group_name) {
        const clean = cleanName(s.group_name);
        if (clean.length > 2 && !groups.has(clean)) {
          groups.set(clean, s.group_name);
        }
      }
    });
    return Array.from(groups.entries()).slice(0, 10);
  }, [services]);

  const handleOrder = () => navigate('/login');

  const features = [
    { icon: Zap, title: t('landing.features.fast.title'), desc: t('landing.features.fast.desc') },
    { icon: Shield, title: t('landing.features.safe.title'), desc: t('landing.features.safe.desc') },
    { icon: Headphones, title: t('landing.features.support.title'), desc: t('landing.features.support.desc') },
    { icon: DollarSign, title: t('landing.features.price.title'), desc: t('landing.features.price.desc') },
  ];

  const steps = [
    { icon: SmartphoneLanding, title: t('landing.how.step1'), desc: t('landing.how.step1.desc'), num: '1' },
    { icon: Hash, title: t('landing.how.step2'), desc: t('landing.how.step2.desc'), num: '2' },
    { icon: Send, title: t('landing.how.step3'), desc: t('landing.how.step3.desc'), num: '3' },
    { icon: Unlock, title: t('landing.how.step4'), desc: t('landing.how.step4.desc'), num: '4' },
  ];

  return (
    <Layout>
      {/* Hero Carousel */}
      <section className="relative overflow-hidden">
        <div className="relative">
          {heroSlides.map((slide, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: i === heroSlide ? 1 : 0 }}
              transition={{ duration: 0.7 }}
              className={`${i === heroSlide ? 'block' : 'hidden'} bg-gradient-to-r ${slide.gradient}`}
            >
              <div className="container py-14 md:py-20">
                <div className="max-w-2xl">
                  <motion.h1
                    key={`title-${heroSlide}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="font-heading text-3xl md:text-5xl font-bold text-white leading-tight"
                  >
                    {slide.title}
                  </motion.h1>
                  <motion.p
                    key={`sub-${heroSlide}`}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="mt-2 text-lg md:text-xl text-white/80 font-medium"
                  >
                    {slide.subtitle}
                  </motion.p>
                  <motion.p
                    key={`desc-${heroSlide}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    className="mt-3 text-sm text-white/60 max-w-lg"
                  >
                    {slide.desc}
                  </motion.p>
                  <motion.div
                    key={`cta-${heroSlide}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                    className="mt-6 flex gap-3"
                  >
                    <Button size="lg" className="bg-success hover:bg-success/90 text-white font-semibold px-6" asChild>
                      <Link to="/services">{t('landing.hero.cta')}</Link>
                    </Button>
                    <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 px-6" asChild>
                      <Link to="/login">{t('nav.login')}</Link>
                    </Button>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          ))}
          {/* Carousel dots */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
            {heroSlides.map((_, i) => (
              <button
                key={i}
                onClick={() => setHeroSlide(i)}
                className={`h-2 rounded-full transition-all ${i === heroSlide ? 'w-6 bg-white' : 'w-2 bg-white/40'}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Services Content */}
      <div className="bg-background">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {/* Recent Added */}
             {recentServices.length > 0 && (
              <section className="py-8 border-b border-border/50">
                <div className="container">
                  <SectionHeader title="Adicionados Recentemente" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {recentServices.map((s, i) => (
                      <motion.div
                        key={s.id}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: '-40px' }}
                        transition={{ duration: 0.4, delay: i * 0.05 }}
                      >
                        <ServiceGridCard service={s} onClick={handleOrder} />
                      </motion.div>
                    ))}
                  </div>
                  {services.length > 12 && (
                    <div className="mt-6 text-center">
                      <Button variant="outline" asChild>
                        <Link to="/services" className="gap-2">
                          Ver Todos os Serviços <ArrowRight className="h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Best Selling */}
            {bestSelling.length > 0 && (
              <section className="py-8 border-b border-border/50">
                <div className="container">
                  <SectionHeader title="Mais Vendidos" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {bestSelling.map((s, i) => (
                      <motion.div
                        key={`best-${s.id}`}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: '-40px' }}
                        transition={{ duration: 0.4, delay: i * 0.05 }}
                      >
                        <ServiceGridCard service={s} onClick={handleOrder} />
                      </motion.div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* Categories / Official Seller */}
            {uniqueGroups.length > 0 && (
              <section className="py-8 border-b border-border/50">
                <div className="container">
                  <SectionHeader title="Categorias" />
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                    {uniqueGroups.map(([clean, original], i) => {
                      const [bg1, bg2] = getAvatarColor(original);
                      return (
                        <motion.button
                          key={i}
                          onClick={() => navigate('/login')}
                          initial={{ opacity: 0, scale: 0.9 }}
                          whileInView={{ opacity: 1, scale: 1 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.3, delay: i * 0.04 }}
                          whileHover={{ scale: 1.05 }}
                          className="flex flex-col items-center gap-2 p-4 bg-card rounded-xl border border-border/40 hover:shadow-md hover:border-primary/30 transition-all group"
                        >
                          <div
                            className="h-14 w-14 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-sm"
                            style={{ background: `linear-gradient(135deg, ${bg1}, ${bg2})` }}
                          >
                            {clean.substring(0, 2).toUpperCase()}
                          </div>
                          <p className="text-xs font-medium text-center line-clamp-2 group-hover:text-primary transition-colors">
                            {clean}
                          </p>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </section>
            )}
          </>
        )}

        {/* Features */}
        <section className="py-12 border-b border-border/50">
          <div className="container">
            <h2 className="font-heading text-2xl font-bold text-center mb-8">{t('landing.features.title')}</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((f, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.1 }}
                  className="text-center group"
                >
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                    className="mb-3 mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors"
                  >
                    <f.icon className="h-7 w-7 text-primary" />
                  </motion.div>
                  <h3 className="font-heading text-sm font-semibold mb-1">{f.title}</h3>
                  <p className="text-xs text-muted-foreground">{f.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="py-12 border-b border-border/50">
          <div className="container">
            <h2 className="font-heading text-2xl font-bold text-center mb-8">{t('landing.how.title')}</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.12 }}
                  className="relative text-center group"
                >
                  <motion.div
                    whileHover={{ scale: 1.15 }}
                    className="mb-3 inline-flex h-14 w-14 items-center justify-center rounded-full bg-success/10 group-hover:bg-success/20 transition-colors"
                  >
                    <span className="font-heading text-xl font-bold text-success">{step.num}</span>
                  </motion.div>
                  <h3 className="font-heading text-sm font-semibold mb-1">{step.title}</h3>
                  <p className="text-xs text-muted-foreground">{step.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <motion.section
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="bg-gradient-to-r from-success to-success/80"
        >
          <div className="container py-10 text-center">
            <motion.h2
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="font-heading text-2xl font-bold text-white md:text-3xl mb-2"
            >
              {t('landing.hero.title')}
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-white/80 mb-6 max-w-lg mx-auto text-sm"
            >
              {t('landing.hero.description')}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex items-center justify-center gap-3"
            >
              <Button size="lg" variant="secondary" className="font-semibold px-8" asChild>
                <Link to="/signup">{t('nav.signup')}</Link>
              </Button>
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 px-8" asChild>
                <Link to="/login">{t('nav.login')}</Link>
              </Button>
            </motion.div>
          </div>
        </motion.section>
      </div>
    </Layout>
  );
};

export default Index;
