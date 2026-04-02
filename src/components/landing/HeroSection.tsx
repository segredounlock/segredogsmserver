import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/i18n/LanguageContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Zap, ArrowRight, Lock, Clock, Users, CheckCircle } from 'lucide-react';

const stats = [
  { value: '500+', label: 'Serviços', icon: CheckCircle },
  { value: '24/7', label: 'Online', icon: Clock },
  { value: '10k+', label: 'Clientes', icon: Users },
];

const HeroSection = () => {
  const { t } = useLanguage();
  const [slide, setSlide] = useState(0);

  const slides = [
    {
      badge: 'Plataforma GSM #1 do Brasil',
      title: 'Desbloqueio de',
      highlight: 'Celulares',
      subtitle: 'Serviços IMEI, FRP, iCloud e ferramentas profissionais com entrega rápida e segura.',
    },
    {
      badge: 'Entrega Instantânea',
      title: 'Servidor GSM',
      highlight: 'Profissional',
      subtitle: 'Acesse centenas de serviços de desbloqueio, ativação e ferramentas digitais.',
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => setSlide(p => (p + 1) % slides.length), 7000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const current = slides[slide];

  return (
    <section className="relative overflow-hidden">
      {/* Layered background */}
      <div className="absolute inset-0 bg-[#060404]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_120%_80%_at_10%_30%,hsl(0_85%_55%/0.12),transparent_60%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_90%_70%,hsl(142_76%_36%/0.06),transparent_60%)]" />

      {/* Subtle grid */}
      <div className="absolute inset-0 opacity-[0.025]" style={{
        backgroundImage: `linear-gradient(rgba(255,255,255,0.15) 1px, transparent 1px),
                          linear-gradient(90deg, rgba(255,255,255,0.15) 1px, transparent 1px)`,
        backgroundSize: '80px 80px',
      }} />

      {/* Top accent */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

      <div className="container relative z-10 py-16 md:py-24 lg:py-28">
        <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-12 lg:gap-20 items-center">
          {/* Text */}
          <AnimatePresence mode="wait">
            <motion.div
              key={slide}
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6 }}
            >
              {/* Status badge */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
                className="inline-flex items-center gap-2.5 bg-white/[0.04] border border-white/[0.08] backdrop-blur-sm rounded-full px-5 py-2 mb-8"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute h-full w-full rounded-full bg-success opacity-60" />
                  <span className="relative rounded-full h-2 w-2 bg-success" />
                </span>
                <span className="text-[11px] font-semibold text-white/70 tracking-wide uppercase">{current.badge}</span>
              </motion.div>

              {/* Headline */}
              <h1 className="font-heading text-[2.2rem] md:text-[3.2rem] lg:text-[3.8rem] font-bold text-white leading-[1.08] tracking-tight">
                {current.title}{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/70">
                  {current.highlight}
                </span>
              </h1>

              <p className="mt-6 text-base md:text-lg text-white/50 max-w-xl leading-relaxed">
                {current.subtitle}
              </p>

              {/* CTAs */}
              <div className="mt-10 flex flex-wrap gap-4">
                <Button
                  size="lg"
                  className="bg-primary hover:bg-primary/90 text-white font-bold px-8 h-12 gap-2.5 shadow-xl shadow-primary/20 text-sm rounded-xl"
                  asChild
                >
                  <Link to="/services">
                    Ver Serviços <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  size="lg"
                  className="bg-success hover:bg-success/90 text-white font-bold px-8 h-12 gap-2.5 shadow-xl shadow-success/20 text-sm rounded-xl"
                  asChild
                >
                  <Link to="/signup">
                    Começar Agora
                  </Link>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/10 text-white/60 hover:text-white hover:bg-white/5 px-8 h-12 text-sm rounded-xl"
                  asChild
                >
                  <Link to="/login">{t('nav.login')}</Link>
                </Button>
              </div>

              {/* Trust bar */}
              <div className="mt-12 flex items-center gap-8 flex-wrap">
                <div className="flex items-center gap-2 text-white/25">
                  <Shield className="h-4 w-4" />
                  <span className="text-[11px] font-medium tracking-wide">SSL Seguro</span>
                </div>
                <div className="flex items-center gap-2 text-white/25">
                  <Lock className="h-4 w-4" />
                  <span className="text-[11px] font-medium tracking-wide">Dados Protegidos</span>
                </div>
                <div className="flex items-center gap-2 text-white/25">
                  <Zap className="h-4 w-4" />
                  <span className="text-[11px] font-medium tracking-wide">Entrega Rápida</span>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Right side - Stats + Visual */}
          <div className="hidden lg:block">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="space-y-5"
            >
              {/* Stats cards */}
              {stats.map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.12 }}
                  className="flex items-center gap-5 p-5 bg-white/[0.03] border border-white/[0.06] rounded-2xl backdrop-blur-sm hover:bg-white/[0.05] transition-colors group"
                >
                  <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/15 transition-colors">
                    <stat.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-heading text-2xl font-bold text-white">{stat.value}</p>
                    <p className="text-xs text-white/40 font-medium">{stat.label}</p>
                  </div>
                </motion.div>
              ))}

              {/* Active users indicator */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.9 }}
                className="flex items-center gap-3 px-5 py-3"
              >
                <div className="flex -space-x-2">
                  {[0, 1, 2, 3].map(i => (
                    <div
                      key={i}
                      className="h-7 w-7 rounded-full border-2 border-[#060404] bg-gradient-to-br from-primary/60 to-primary/20"
                    />
                  ))}
                </div>
                <p className="text-xs text-white/30">
                  <span className="text-success font-medium">+47</span> usuários ativos agora
                </p>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Mobile stats row */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="lg:hidden mt-10 grid grid-cols-3 gap-3"
        >
          {stats.map((stat, i) => (
            <div key={i} className="text-center p-4 bg-white/[0.03] border border-white/[0.06] rounded-xl">
              <p className="font-heading text-xl font-bold text-white">{stat.value}</p>
              <p className="text-[10px] text-white/40 font-medium mt-0.5">{stat.label}</p>
            </div>
          ))}
        </motion.div>

        {/* Dots */}
        <div className="flex justify-center lg:justify-start gap-2 mt-12">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setSlide(i)}
              className={`h-1.5 rounded-full transition-all duration-500 ${i === slide ? 'w-10 bg-primary' : 'w-3 bg-white/10 hover:bg-white/20'}`}
            />
          ))}
        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 inset-x-0 h-20 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
};

export default HeroSection;
