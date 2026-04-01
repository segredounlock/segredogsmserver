import { Link } from 'react-router-dom';
import { useLanguage } from '@/i18n/LanguageContext';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Zap, Shield, Headphones, DollarSign, Smartphone, Hash, Send, Unlock } from 'lucide-react';

const Index = () => {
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
                <Link to="/services">{t('landing.hero.cta')}</Link>
              </Button>
              <Button size="lg" variant="outline" className="text-base px-8" asChild>
                <Link to="/orders">{t('landing.hero.cta2')}</Link>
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
            <Link to="/services">{t('landing.hero.cta')}</Link>
          </Button>
        </div>
      </section>
    </Layout>
  );
};

export default Index;
