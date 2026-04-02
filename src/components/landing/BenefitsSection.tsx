import { Link } from 'react-router-dom';
import { useLanguage } from '@/i18n/LanguageContext';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { Zap, Shield, Headphones, DollarSign, Smartphone, Hash, Send, Unlock } from 'lucide-react';

const BenefitsSection = () => {
  const { t } = useLanguage();

  const features = [
    { icon: Zap, title: t('landing.features.fast.title'), desc: t('landing.features.fast.desc'), color: 'text-warning', bg: 'bg-warning/10' },
    { icon: Shield, title: t('landing.features.safe.title'), desc: t('landing.features.safe.desc'), color: 'text-success', bg: 'bg-success/10' },
    { icon: Headphones, title: t('landing.features.support.title'), desc: t('landing.features.support.desc'), color: 'text-primary', bg: 'bg-primary/10' },
    { icon: DollarSign, title: t('landing.features.price.title'), desc: t('landing.features.price.desc'), color: 'text-cyan-400', bg: 'bg-cyan-400/10' },
  ];

  const steps = [
    { icon: Smartphone, title: t('landing.how.step1'), desc: t('landing.how.step1.desc'), num: '1' },
    { icon: Hash, title: t('landing.how.step2'), desc: t('landing.how.step2.desc'), num: '2' },
    { icon: Send, title: t('landing.how.step3'), desc: t('landing.how.step3.desc'), num: '3' },
    { icon: Unlock, title: t('landing.how.step4'), desc: t('landing.how.step4.desc'), num: '4' },
  ];

  return (
    <>
      {/* Features */}
      <section className="py-14 border-b border-border/30">
        <div className="container">
          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-heading text-2xl font-bold text-center mb-10"
          >
            {t('landing.features.title')}
          </motion.h2>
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
                  whileHover={{ scale: 1.15, rotate: 5 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                  className={`mb-4 mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${f.bg} group-hover:shadow-lg transition-shadow`}
                >
                  <f.icon className={`h-8 w-8 ${f.color}`} />
                </motion.div>
                <h3 className="font-heading text-sm font-bold mb-1.5">{f.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-14 border-b border-border/30">
        <div className="container">
          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-heading text-2xl font-bold text-center mb-10"
          >
            {t('landing.how.title')}
          </motion.h2>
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
                  className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-success/10 group-hover:bg-success/20 transition-colors"
                >
                  <span className="font-heading text-2xl font-bold text-success">{step.num}</span>
                </motion.div>
                <h3 className="font-heading text-sm font-bold mb-1.5">{step.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{step.desc}</p>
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
        className="relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-success to-success/80" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMCAyMGgyME0yMCAwdjIwIiBzdHJva2U9InJnYmEoMjU1LDI1NSwyNTUsMC4wNSkiIHN0cm9rZS13aWR0aD0iMSIvPjwvc3ZnPg==')] opacity-50" />
        <div className="container relative z-10 py-12 text-center">
          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="font-heading text-2xl font-bold text-white md:text-3xl mb-3"
          >
            {t('landing.hero.title')}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-white/80 mb-8 max-w-lg mx-auto text-sm"
          >
            {t('landing.hero.description')}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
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
    </>
  );
};

export default BenefitsSection;
