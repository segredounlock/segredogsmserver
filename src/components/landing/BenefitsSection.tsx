import { Link } from 'react-router-dom';
import { useLanguage } from '@/i18n/LanguageContext';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { Zap, Shield, Headphones, DollarSign, Smartphone, Hash, Send, Unlock, ArrowRight, CheckCircle } from 'lucide-react';

const BenefitsSection = () => {
  const { t } = useLanguage();

  const features = [
    { icon: Zap, title: t('landing.features.fast.title'), desc: t('landing.features.fast.desc'), hsl: '38 92% 50%' },
    { icon: Shield, title: t('landing.features.safe.title'), desc: t('landing.features.safe.desc'), hsl: '142 76% 36%' },
    { icon: Headphones, title: t('landing.features.support.title'), desc: t('landing.features.support.desc'), hsl: '0 85% 55%' },
    { icon: DollarSign, title: t('landing.features.price.title'), desc: t('landing.features.price.desc'), hsl: '200 80% 50%' },
  ];

  const steps = [
    { icon: Smartphone, title: t('landing.how.step1'), desc: t('landing.how.step1.desc') },
    { icon: Hash, title: t('landing.how.step2'), desc: t('landing.how.step2.desc') },
    { icon: Send, title: t('landing.how.step3'), desc: t('landing.how.step3.desc') },
    { icon: Unlock, title: t('landing.how.step4'), desc: t('landing.how.step4.desc') },
  ];

  return (
    <>
      {/* Separator */}
      <div className="container">
        <div className="h-px bg-gradient-to-r from-transparent via-border/30 to-transparent" />
      </div>

      {/* Features */}
      <section className="py-16 md:py-24">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-xl mx-auto mb-14"
          >
            <h2 className="font-heading text-2xl md:text-3xl font-bold tracking-tight">
              {t('landing.features.title')}
            </h2>
            <p className="text-sm text-muted-foreground mt-3 leading-relaxed max-w-md mx-auto">
              Conheça os diferenciais que nos tornam a escolha certa para profissionais
            </p>
          </motion.div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="relative p-7 bg-card/40 rounded-2xl border border-border/15 hover:border-white/8 hover:bg-card/70 transition-all group text-center"
              >
                <div
                  className="absolute top-0 left-1/4 right-1/4 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ background: `linear-gradient(90deg, transparent, hsl(${f.hsl} / 0.5), transparent)` }}
                />

                <motion.div
                  whileHover={{ scale: 1.08 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                  className="mb-6 mx-auto flex h-16 w-16 items-center justify-center rounded-2xl transition-shadow"
                  style={{ background: `hsl(${f.hsl} / 0.1)` }}
                >
                  <f.icon className="h-7 w-7" style={{ color: `hsl(${f.hsl})` }} />
                </motion.div>
                <h3 className="font-heading text-sm font-bold mb-2.5 tracking-tight">{f.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Separator */}
      <div className="container">
        <div className="h-px bg-gradient-to-r from-transparent via-border/30 to-transparent" />
      </div>

      {/* How it works */}
      <section className="py-16 md:py-24">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-xl mx-auto mb-14"
          >
            <h2 className="font-heading text-2xl md:text-3xl font-bold tracking-tight">
              {t('landing.how.title')}
            </h2>
            <p className="text-sm text-muted-foreground mt-3 leading-relaxed">
              Processo simples e rápido em poucos passos
            </p>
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
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-9 left-[calc(50%+36px)] w-[calc(100%-72px)] border-t border-dashed border-border/25" />
                )}

                <motion.div
                  whileHover={{ scale: 1.08 }}
                  className="mb-6 inline-flex h-[72px] w-[72px] items-center justify-center rounded-2xl bg-card/60 border border-border/20 group-hover:border-success/20 group-hover:bg-success/5 transition-all relative z-10 shadow-sm"
                >
                  <span className="font-heading text-2xl font-extrabold text-success">{i + 1}</span>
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
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/90 to-primary/80" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.12),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(0,0,0,0.25),transparent_50%)]" />
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

        <div className="container relative z-10 py-20 md:py-24">
          <div className="max-w-2xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="font-heading text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight">
                Pronto para desbloquear?
              </h2>
              <p className="text-white/50 mt-5 mb-10 text-sm md:text-base leading-relaxed max-w-md mx-auto">
                Cadastre-se gratuitamente e tenha acesso a centenas de serviços profissionais de desbloqueio.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.15 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Button
                size="lg"
                className="bg-white text-primary hover:bg-white/90 font-bold px-10 h-13 shadow-2xl gap-2.5 rounded-xl text-sm w-full sm:w-auto"
                asChild
              >
                <Link to="/signup">
                  Criar Conta Grátis <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/20 text-white hover:bg-white/10 px-10 h-13 rounded-xl text-sm w-full sm:w-auto"
                asChild
              >
                <Link to="/login">{t('nav.login')}</Link>
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="mt-10 flex items-center justify-center gap-6 flex-wrap"
            >
              {['Cadastro gratuito', 'Sem mensalidade', 'Suporte 24/7'].map((text, i) => (
                <div key={i} className="flex items-center gap-1.5 text-white/35">
                  <CheckCircle className="h-3.5 w-3.5" />
                  <span className="text-[11px] font-medium">{text}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
};

export default BenefitsSection;
