import { Link } from 'react-router-dom';
import { useLanguage } from '@/i18n/LanguageContext';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { ArrowRight, Shield, Zap, Lock } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

const HeroSection = () => {
  const { t } = useLanguage();

  const { data: heroBanner } = useQuery({
    queryKey: ['hero-banner'],
    queryFn: async () => {
      const { data } = await supabase
        .from('banners')
        .select('image_url')
        .eq('type', 'hero_carousel')
        .eq('enabled', true)
        .order('position')
        .limit(1)
        .maybeSingle();
      return data;
    },
    staleTime: 60_000,
  });

  return (
    <section className="relative overflow-hidden pt-16 md:pt-24 pb-6 md:pb-8">
      {/* Background image (admin-configurable) */}
      {heroBanner?.image_url && (
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroBanner.image_url})` }}
        />
      )}
      {/* Background overlays */}
      <div className={`absolute inset-0 ${heroBanner?.image_url ? 'bg-black/70' : 'bg-background dark:bg-[#050208]'}`} />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_95%_80%,hsl(250_76%_50%/0.06),transparent_55%)]" />
      {/* Side fade shadows so edges don't look glued (dark mode only) */}
      <div className="hidden dark:block absolute inset-y-0 left-0 w-16 md:w-32 bg-gradient-to-r from-black/80 via-black/30 to-transparent pointer-events-none z-[1]" />
      <div className="hidden dark:block absolute inset-y-0 right-0 w-16 md:w-32 bg-gradient-to-l from-black/80 via-black/30 to-transparent pointer-events-none z-[1]" />
      {/* Bottom fade to blend hero into page */}
      <div className="hidden dark:block absolute inset-x-0 bottom-0 h-24 md:h-32 bg-gradient-to-t from-background dark:from-[#050208] via-black/40 to-transparent pointer-events-none z-[1]" />
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent px-0 py-0 mx-0 my-0" />
      <div className="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent z-[2]" />

      <div className="container relative z-10">
        <div className="max-w-2xl mx-auto text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2.5 bg-foreground/[0.05] dark:bg-white/[0.05] border border-foreground/[0.1] dark:border-white/[0.08] rounded-full px-5 py-2 mb-7"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute h-full w-full rounded-full bg-success opacity-60" />
              <span className="relative rounded-full h-2 w-2 bg-success" />
            </span>
            <span className="text-[11px] font-semibold text-foreground/70 dark:text-white/60 tracking-widest uppercase">{t('hero.platformBadge')}</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-heading text-[2.2rem] md:text-[3.2rem] font-extrabold text-foreground dark:text-white leading-[1.08] tracking-tight"
          >
            {t('hero.unlock')}{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-primary/80 to-primary/60">
              {t('hero.unlockOf')}
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-5 text-sm md:text-[15px] text-muted-foreground dark:text-white/40 max-w-md mx-auto leading-relaxed"
          >
            {t('hero.subtitle')}
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-9 flex flex-wrap justify-center gap-3"
          >
            <Button
              size="lg"
              className="bg-primary hover:bg-primary/90 text-white font-bold px-8 h-12 gap-2 shadow-2xl shadow-primary/25 text-sm rounded-xl"
              asChild
            >
              <Link to="/services">
                {t('hero.viewServices')} <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              size="lg"
              className="bg-success hover:bg-success/90 text-white font-bold px-8 h-12 gap-2 shadow-2xl shadow-success/25 text-sm rounded-xl"
              asChild
            >
              <Link to="/signup">{t('hero.startNow')}</Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-white/10 text-white/50 hover:text-white hover:bg-white/5 px-8 h-12 text-sm rounded-xl"
              asChild
            >
              <Link to="/login">{t('nav.login')}</Link>
            </Button>
          </motion.div>

          {/* Trust */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-9 flex items-center justify-center gap-6 flex-wrap"
          >
            {[
              { icon: Shield, text: t('hero.sslSecure') },
              { icon: Lock, text: t('hero.dataProtected') },
              { icon: Zap, text: t('hero.fastDelivery') },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-foreground/50 dark:text-white/20">
                <item.icon className="h-3.5 w-3.5" />
                <span className="text-[10px] font-medium tracking-wider uppercase">{item.text}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

    </section>
  );
};

export default HeroSection;
