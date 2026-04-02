import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/i18n/LanguageContext';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Zap, ArrowRight, Lock, Clock, Users, CheckCircle, Smartphone, Signal } from 'lucide-react';

const stats = [
  { value: '500+', label: 'Serviços Ativos', icon: CheckCircle, color: 'text-success', bg: 'bg-success/10' },
  { value: '24/7', label: 'Sempre Online', icon: Clock, color: 'text-primary', bg: 'bg-primary/10' },
  { value: '10k+', label: 'Clientes Atendidos', icon: Users, color: 'text-warning', bg: 'bg-warning/10' },
];

const HeroSection = () => {
  const { t } = useLanguage();
  const [slide, setSlide] = useState(0);

  const slides = [
    {
      badge: 'Plataforma GSM #1 do Brasil',
      title: 'Desbloqueio de',
      highlight: 'Celulares',
      subtitle: 'Serviços IMEI, FRP, iCloud e ferramentas profissionais com entrega rápida e segura para todo o Brasil.',
    },
    {
      badge: 'Entrega Instantânea',
      title: 'Servidor GSM',
      highlight: 'Profissional',
      subtitle: 'Acesse centenas de serviços de desbloqueio, ativação e ferramentas digitais com preços competitivos.',
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => setSlide(p => (p + 1) % slides.length), 7000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const current = slides[slide];

  return (
    <section className="relative overflow-hidden min-h-[600px] md:min-h-[680px] flex items-center">
      {/* Background layers */}
      <div className="absolute inset-0 bg-[#050208]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_120%_80%_at_10%_20%,hsl(0_85%_55%/0.15),transparent_55%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_95%_80%,hsl(250_76%_50%/0.08),transparent_55%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_50%,hsl(0_0%_100%/0.02),transparent_60%)]" />

      {/* Grid pattern */}
      <div className="absolute inset-0 opacity-[0.02]" style={{
        backgroundImage: `linear-gradient(rgba(255,255,255,0.12) 1px, transparent 1px),
                          linear-gradient(90deg, rgba(255,255,255,0.12) 1px, transparent 1px)`,
        backgroundSize: '60px 60px',
      }} />

      {/* Top accent line */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />

      {/* Floating decorative elements */}
      <motion.div
        className="absolute top-[15%] right-[8%] opacity-[0.06] hidden lg:block"
        animate={{ y: [0, -15, 0], rotate: [0, 5, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Smartphone className="h-32 w-32 text-primary" />
      </motion.div>
      <motion.div
        className="absolute bottom-[20%] right-[15%] opacity-[0.04] hidden lg:block"
        animate={{ y: [0, 10, 0], rotate: [0, -3, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
      >
        <Signal className="h-20 w-20 text-success" />
      </motion.div>

      <div className="container relative z-10 py-16 md:py-20 lg:py-24">
        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-14 lg:gap-20 items-center">
          {/* Left — Text */}
          <AnimatePresence mode="wait">
            <motion.div
              key={slide}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -25 }}
              transition={{ duration: 0.55 }}
            >
              {/* Badge */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 }}
                className="inline-flex items-center gap-2.5 bg-white/[0.05] border border-white/[0.08] backdrop-blur-sm rounded-full px-5 py-2.5 mb-8"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute h-full w-full rounded-full bg-success opacity-60" />
                  <span className="relative rounded-full h-2 w-2 bg-success" />
                </span>
                <span className="text-[11px] font-semibold text-white/60 tracking-widest uppercase">{current.badge}</span>
              </motion.div>

              {/* Headline */}
              <h1 className="font-heading text-[2.5rem] md:text-[3.5rem] lg:text-[4rem] font-extrabold text-white leading-[1.05] tracking-tight">
                {current.title}
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-primary/80 to-primary/60">
                  {current.highlight}
                </span>
              </h1>

              <p className="mt-6 text-[15px] md:text-base text-white/40 max-w-lg leading-relaxed">
                {current.subtitle}
              </p>

              {/* CTAs */}
              <div className="mt-10 flex flex-wrap gap-3">
                <Button
                  size="lg"
                  className="bg-primary hover:bg-primary/90 text-white font-bold px-8 h-13 gap-2.5 shadow-2xl shadow-primary/25 text-sm rounded-xl"
                  asChild
                >
                  <Link to="/services">
                    Ver Serviços <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  size="lg"
                  className="bg-success hover:bg-success/90 text-white font-bold px-8 h-13 gap-2.5 shadow-2xl shadow-success/25 text-sm rounded-xl"
                  asChild
                >
                  <Link to="/signup">
                    Começar Agora
                  </Link>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/10 text-white/50 hover:text-white hover:bg-white/5 px-8 h-13 text-sm rounded-xl"
                  asChild
                >
                  <Link to="/login">{t('nav.login')}</Link>
                </Button>
              </div>

              {/* Trust indicators */}
              <div className="mt-10 flex items-center gap-6 md:gap-8 flex-wrap">
                {[
                  { icon: Shield, text: 'SSL Seguro' },
                  { icon: Lock, text: 'Dados Protegidos' },
                  { icon: Zap, text: 'Entrega Rápida' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-white/20">
                    <item.icon className="h-3.5 w-3.5" />
                    <span className="text-[10px] font-medium tracking-wider uppercase">{item.text}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Right — Stats */}
          <div className="hidden lg:flex flex-col gap-4">
            {stats.map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.15, type: 'spring', stiffness: 100 }}
                whileHover={{ x: -5, transition: { duration: 0.2 } }}
                className="flex items-center gap-5 p-6 bg-white/[0.03] border border-white/[0.06] rounded-2xl backdrop-blur-sm hover:bg-white/[0.05] hover:border-white/[0.1] transition-all group cursor-default"
              >
                <div className={`h-14 w-14 rounded-xl ${stat.bg} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <div>
                  <p className="font-heading text-3xl font-extrabold text-white tracking-tight">{stat.value}</p>
                  <p className="text-[11px] text-white/35 font-medium tracking-wide mt-0.5">{stat.label}</p>
                </div>
              </motion.div>
            ))}

            {/* Active users */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="flex items-center gap-3 px-6 py-3"
            >
              <div className="flex -space-x-2.5">
                {['from-primary/60 to-primary/30', 'from-success/60 to-success/30', 'from-warning/60 to-warning/30', 'from-cyan-400/60 to-cyan-400/30'].map((g, i) => (
                  <div key={i} className={`h-8 w-8 rounded-full border-2 border-[#050208] bg-gradient-to-br ${g}`} />
                ))}
              </div>
              <p className="text-[11px] text-white/25">
                <span className="text-success font-semibold">+47</span> usuários ativos agora
              </p>
            </motion.div>
          </div>
        </div>

        {/* Mobile stats */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="lg:hidden mt-10 grid grid-cols-3 gap-3"
        >
          {stats.map((stat, i) => (
            <div key={i} className="text-center p-4 bg-white/[0.03] border border-white/[0.06] rounded-xl">
              <stat.icon className={`h-5 w-5 ${stat.color} mx-auto mb-2`} />
              <p className="font-heading text-xl font-bold text-white">{stat.value}</p>
              <p className="text-[9px] text-white/35 font-medium mt-0.5 tracking-wide">{stat.label}</p>
            </div>
          ))}
        </motion.div>

        {/* Slide dots */}
        <div className="flex justify-center lg:justify-start gap-2 mt-14">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setSlide(i)}
              className={`h-1.5 rounded-full transition-all duration-500 ${i === slide ? 'w-12 bg-primary' : 'w-3 bg-white/8 hover:bg-white/15'}`}
            />
          ))}
        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
};

export default HeroSection;
