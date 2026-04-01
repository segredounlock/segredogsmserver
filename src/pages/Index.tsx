import { useMemo } from 'react';
import { Link } from 'react-router-dom';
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

  if (!loading && !user) {
    return <LandingPage />;
  }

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
import { Zap, Shield, Headphones, Smartphone, Hash, Send, Unlock } from 'lucide-react';

const LandingPage = () => {
  const { t } = useLanguage();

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
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="container relative py-24 md:py-36">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border bg-card px-4 py-1.5 text-sm text-muted-foreground">
              <Unlock className="h-3.5 w-3.5 text-primary" />
              {t('landing.hero.subtitle')}
            </div>
            <h1 className="font-heading text-5xl font-bold tracking-tight md:text-7xl animate-fade-in">
              {t('landing.hero.title')}
            </h1>
            <p className="mt-6 text-lg text-muted-foreground md:text-xl max-w-2xl mx-auto animate-fade-in" style={{ animationDelay: '0.1s' }}>
              {t('landing.hero.description')}
            </p>
            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center animate-fade-in" style={{ animationDelay: '0.2s' }}>
              <Button size="lg" className="text-base px-8" asChild>
                <Link to="/login">{t('nav.login')}</Link>
              </Button>
              <Button size="lg" variant="outline" className="text-base px-8" asChild>
                <Link to="/signup">{t('nav.signup')}</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t bg-card">
        <div className="container py-20">
          <h2 className="font-heading text-3xl font-bold text-center mb-12 md:text-4xl">{t('landing.features.title')}</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f, i) => (
              <Card key={i} className="border-0 shadow-none bg-background hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                    <f.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-heading text-lg font-semibold mb-2">{f.title}</h3>
                  <p className="text-sm text-muted-foreground">{f.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-t">
        <div className="container py-20">
          <h2 className="font-heading text-3xl font-bold text-center mb-12 md:text-4xl">{t('landing.how.title')}</h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <div key={i} className="relative text-center group">
                <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                  <step.icon className="h-7 w-7 text-primary" />
                </div>
                <span className="absolute -top-2 -right-2 font-heading text-5xl font-bold text-muted/50 select-none">{step.num}</span>
                <h3 className="font-heading text-lg font-semibold mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t bg-primary">
        <div className="container py-16 text-center">
          <h2 className="font-heading text-3xl font-bold text-primary-foreground md:text-4xl mb-4">{t('landing.hero.title')}</h2>
          <p className="text-primary-foreground/80 mb-8 max-w-xl mx-auto">{t('landing.hero.description')}</p>
          <Button size="lg" variant="secondary" className="text-base px-8" asChild>
            <Link to="/signup">{t('nav.signup')}</Link>
          </Button>
        </div>
      </section>
    </Layout>
  );
};

export default Index;
