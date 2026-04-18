import { useMemo, useState, useEffect, useRef } from 'react';
import { getGreeting, formatDateBR, formatDateTimeBR, formatWeekdayShort } from '@/shared/lib/brazil-time';
import { statusColors } from '@/features/orders/lib/order-utils';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '@/shared/i18n/LanguageContext';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { getDisplayName } from '@/shared/lib/user-utils';
import { DashboardLayout } from '@/layout/DashboardLayout';
import { WelcomeBanners } from '@/features/landing/components/WelcomeBanners';
import { AnimatedCounter } from '@/shared/components/AnimatedCounter';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Users, DollarSign, Eye, ArrowRight, Wallet, Store, Zap, Clock, Star, Calendar, Ticket } from 'lucide-react';
import { AnimatedPackage, AnimatedShoppingBag, AnimatedWallet, AnimatedTrophy } from '@/features/admin/components/animated/AnimatedIcons';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { mockOrders, mockChartData } from '@/shared/lib/mockData';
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
        <div className="grid grid-cols-3 gap-2 md:gap-4">
          {[
            { animatedIcon: <AnimatedPackage size={24} />, label: 'Produtos', value: stats.total, bg: 'bg-primary/10' },
            { animatedIcon: <AnimatedShoppingBag size={24} />, label: 'Compras', value: stats.completed, bg: 'bg-success/10' },
            { animatedIcon: <AnimatedTrophy size={24} />, label: 'Pontos', value: 10, bg: 'bg-warning/10' },
          ].map((item, i) => (
            <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 + i * 0.08 }}>
              <Card className="border-0 shadow-card">
                <CardContent className="flex flex-col items-center gap-2 p-3 md:p-5">
                  <div className={`h-10 w-10 md:h-12 md:w-12 rounded-xl flex items-center justify-center ${item.bg}`}>
                    {item.animatedIcon}
                  </div>
                  <p className="font-heading text-lg md:text-xl font-bold"><AnimatedCounter value={item.value} /></p>
                  <p className="text-[11px] md:text-xs text-muted-foreground">{item.label}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Quick Actions 2x2 — 3D tilt cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4" style={{ perspective: '800px' }}>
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
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-500 rounded-xl"
                    style={{ background: `radial-gradient(circle at 50% 0%, ${item.glow}, transparent 70%)` }}
                  />
                  <CardContent className="flex flex-col items-center gap-2 p-4 md:p-6 relative z-10">
                    <motion.div
                      className={`h-12 w-12 md:h-16 md:w-16 rounded-2xl flex items-center justify-center ${item.bg}`}
                      whileHover={{
                        rotateZ: [0, -10, 10, -5, 0],
                        transition: { duration: 0.5 },
                      }}
                      style={{ transformStyle: 'preserve-3d', transform: 'translateZ(20px)' }}
                    >
                      <item.icon className={`h-6 w-6 md:h-8 md:w-8 ${item.color}`} />
                    </motion.div>
                    <p className="text-xs md:text-sm font-heading font-bold" style={{ transform: 'translateZ(15px)' }}>{item.label}</p>
                    <p className="text-[11px] md:text-xs text-muted-foreground" style={{ transform: 'translateZ(10px)' }}>{item.desc}</p>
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
                    <div key={order.id} className={`flex items-center gap-2 p-2 md:p-2.5 rounded-lg transition-colors ${
                      order.status === 'completed' ? 'bg-success/5 border-l-2 border-l-success/40' :
                      order.status === 'processing' ? 'bg-warning/5 border-l-2 border-l-warning/40' :
                      order.status === 'pending' ? 'bg-blue-500/5 border-l-2 border-l-blue-500/40' :
                      'bg-destructive/5 border-l-2 border-l-destructive/40'
                    }`}>
                      <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                         order.status === 'completed' ? 'bg-success/10' :
                        order.status === 'processing' ? 'bg-warning/10' :
                        order.status === 'pending' ? 'bg-blue-500/10' : 'bg-destructive/10'
                      }`}>
                        <Zap className={`h-4 w-4 ${
                          order.status === 'completed' ? 'text-success' :
                          order.status === 'processing' ? 'text-warning' :
                          order.status === 'pending' ? 'text-blue-400' : 'text-destructive'
                        }`} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs md:text-sm font-medium truncate">{order.service_name}</p>
                        <div className="flex items-center justify-between mt-0.5">
                          <p className="text-[10px] md:text-xs text-muted-foreground">
                            {formatDateTimeBR(order.created_at)}
                          </p>
                          <div className="flex items-center gap-1 shrink-0">
                             <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                              order.status === 'completed' ? 'bg-success' :
                              order.status === 'processing' ? 'bg-warning animate-pulse' :
                              order.status === 'pending' ? 'bg-blue-400' : 'bg-destructive'
                            }`} />
                            <span className={`text-[10px] md:text-[11px] font-medium whitespace-nowrap ${
                              order.status === 'completed' ? 'text-success' :
                              order.status === 'processing' ? 'text-warning' :
                              order.status === 'pending' ? 'text-blue-400' : 'text-destructive'
                            }`}>
                              {order.status === 'completed' ? 'Concluído' :
                               order.status === 'processing' ? 'Processando' :
                               order.status === 'pending' ? 'Pendente' :
                               order.status === 'cancelled' ? 'Cancelado' : 'Rejeitado'}
                            </span>
                          </div>
                        </div>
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
import { Layout } from '@/layout/Layout';
import HeroSection from '@/features/landing/components/HeroSection';
import ServiceGrid from '@/features/landing/components/ServiceGrid';
import BenefitsSection from '@/features/landing/components/BenefitsSection';
import PromoBannersCarousel from '@/features/landing/components/PromoBannersCarousel';

const LandingPage = () => {
  return (
    <Layout>
      {/* Lateral page vignette — matches container edge proportions (dark mode only) */}
      <div
        className="hidden dark:block fixed inset-y-0 left-0 bg-gradient-to-r from-black/70 via-black/20 to-transparent pointer-events-none z-[1]"
        style={{ width: 'max(4rem, calc((100vw - 1280px) / 2 + 2rem))' }}
      />
      <div
        className="hidden dark:block fixed inset-y-0 right-0 bg-gradient-to-l from-black/70 via-black/20 to-transparent pointer-events-none z-[1]"
        style={{ width: 'max(4rem, calc((100vw - 1280px) / 2 + 2rem))' }}
      />
      <PromoBannersCarousel />
      <HeroSection />
      <ServiceGrid />
      <BenefitsSection />
    </Layout>
  );
};

export default Index;
