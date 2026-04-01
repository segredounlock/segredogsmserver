import { Link } from 'react-router-dom';
import { useLanguage } from '@/i18n/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, DollarSign, Eye, ShoppingCart, TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';

const earningsData = [
  { name: 'Mon', earnings: 4000, orders: 400 },
  { name: 'Tue', earnings: 3000, orders: 600 },
  { name: 'Wed', earnings: 5000, orders: 800 },
  { name: 'Thu', earnings: 4500, orders: 500 },
  { name: 'Fri', earnings: 6000, orders: 900 },
  { name: 'Sat', earnings: 3500, orders: 300 },
  { name: 'Sun', earnings: 5500, orders: 700 },
];

const trafficData = [
  { name: 'Mon', direct: 24000, referral: 18000, organic: 12000 },
  { name: 'Tue', direct: 22000, referral: 19000, organic: 10000 },
  { name: 'Wed', direct: 25000, referral: 17000, organic: 11000 },
  { name: 'Thu', direct: 23000, referral: 20000, organic: 13000 },
  { name: 'Fri', direct: 21000, referral: 18000, organic: 15000 },
  { name: 'Sat', direct: 26000, referral: 16000, organic: 14000 },
  { name: 'Sun', direct: 24000, referral: 19000, organic: 16000 },
];

const Index = () => {
  const { t } = useLanguage();
  const { user, loading } = useAuth();

  // If not logged in, show landing page
  if (!loading && !user) {
    return <LandingPage />;
  }

  const stats = [
    {
      icon: Users,
      value: '475',
      label: t('admin.customers'),
      color: 'hsl(var(--stat-orange))',
      bgColor: 'hsl(var(--stat-orange) / 0.12)',
    },
    {
      icon: DollarSign,
      value: '$37,564',
      label: t('admin.revenue'),
      color: 'hsl(var(--stat-green))',
      bgColor: 'hsl(var(--stat-green) / 0.12)',
    },
    {
      icon: Eye,
      value: '548,372',
      label: 'Total Visitors',
      color: 'hsl(var(--stat-teal))',
      bgColor: 'hsl(var(--stat-teal) / 0.12)',
    },
    {
      icon: ShoppingCart,
      value: '3,819',
      label: 'Total Sales',
      color: 'hsl(var(--stat-pink))',
      bgColor: 'hsl(var(--stat-pink) / 0.12)',
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome */}
        <div>
          <h1 className="font-heading text-2xl font-bold md:text-3xl">
            {t('landing.hero.subtitle')} 👋
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Home / Dashboard</p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <Card key={i} className="border-0 shadow-sm">
              <CardContent className="flex items-center gap-4 p-5">
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundColor: stat.bgColor }}
                >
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

        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Earnings Chart */}
          <Card className="border-0 shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-heading text-lg font-semibold">Earnings</h3>
              </div>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={earningsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend />
                  <Bar dataKey="earnings" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="orders" fill="hsl(var(--stat-orange))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Traffic Chart */}
          <Card className="border-0 shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-heading text-lg font-semibold">Traffic</h3>
              </div>
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="text-center">
                  <p className="text-xs text-primary font-medium">Direct</p>
                  <p className="font-heading text-xl font-bold">524K</p>
                </div>
                <div className="text-center">
                  <p className="text-xs font-medium" style={{ color: 'hsl(var(--stat-green))' }}>Referral</p>
                  <p className="font-heading text-xl font-bold">86K</p>
                </div>
                <div className="text-center">
                  <p className="text-xs font-medium" style={{ color: 'hsl(var(--stat-orange))' }}>Organic</p>
                  <p className="font-heading text-xl font-bold">241K</p>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={trafficData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Line type="monotone" dataKey="direct" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="referral" stroke="hsl(var(--stat-green))" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="organic" stroke="hsl(var(--stat-orange))" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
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
                <Link to="/services" className="gap-2">
                  {t('landing.hero.cta')} <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-5">
              <h3 className="font-heading text-lg font-semibold mb-4">{t('orders.title')}</h3>
              <p className="text-sm text-muted-foreground mb-4">{t('orders.subtitle')}</p>
              <Button asChild variant="outline" size="sm">
                <Link to="/orders" className="gap-2">
                  {t('landing.hero.cta2')} <ArrowRight className="h-4 w-4" />
                </Link>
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
          <h2 className="font-heading text-3xl font-bold text-center mb-12 md:text-4xl">
            {t('landing.features.title')}
          </h2>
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
          <h2 className="font-heading text-3xl font-bold text-center mb-12 md:text-4xl">
            {t('landing.how.title')}
          </h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <div key={i} className="relative text-center group">
                <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                  <step.icon className="h-7 w-7 text-primary" />
                </div>
                <span className="absolute -top-2 -right-2 font-heading text-5xl font-bold text-muted/50 select-none">
                  {step.num}
                </span>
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
          <h2 className="font-heading text-3xl font-bold text-primary-foreground md:text-4xl mb-4">
            {t('landing.hero.title')}
          </h2>
          <p className="text-primary-foreground/80 mb-8 max-w-xl mx-auto">
            {t('landing.hero.description')}
          </p>
          <Button size="lg" variant="secondary" className="text-base px-8" asChild>
            <Link to="/signup">{t('nav.signup')}</Link>
          </Button>
        </div>
      </section>
    </Layout>
  );
};

export default Index;
