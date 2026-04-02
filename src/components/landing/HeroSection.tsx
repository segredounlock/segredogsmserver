import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/i18n/LanguageContext';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { Smartphone, Shield, Zap, ArrowRight, Lock } from 'lucide-react';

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
    const timer = setInterval(() => setSlide(p => (p + 1) % slides.length), 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const current = slides[slide];
  const Icon = current.icon;

  return (
    <section className="relative overflow-hidden min-h-[480px] md:min-h-[540px] flex items-center">
      {/* Multi-layer background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#080404] via-[#120808] to-[#080404]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_20%_40%,hsl(0_85%_55%/0.08),transparent)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_80%_60%,hsl(142_76%_36%/0.05),transparent)]" />
      
      {/* Subtle grid pattern */}
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: 'linear-gradient(hsl(0 0% 100% / 0.1) 1px, transparent 1px), linear-gradient(90deg, hsl(0 0% 100% / 0.1) 1px, transparent 1px)',
        backgroundSize: '60px 60px',
      }} />

      {/* Top border accent */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

      <div className="container relative z-10 py-16 md:py-24">
        <div className="grid md:grid-cols-[1.1fr_0.9fr] gap-12 md:gap-16 items-center">
          {/* Left: Text */}
          <AnimatePresence mode="wait">
            <motion.div
              key={slide}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.5 }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.15 }}
                className="inline-flex items-center gap-2.5 bg-success/8 border border-success/15 rounded-full px-4 py-2 mb-8"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
                </span>
                <span className="text-[11px] font-semibold text-success tracking-wide uppercase">Plataforma Online 24/7</span>
              </motion.div>

              <h1 className="font-heading text-[2rem] md:text-[3rem] lg:text-[3.5rem] font-bold text-white leading-[1.1] tracking-tight">
                {current.title}
              </h1>
              <p className="mt-5 text-base md:text-lg text-white/60 font-medium max-w-lg leading-relaxed">
                {current.subtitle}
              </p>
              <p className="mt-3 text-sm text-white/35 max-w-md leading-relaxed">
                {current.desc}
              </p>

              <div className="mt-10 flex flex-wrap gap-4">
                <Button size="lg" className="bg-success hover:bg-success/90 text-white font-bold px-8 h-12 gap-2.5 shadow-xl shadow-success/20 text-sm" asChild>
                  <Link to="/services">
                    {t('landing.hero.cta')} <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="border-white/15 text-white/80 hover:text-white hover:bg-white/5 hover:border-white/25 px-8 h-12 text-sm" asChild>
                  <Link to="/signup">{t('nav.signup')}</Link>
                </Button>
              </div>

              {/* Trust indicators */}
              <div className="mt-10 flex items-center gap-6">
                <div className="flex items-center gap-2 text-white/30">
                  <Shield className="h-3.5 w-3.5" />
                  <span className="text-[11px] font-medium">SSL Seguro</span>
                </div>
                <div className="flex items-center gap-2 text-white/30">
                  <Lock className="h-3.5 w-3.5" />
                  <span className="text-[11px] font-medium">Dados Protegidos</span>
                </div>
                <div className="flex items-center gap-2 text-white/30">
                  <Zap className="h-3.5 w-3.5" />
                  <span className="text-[11px] font-medium">Entrega Rápida</span>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Right: Phone mockup */}
          <div className="hidden md:flex justify-center items-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 80, damping: 18, delay: 0.4 }}
              className="relative"
            >
              {/* Ambient glow behind phone */}
              <div className="absolute inset-0 -m-8 bg-[radial-gradient(ellipse_at_center,hsl(0_85%_55%/0.12),transparent_70%)]" />

              {/* Phone frame */}
              <div className="relative w-[240px] h-[480px] rounded-[2.5rem] border-2 border-white/8 bg-gradient-to-b from-[#111] to-[#080808] shadow-2xl overflow-hidden">
                {/* Dynamic Island */}
                <div className="absolute top-3 left-1/2 -translate-x-1/2 w-24 h-7 bg-black rounded-full z-10 border border-white/5" />
                
                {/* Screen content */}
                <div className="p-5 pt-14 space-y-3">
                  <div className="h-2.5 w-16 bg-white/8 rounded-full" />
                  <div className="h-2 w-28 bg-white/4 rounded-full" />
                  
                  <div className="mt-5 space-y-2.5">
                    {[
                      { color: 'from-primary/25 to-primary/8', delay: 0.6 },
                      { color: 'from-success/25 to-success/8', delay: 0.75 },
                      { color: 'from-warning/25 to-warning/8', delay: 0.9 },
                    ].map((item, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: 15 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: item.delay }}
                        className="flex items-center gap-3 p-3 bg-white/3 rounded-xl border border-white/5"
                      >
                        <div className={`h-9 w-9 rounded-lg bg-gradient-to-br ${item.color} flex items-center justify-center`}>
                          <Icon className="h-4 w-4 text-white/70" />
                        </div>
                        <div className="flex-1 space-y-1.5">
                          <div className="h-2 w-full bg-white/8 rounded-full" />
                          <div className="h-1.5 w-3/5 bg-white/4 rounded-full" />
                        </div>
                        <div className="h-5 w-12 bg-success/15 rounded-md flex items-center justify-center">
                          <span className="text-[8px] text-success font-bold">R$</span>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 1.1 }}
                    className="mt-4 p-3 bg-success/8 rounded-xl border border-success/15 text-center"
                  >
                    <span className="text-[10px] text-success font-bold tracking-wide">✓ DESBLOQUEADO COM SUCESSO</span>
                  </motion.div>

                  {/* Bottom bar */}
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-28 h-1 bg-white/15 rounded-full" />
                </div>
              </div>

              {/* Floating elements */}
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -top-3 -right-6 bg-gradient-to-r from-success to-success/80 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg shadow-xl shadow-success/25"
              >
                24/7
              </motion.div>
              <motion.div
                animate={{ y: [0, 5, 0] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                className="absolute -bottom-1 -left-6 bg-gradient-to-r from-primary to-primary/80 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg shadow-xl shadow-primary/25 flex items-center gap-1.5"
              >
                <Shield className="h-3 w-3" /> Seguro
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Carousel dots */}
        <div className="flex justify-center md:justify-start gap-2 mt-12">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setSlide(i)}
              className={`h-1.5 rounded-full transition-all duration-300 ${i === slide ? 'w-8 bg-success' : 'w-3 bg-white/15 hover:bg-white/25'}`}
            />
          ))}
        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
};

export default HeroSection;
