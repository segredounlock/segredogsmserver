import { Link } from 'react-router-dom';
import { useLanguage } from '@/i18n/LanguageContext';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { Zap, Shield, Headphones, DollarSign, Smartphone, Hash, Send, Unlock, ArrowRight } from 'lucide-react';

const BenefitsSection = () => {
  const { t } = useLanguage();

  const features = [
    { icon: Zap, title: t('landing.features.fast.title'), desc: t('landing.features.fast.desc'), accentHsl: '38 92% 50%' },
    { icon: Shield, title: t('landing.features.safe.title'), desc: t('landing.features.safe.desc'), accentHsl: '142 76% 36%' },
    { icon: Headphones, title: t('landing.features.support.title'), desc: t('landing.features.support.desc'), accentHsl: '0 85% 55%' },
    { icon: DollarSign, title: t('landing.features.price.title'), desc: t('landing.features.price.desc'), accentHsl: '200 80% 50%' },
  ];

  const steps = [
    { icon: Smartphone, title: t('landing.how.step1'), desc: t('landing.how.step1.desc') },
    { icon: Hash, title: t('landing.how.step2'), desc: t('landing.how.step2.desc') },
    { icon: Send, title: t('landing.how.step3'), desc: t('landing.how.step3.desc') },
    { icon: Unlock, title: t('landing.how.step4'), desc: t('landing.how.step4.desc') },
  ];

  return (
    <>
      {/* Divider */}
      <div className="container"><div className="h-px bg-gradient-to-r from-transparent via-border/50 to-transparent" /></div>

      {/* Features */}
      <section className="py-16 md:py-20">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="font-heading text-2xl md:text-3xl font-bold tracking-tight">{t('landing.features.title')}</h2>
            <p className="text-sm text-muted-foreground mt-3 max-w-md mx-auto">Conheça os diferenciais que nos tornam a escolha certa</p>
          </motion.div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="text-center group"
              >
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                  className="mb-5 mx-auto flex h-14 w-14 items-center justify-center rounded-2xl transition-shadow"
                  style={{
                    background: `hsl(${f.accentHsl} / 0.1)`,
                    boxShadow: `0 0 0 0 hsl(${f.accentHsl} / 0)`,
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.boxShadow = `0 4px 20px -4px hsl(${f.accentHsl} / 0.3)`;
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.boxShadow = `0 0 0 0 hsl(${f.accentHsl} / 0)`;
                  }}
                >
                  <f.icon className="h-6 w-6" style={{ color: `hsl(${f.accentHsl})` }} />
                </motion.div>
                <h3 className="font-heading text-sm font-bold mb-2 tracking-tight">{f.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed max-w-[200px] mx-auto">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Divider */}
      <div className="container"><div className="h-px bg-gradient-to-r from-transparent via-border/50 to-transparent" /></div>

      {/* How it works */}
      <section className="py-16 md:py-20">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="font-heading text-2xl md:text-3xl font-bold tracking-tight">{t('landing.how.title')}</h2>
            <p className="text-sm text-muted-foreground mt-3 max-w-md mx-auto">Processo simples e rápido em poucos passos</p>
          </motion.div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className="relative text-center group"
              >
                {/* Connector line (desktop) */}
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-7 left-[calc(50%+28px)] w-[calc(100%-56px)] h-px bg-border/30" />
                )}
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-card border border-border/40 group-hover:border-success/30 group-hover:shadow-lg group-hover:shadow-success/10 transition-all relative z-10"
                >
                  <span className="font-heading text-xl font-bold text-success">{i + 1}</span>
                </motion.div>
                <h3 className="font-heading text-sm font-bold mb-2 tracking-tight">{step.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed max-w-[200px] mx-auto">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-success via-success/90 to-success/80" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.1),transparent_50%)]" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

        <div className="container relative z-10 py-14 md:py-16">
          <div className="max-w-xl mx-auto text-center">
            <motion.h2
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="font-heading text-2xl md:text-3xl font-bold text-white tracking-tight"
            >
              Comece agora mesmo
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-white/70 mt-3 mb-8 text-sm leading-relaxed"
            >
              {t('landing.hero.description')}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="flex items-center justify-center gap-4"
            >
              <Button size="lg" className="bg-white text-success hover:bg-white/90 font-bold px-8 h-12 shadow-xl gap-2" asChild>
                <Link to="/signup">
                  {t('nav.signup')} <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="border-white/25 text-white hover:bg-white/10 px-8 h-12" asChild>
                <Link to="/login">{t('nav.login')}</Link>
              </Button>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
};

export default BenefitsSection;
