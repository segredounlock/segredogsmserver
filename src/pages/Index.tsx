import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '@/i18n/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, DollarSign, Eye, ShoppingCart, ArrowRight, Package } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

const statusColors: Record<string, string> = {
  pending: 'bg-warning/10 text-warning border-warning/20',
  processing: 'bg-primary/10 text-primary border-primary/20',
  completed: 'bg-success/10 text-success border-success/20',
  cancelled: 'bg-destructive/10 text-destructive border-destructive/20',
  rejected: 'bg-destructive/10 text-destructive border-destructive/20',
};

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

  const stats = useMemo(() => {
    const total = orders.length;
    const pending = orders.filter(o => o.status === 'pending').length;
    const completed = orders.filter(o => o.status === 'completed').length;
    const processing = orders.filter(o => o.status === 'processing').length;
    return { total, pending, completed, processing };
  }, [orders]);

  const chartData = useMemo(() => {
    const last7 = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d;
    });
    return last7.map(date => {
      const dayStr = date.toISOString().slice(0, 10);
      const label = date.toLocaleDateString('pt-BR', { weekday: 'short' });
      const count = orders.filter(o => o.created_at?.slice(0, 10) === dayStr).length;
      return { name: label, pedidos: count };
    });
  }, [orders]);

  if (!loading && !user) {
    return <LandingPage />;
  }

  const statCards = [
    { icon: ShoppingCart, value: stats.total, label: 'Total de Pedidos', color: 'hsl(var(--stat-orange))', bgColor: 'hsl(var(--stat-orange) / 0.12)' },
    { icon: Package, value: stats.pending, label: 'Pendentes', color: 'hsl(var(--stat-pink))', bgColor: 'hsl(var(--stat-pink) / 0.12)' },
    { icon: Eye, value: stats.processing, label: 'Processando', color: 'hsl(var(--stat-teal))', bgColor: 'hsl(var(--stat-teal) / 0.12)' },
    { icon: DollarSign, value: stats.completed, label: 'Concluídos', color: 'hsl(var(--stat-green))', bgColor: 'hsl(var(--stat-green) / 0.12)' },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold md:text-3xl">Dashboard 👋</h1>
          <p className="text-sm text-muted-foreground mt-1">Visão geral dos seus pedidos</p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat, i) => (
            <Card key={i} className="border-0 shadow-sm">
              <CardContent className="flex items-center gap-4 p-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: stat.bgColor }}>
                  <stat.icon className="h-6 w-6" style={{ color: stat.color }} />
                </div>
                <div>
                  <p className="font-heading text-2xl font-bold">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Orders Chart */}
          <Card className="border-0 shadow-sm">
            <CardContent className="p-5">
              <h3 className="font-heading text-lg font-semibold mb-6">Pedidos nos últimos 7 dias</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} allowDecimals={false} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                  <Bar dataKey="pedidos" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Recent Orders */}
          <Card className="border-0 shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-heading text-lg font-semibold">Pedidos Recentes</h3>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/orders" className="gap-1">Ver todos <ArrowRight className="h-3 w-3" /></Link>
                </Button>
              </div>
              {ordersLoading ? (
                <p className="text-sm text-muted-foreground py-8 text-center">Carregando...</p>
              ) : orders.length === 0 ? (
                <div className="flex flex-col items-center py-8 gap-2">
                  <Package className="h-8 w-8 text-muted-foreground/50" />
                  <p className="text-sm text-muted-foreground">Nenhum pedido ainda</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.slice(0, 5).map(order => (
                    <div key={order.id} className="flex items-center justify-between border-b border-border/50 pb-2 last:border-0">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">{order.service_name}</p>
                        <p className="text-xs text-muted-foreground">{new Date(order.created_at).toLocaleDateString('pt-BR')}</p>
                      </div>
                      <Badge variant="outline" className={`ml-2 text-xs ${statusColors[order.status] || ''}`}>{order.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-5">
              <h3 className="font-heading text-lg font-semibold mb-4">{t('services.title')}</h3>
              <p className="text-sm text-muted-foreground mb-4">{t('services.subtitle')}</p>
              <Button asChild size="sm">
                <Link to="/services" className="gap-2">{t('landing.hero.cta')} <ArrowRight className="h-4 w-4" /></Link>
              </Button>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-5">
              <h3 className="font-heading text-lg font-semibold mb-4">{t('orders.title')}</h3>
              <p className="text-sm text-muted-foreground mb-4">{t('orders.subtitle')}</p>
              <Button asChild variant="outline" size="sm">
                <Link to="/orders" className="gap-2">{t('landing.hero.cta2')} <ArrowRight className="h-4 w-4" /></Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

/* ─── Landing page for unauthenticated visitors ─── */
import { Layout } from '@/components/Layout';
import { Zap, Shield, Headphones, Smartphone, Hash, Send, Unlock, Clock, Star, ChevronRight, Loader2 } from 'lucide-react';

interface ServiceCard {
  id: string;
  name: string;
  credit: number | null;
  sell_price: number | null;
  group_name: string | null;
  service_type: string;
  extra_data: any;
}

const cleanServiceName = (name: string) => {
  // Remove emojis and special markers but keep meaningful text
  return name
    .replace(/[✅✔️⚠️‼️☁️🔥💎⭐️🚀💰🛡️]/g, '')
    .replace(/\[SERVER \d+\]/gi, '')
    .trim();
};

const getDeliveryTime = (extra: any): string => {
  if (!extra) return '';
  return extra.TIME || extra.DELIVERYTIME || extra.time || '';
};

const ServiceCardItem = ({ service, onClick }: { service: ServiceCard; onClick: () => void }) => {
  const time = getDeliveryTime(service.extra_data);
  const price = service.sell_price ?? service.credit ?? 0;
  const displayName = cleanServiceName(service.name);
  
  // Get first letter(s) for avatar
  const initials = (service.group_name || displayName)
    .replace(/[✅✔️⚠️‼️☁️🔥💎⭐️🚀💰🛡️]/g, '')
    .trim()
    .substring(0, 2)
    .toUpperCase();

  // Color based on group name hash
  const colors = [
    'from-primary to-primary/80',
    'from-accent to-accent/80', 
    'from-success to-success/80',
    'from-warning to-warning/80',
    'from-stat-teal to-stat-teal/80',
    'from-stat-pink to-stat-pink/80',
    'from-stat-orange to-stat-orange/80',
  ];
  const hash = (service.group_name || service.name).split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const colorClass = colors[hash % colors.length];

  return (
    <button
      onClick={onClick}
      className="group flex items-start gap-3 p-3 rounded-xl bg-card border border-border/50 hover:border-primary/30 hover:shadow-md transition-all text-left w-full"
    >
      <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${colorClass} text-primary-foreground font-bold text-xs`}>
        {initials}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium leading-tight line-clamp-2 group-hover:text-primary transition-colors">
          {displayName}
        </p>
        <div className="flex items-center gap-2 mt-1.5">
          <span className="text-xs font-bold text-success">
            R$ {price.toFixed(2)}
          </span>
          {time && (
            <span className="text-xs text-muted-foreground flex items-center gap-0.5">
              <Clock className="h-3 w-3" />
              {time}
            </span>
          )}
        </div>
      </div>
    </button>
  );
};

const ServiceSection = ({ title, services, onOrder }: { title: string; services: ServiceCard[]; onOrder: (s: ServiceCard) => void }) => {
  if (services.length === 0) return null;
  
  return (
    <section className="py-8">
      <div className="container">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-1 h-7 rounded-full bg-primary" />
          <h2 className="font-heading text-lg font-bold uppercase tracking-wide">{title}</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {services.map(s => (
            <ServiceCardItem key={s.id} service={s} onClick={() => onOrder(s)} />
          ))}
        </div>
      </div>
    </section>
  );
};

const LandingPage = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();

  // Fetch public services (active ones from services table)
  const { data: services = [], isLoading } = useQuery({
    queryKey: ['public-services'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('services')
        .select('id, name, credit, sell_price, group_name, service_type, extra_data')
        .eq('is_active', true)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as ServiceCard[];
    },
  });

  // Split into sections
  const recentServices = services.slice(0, 12);
  const popularServices = services
    .filter(s => (s.sell_price ?? s.credit ?? 0) > 0)
    .sort((a, b) => (a.sell_price ?? a.credit ?? 0) - (b.sell_price ?? b.credit ?? 0))
    .slice(0, 12);

  // Group names for "brands" section
  const uniqueGroups = useMemo(() => {
    const groups = new Set<string>();
    services.forEach(s => {
      if (s.group_name) groups.add(s.group_name);
    });
    return Array.from(groups).slice(0, 12);
  }, [services]);

  const handleOrder = (service: ServiceCard) => {
    navigate('/login');
  };

  const features = [
    { icon: Zap, title: t('landing.features.fast.title'), desc: t('landing.features.fast.desc') },
    { icon: Shield, title: t('landing.features.safe.title'), desc: t('landing.features.safe.desc') },
    { icon: Headphones, title: t('landing.features.support.title'), desc: t('landing.features.support.desc') },
    { icon: DollarSign, title: t('landing.features.price.title'), desc: t('landing.features.price.desc') },
  ];

  const steps = [
    { icon: Smartphone, title: t('landing.how.step1'), desc: t('landing.how.step1.desc'), num: '01' },
    { icon: Hash, title: t('landing.how.step2'), desc: t('landing.how.step2.desc'), num: '02' },
    { icon: Send, title: t('landing.how.step3'), desc: t('landing.how.step3.desc'), num: '03' },
    { icon: Unlock, title: t('landing.how.step4'), desc: t('landing.how.step4.desc'), num: '04' },
  ];

  return (
    <Layout>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-accent">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImciIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTTAgMGg2MHY2MEgweiIgZmlsbD0ibm9uZSIvPjxwYXRoIGQ9Ik0zMCAzMG0tMjggMGEyOCAyOCAwIDEgMCA1NiAwIDI4IDI4IDAgMSAwLTU2IDB6IiBmaWxsPSJub25lIiBzdHJva2U9InJnYmEoMjU1LDI1NSwyNTUsMC4wNSkiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3QgZmlsbD0idXJsKCNnKSIgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIvPjwvc3ZnPg==')] opacity-30" />
        <div className="container relative py-16 md:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="font-heading text-4xl font-bold tracking-tight text-primary-foreground md:text-6xl animate-fade-in">
              {t('landing.hero.title')}
            </h1>
            <p className="mt-2 text-xl font-semibold text-primary-foreground/90 md:text-2xl">
              {t('landing.hero.subtitle')}
            </p>
            <p className="mt-4 text-base text-primary-foreground/70 max-w-xl mx-auto">
              {t('landing.hero.description')}
            </p>
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <Button size="lg" variant="secondary" className="text-base px-8 font-semibold" asChild>
                <Link to="/services">{t('landing.hero.cta')}</Link>
              </Button>
              <Button size="lg" variant="outline" className="text-base px-8 border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10" asChild>
                <Link to="/login">{t('nav.login')}</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Services sections */}
      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <>
          <ServiceSection
            title={t('landing.features.fast.title') + ' — ' + t('services.title')}
            services={recentServices}
            onOrder={handleOrder}
          />

          {popularServices.length > 0 && (
            <div className="bg-muted/30">
              <ServiceSection
                title={t('landing.features.price.title')}
                services={popularServices}
                onOrder={handleOrder}
              />
            </div>
          )}

          {/* Brands / Groups */}
          {uniqueGroups.length > 0 && (
            <section className="py-8 border-t">
              <div className="container">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-1 h-7 rounded-full bg-primary" />
                  <h2 className="font-heading text-lg font-bold uppercase tracking-wide">
                    {t('landing.features.safe.title')} — Categorias
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {uniqueGroups.map((g, i) => (
                    <Button
                      key={i}
                      variant="outline"
                      size="sm"
                      className="text-xs"
                      onClick={() => navigate('/login')}
                    >
                      {cleanServiceName(g)}
                    </Button>
                  ))}
                </div>
              </div>
            </section>
          )}
        </>
      )}

      {/* Features */}
      <section className="border-t bg-card">
        <div className="container py-16">
          <h2 className="font-heading text-2xl font-bold text-center mb-10 md:text-3xl">{t('landing.features.title')}</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f, i) => (
              <div key={i} className="text-center group">
                <div className="mb-4 mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                  <f.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-heading text-base font-semibold mb-1">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-t">
        <div className="container py-16">
          <h2 className="font-heading text-2xl font-bold text-center mb-10 md:text-3xl">{t('landing.how.title')}</h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <div key={i} className="relative text-center group">
                <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                  <step.icon className="h-7 w-7 text-primary" />
                </div>
                <span className="absolute -top-2 -right-2 font-heading text-4xl font-bold text-muted/30 select-none">{step.num}</span>
                <h3 className="font-heading text-base font-semibold mb-1">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t bg-primary">
        <div className="container py-12 text-center">
          <h2 className="font-heading text-2xl font-bold text-primary-foreground md:text-3xl mb-3">{t('landing.hero.title')}</h2>
          <p className="text-primary-foreground/80 mb-6 max-w-xl mx-auto">{t('landing.hero.description')}</p>
          <div className="flex items-center justify-center gap-3">
            <Button size="lg" variant="secondary" className="text-base px-8" asChild>
              <Link to="/signup">{t('nav.signup')}</Link>
            </Button>
            <Button size="lg" variant="outline" className="text-base px-8 border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10" asChild>
              <Link to="/login">{t('nav.login')}</Link>
            </Button>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Index;
