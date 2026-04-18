import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/shared/i18n/LanguageContext';
import { Button } from '@/shared/components/ui/button';
import { motion } from 'framer-motion';
import { Zap, Shield, Headphones, DollarSign, ArrowRight, CheckCircle, Smartphone, Users, Globe2, Star, Clock } from 'lucide-react';
import { AnimatedSignalBars } from '@/features/admin/components/animated/AnimatedIcons';

const BenefitsSection = React.forwardRef<HTMLDivElement>((_, ref) => {
  const { t } = useLanguage();

  const features = [
    { icon: Zap, title: t('landing.features.fast.title'), desc: t('landing.features.fast.desc'), hsl: '38 92% 50%' },
    { icon: Shield, title: t('landing.features.safe.title'), desc: t('landing.features.safe.desc'), hsl: '142 76% 36%' },
    { icon: Headphones, title: t('landing.features.support.title'), desc: t('landing.features.support.desc'), hsl: '0 85% 55%' },
    { icon: DollarSign, title: t('landing.features.price.title'), desc: t('landing.features.price.desc'), hsl: '200 80% 50%' },
  ];

  const statsLabels = [t('benefits.services'), t('benefits.online'), t('benefits.clients')];

  return (
    <>
      <section className="relative overflow-hidden py-16 md:py-24">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/[0.03] to-transparent" />

        <div className="container relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative flex items-center justify-center"
            >
              <div className="relative">
                <div className="absolute -inset-8 bg-primary/5 rounded-3xl blur-2xl" />
                <div className="relative bg-card/40 border border-border/15 rounded-3xl p-8 md:p-12">
                  <div className="flex flex-col items-center gap-5">
                    <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}>
                      <Smartphone className="h-24 w-24 text-primary/30" />
                    </motion.div>
                    <AnimatedSignalBars size={56} />
                    <div className="grid grid-cols-3 gap-3 mt-4 w-full">
                      {['500+', '24/7', '10k+'].map((val, i) => (
                        <div key={i} className="text-center p-3 bg-white/[0.03] rounded-xl border border-white/[0.05]">
                          <p className="font-heading text-lg font-bold text-primary">{val}</p>
                          <p className="text-[9px] text-muted-foreground mt-0.5">{statsLabels[i]}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <h2 className="font-heading text-2xl md:text-3xl font-bold tracking-tight">
                {t('benefits.welcome')}
              </h2>
              <p className="text-sm text-muted-foreground mt-4 leading-relaxed max-w-md">
                {t('benefits.welcomeDesc')}
              </p>

              <div className="mt-8 space-y-4">
                {features.map((f, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.08 }}
                    className="flex items-start gap-4 group"
                  >
                    <div
                      className="h-10 w-10 shrink-0 rounded-lg flex items-center justify-center transition-transform group-hover:scale-110"
                      style={{ background: `hsl(${f.hsl} / 0.1)` }}
                    >
                      <f.icon className="h-5 w-5" style={{ color: `hsl(${f.hsl})` }} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold">{f.title}</h4>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{f.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/90 to-primary/80" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.1),transparent_50%)]" />
        <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent shadow-[0_0_8px_hsl(var(--primary))] z-20" />

        <div className="container relative z-10 py-16 md:py-24">
          <div className="max-w-5xl mx-auto">
            {/* Heading */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center max-w-xl mx-auto"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 mb-5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
                </span>
                <span className="text-[11px] font-bold text-white uppercase tracking-wider">Online agora</span>
              </div>
              <h2 className="font-heading text-3xl md:text-4xl font-extrabold text-white tracking-tight">
                {t('benefits.readyToUnlock')}
              </h2>
              <p className="text-white/80 mt-4 mb-10 text-sm md:text-base leading-relaxed max-w-md mx-auto">
                {t('benefits.readyDesc')}
              </p>
            </motion.div>

            {/* Stats grid */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-10"
            >
              {[
                { icon: Users, value: '12K+', label: 'Clientes ativos' },
                { icon: Smartphone, value: '850K+', label: 'Desbloqueios' },
                { icon: Globe2, value: '60+', label: 'Países atendidos' },
                { icon: Star, value: '4.9/5', label: 'Avaliação média' },
              ].map((s, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.15 + i * 0.06 }}
                  className="rounded-xl bg-white/[0.08] border border-white/15 backdrop-blur-sm p-4 text-center hover:bg-white/[0.12] transition-colors"
                >
                  <s.icon className="h-5 w-5 text-white/80 mx-auto mb-2" />
                  <div className="text-xl md:text-2xl font-extrabold text-white tabular-nums">{s.value}</div>
                  <div className="text-[10px] md:text-[11px] text-white/70 font-semibold uppercase tracking-wide mt-0.5">{s.label}</div>
                </motion.div>
              ))}
            </motion.div>

            {/* Feature pills */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="flex flex-wrap items-center justify-center gap-2 mb-8"
            >
              {[
                { icon: Zap, text: 'Entrega em minutos' },
                { icon: Shield, text: '100% seguro' },
                { icon: Clock, text: 'Suporte 24/7' },
                { icon: DollarSign, text: 'Melhor preço' },
              ].map((p, i) => (
                <div
                  key={i}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/15 text-white/90 text-xs font-semibold"
                >
                  <p.icon className="h-3.5 w-3.5" />
                  {p.text}
                </div>
              ))}
            </motion.div>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.25 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto"
            >
              <Button
                size="lg"
                className="bg-white text-primary hover:bg-white/90 font-bold px-10 h-12 shadow-2xl gap-2 rounded-xl text-sm w-full sm:w-auto"
                asChild
              >
                <Link to="/signup">
                  {t('benefits.createFreeAccount')} <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/30 bg-white/5 text-white hover:bg-white/15 hover:text-white px-10 h-12 rounded-xl text-sm w-full sm:w-auto"
                asChild
              >
                <Link to="/login">{t('benefits.doLogin')}</Link>
              </Button>
            </motion.div>

            {/* Trust line */}
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.35 }}
              className="mt-8 flex items-center justify-center gap-6 flex-wrap"
            >
              {[t('benefits.freeSignup'), t('benefits.noMonthlyFee'), t('landing.features.support.title')].map((text, i) => (
                <div key={i} className="flex items-center gap-1.5 text-white/70">
                  <CheckCircle className="h-4 w-4" />
                  <span className="text-xs font-semibold">{text}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
});

BenefitsSection.displayName = 'BenefitsSection';

export default BenefitsSection;
