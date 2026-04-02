import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/i18n/LanguageContext';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { Smartphone, Shield, Zap, ArrowRight } from 'lucide-react';

const HeroSection = () => {
  const { t } = useLanguage();
  const [slide, setSlide] = useState(0);

  const slides = [
    {
      title: t('landing.hero.title'),
      subtitle: t('landing.hero.subtitle'),
      desc: t('landing.hero.description'),
      icon: Smartphone,
    },
    {
      title: t('landing.features.fast.title'),
      subtitle: t('landing.features.fast.desc'),
      desc: t('landing.features.support.desc'),
      icon: Zap,
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => setSlide(p => (p + 1) % slides.length), 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const current = slides[slide];
  const Icon = current.icon;

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#0a0a0a] via-[#1a0808] to-[#0a0a0a]">
      {/* Decorative glows */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/3" />
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-success/8 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/3" />

      <div className="container relative z-10 py-12 md:py-20">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          {/* Left: Text */}
          <AnimatePresence mode="wait">
            <motion.div
              key={slide}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 30 }}
              transition={{ duration: 0.5 }}
            >
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="inline-flex items-center gap-2 bg-success/10 border border-success/20 rounded-full px-4 py-1.5 mb-5"
              >
                <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
                <span className="text-xs font-medium text-success">Plataforma Online 24/7</span>
              </motion.div>

              <h1 className="font-heading text-3xl md:text-5xl lg:text-6xl font-bold text-white leading-tight">
                {current.title}
              </h1>
              <p className="mt-4 text-lg md:text-xl text-white/70 font-medium max-w-lg">
                {current.subtitle}
              </p>
              <p className="mt-3 text-sm text-white/50 max-w-md">
                {current.desc}
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Button size="lg" className="bg-success hover:bg-success/90 text-white font-semibold px-8 gap-2 shadow-lg shadow-success/25" asChild>
                  <Link to="/services">
                    {t('landing.hero.cta')} <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10 px-8" asChild>
                  <Link to="/signup">{t('nav.signup')}</Link>
                </Button>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Right: Illustration / Phone mockup */}
          <div className="hidden md:flex justify-center items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.8, rotateY: -15 }}
              animate={{ opacity: 1, scale: 1, rotateY: 0 }}
              transition={{ type: 'spring', stiffness: 100, damping: 15, delay: 0.3 }}
              className="relative"
              style={{ perspective: '800px' }}
            >
              {/* Phone frame */}
              <div className="relative w-64 h-[420px] rounded-[2.5rem] border-4 border-white/10 bg-gradient-to-b from-card to-background shadow-2xl shadow-primary/20 overflow-hidden">
                {/* Notch */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-6 bg-black rounded-b-2xl z-10" />
                {/* Screen content */}
                <div className="p-4 pt-10 space-y-3">
                  <div className="h-3 w-20 bg-white/10 rounded-full" />
                  <div className="h-2 w-32 bg-white/5 rounded-full" />
                  <div className="mt-4 space-y-2">
                    {[1, 2, 3].map(i => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 + i * 0.15 }}
                        className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/5"
                      >
                        <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center">
                          <Icon className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex-1 space-y-1.5">
                          <div className="h-2 w-full bg-white/10 rounded-full" />
                          <div className="h-2 w-2/3 bg-white/5 rounded-full" />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                    className="mt-3 h-10 w-full bg-success/20 rounded-xl flex items-center justify-center"
                  >
                    <span className="text-xs text-success font-medium">✓ Desbloqueado</span>
                  </motion.div>
                </div>
              </div>

              {/* Floating badges */}
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute -top-4 -right-4 bg-success text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg shadow-success/30"
              >
                24/7 Online
              </motion.div>
              <motion.div
                animate={{ y: [0, 6, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, delay: 0.5 }}
                className="absolute -bottom-2 -left-4 bg-primary text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg shadow-primary/30 flex items-center gap-1"
              >
                <Shield className="h-3 w-3" /> Seguro
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Carousel dots */}
        <div className="flex justify-center md:justify-start gap-2 mt-8">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setSlide(i)}
              className={`h-2 rounded-full transition-all ${i === slide ? 'w-8 bg-success' : 'w-2 bg-white/30'}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
