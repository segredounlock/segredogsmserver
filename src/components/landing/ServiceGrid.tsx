import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { Clock, ArrowRight, Loader2, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ServiceCard {
  id: string;
  name: string;
  credit: number | null;
  sell_price: number | null;
  group_name: string | null;
  service_type: string;
  extra_data: any;
  image_url: string | null;
}

const cleanName = (name: string) =>
  name.replace(/[✅✔️⚠️‼️☁️🔥💎⭐️🚀💰🛡️]/g, '').replace(/\[SERVER \d+\]/gi, '').trim();

const getTime = (extra: any): string =>
  extra?.TIME || extra?.DELIVERYTIME || extra?.time || '';

const avatarGradients = [
  ['hsl(0 80% 50%)', 'hsl(350 70% 38%)'],
  ['hsl(142 70% 34%)', 'hsl(150 60% 24%)'],
  ['hsl(35 90% 48%)', 'hsl(25 80% 38%)'],
  ['hsl(270 65% 50%)', 'hsl(280 55% 38%)'],
  ['hsl(200 75% 48%)', 'hsl(210 65% 36%)'],
  ['hsl(330 75% 55%)', 'hsl(340 65% 42%)'],
  ['hsl(172 60% 45%)', 'hsl(180 50% 32%)'],
  ['hsl(15 85% 50%)', 'hsl(10 75% 38%)'],
];

const getGradient = (name: string) => {
  const hash = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  return avatarGradients[hash % avatarGradients.length];
};

const ServiceCardItem = ({ service, onClick }: { service: ServiceCard; onClick: () => void }) => {
  const name = cleanName(service.name);
  const time = getTime(service.extra_data);
  const price = service.sell_price ?? service.credit ?? 0;
  const groupName = cleanName(service.group_name || name);
  const initials = groupName.substring(0, 2).toUpperCase();
  const [bg1, bg2] = getGradient(service.group_name || service.name);
  const [imgError, setImgError] = useState(false);
  const hasImage = service.image_url && !imgError;

  return (
    <motion.button
      onClick={onClick}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.98 }}
      className="flex items-center gap-4 p-4 bg-card/80 rounded-xl border border-border/20 hover:border-primary/20 hover:bg-card transition-all duration-300 text-left w-full group hover:shadow-lg hover:shadow-black/15"
    >
      {/* Avatar */}
      {hasImage ? (
        <div className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-xl bg-muted/30 overflow-hidden border border-white/5">
          <img
            src={service.image_url!}
            alt={name}
            className="h-9 w-9 object-contain"
            loading="lazy"
            onError={() => setImgError(true)}
          />
        </div>
      ) : (
        <div
          className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-xl text-white font-bold text-[11px] tracking-wider shadow-sm"
          style={{ background: `linear-gradient(145deg, ${bg1}, ${bg2})` }}
        >
          {initials}
        </div>
      )}

      {/* Content */}
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-semibold leading-snug line-clamp-2 text-foreground/90 group-hover:text-primary transition-colors">
          {name}
        </p>
        <div className="flex items-center gap-3 mt-2">
          <span className="text-[13px] font-bold text-success tabular-nums">
            R$ {price.toFixed(2)}
          </span>
          {time && (
            <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-full">
              <Clock className="h-2.5 w-2.5" />
              {time}
            </span>
          )}
        </div>
      </div>

      {/* Arrow */}
      <div className="shrink-0 h-8 w-8 rounded-lg bg-white/[0.03] group-hover:bg-primary/10 flex items-center justify-center transition-all">
        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
      </div>
    </motion.button>
  );
};

const SectionHeader = ({ title, subtitle, accent = 'primary' }: { title: string; subtitle?: string; accent?: string }) => (
  <div className="mb-8 md:mb-10">
    <div className="flex items-center gap-3 mb-2">
      <div className={`w-1.5 h-7 rounded-full ${accent === 'success' ? 'bg-gradient-to-b from-success to-success/30' : 'bg-gradient-to-b from-primary to-primary/30'}`} />
      <h2 className="font-heading text-xl md:text-2xl font-bold tracking-tight">{title}</h2>
    </div>
    {subtitle && (
      <p className="text-sm text-muted-foreground ml-[22px]">{subtitle}</p>
    )}
  </div>
);

const ServiceGrid = () => {
  const navigate = useNavigate();

  const { data: services = [], isLoading } = useQuery({
    queryKey: ['public-services'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('services')
        .select('id, name, credit, sell_price, group_name, service_type, extra_data, image_url')
        .eq('is_active', true)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as ServiceCard[];
    },
  });

  const handleOrder = () => navigate('/login');

  const recentServices = services.slice(0, 9);
  const bestSelling = useMemo(() => {
    return [...services]
      .filter(s => (s.sell_price ?? s.credit ?? 0) > 0)
      .sort(() => 0.5 - Math.random())
      .slice(0, 9);
  }, [services]);

  const uniqueGroups = useMemo(() => {
    const groups = new Map<string, { name: string; count: number }>();
    services.forEach(s => {
      if (s.group_name) {
        const clean = cleanName(s.group_name);
        if (clean.length > 2) {
          const existing = groups.get(clean);
          groups.set(clean, {
            name: s.group_name,
            count: (existing?.count || 0) + 1,
          });
        }
      }
    });
    return Array.from(groups.entries())
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 10);
  }, [services]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <div className="relative">
          <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl" />
          <Loader2 className="h-8 w-8 animate-spin text-primary relative z-10" />
        </div>
        <p className="text-xs text-muted-foreground font-medium">Carregando catálogo...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Recent Services */}
      {recentServices.length > 0 && (
        <section className="py-12 md:py-16">
          <div className="container">
            <SectionHeader
              title="Adicionados Recentemente"
              subtitle={`${services.length} serviços disponíveis na plataforma`}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
              {recentServices.map((s, i) => (
                <motion.div
                  key={s.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-20px' }}
                  transition={{ duration: 0.35, delay: Math.min(i * 0.04, 0.3) }}
                >
                  <ServiceCardItem service={s} onClick={handleOrder} />
                </motion.div>
              ))}
            </div>
            {services.length > 9 && (
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                className="mt-10 text-center"
              >
                <Button
                  variant="outline"
                  size="lg"
                  asChild
                  className="gap-2.5 px-10 h-12 text-sm rounded-xl border-border/40 hover:border-primary/30 hover:bg-primary/5"
                >
                  <Link to="/services">
                    Ver Todos os Serviços <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </motion.div>
            )}
          </div>
        </section>
      )}

      {/* Separator */}
      <div className="container">
        <div className="h-px bg-gradient-to-r from-transparent via-border/40 to-transparent" />
      </div>

      {/* Best Selling */}
      {bestSelling.length > 0 && (
        <section className="py-12 md:py-16">
          <div className="container">
            <SectionHeader
              title="Mais Vendidos"
              subtitle="Serviços populares entre nossos clientes"
              accent="success"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
              {bestSelling.map((s, i) => (
                <motion.div
                  key={`best-${s.id}`}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-20px' }}
                  transition={{ duration: 0.35, delay: Math.min(i * 0.04, 0.3) }}
                >
                  <ServiceCardItem service={s} onClick={handleOrder} />
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Separator */}
      <div className="container">
        <div className="h-px bg-gradient-to-r from-transparent via-border/40 to-transparent" />
      </div>

      {/* Categories */}
      {uniqueGroups.length > 0 && (
        <section className="py-12 md:py-16">
          <div className="container">
            <SectionHeader title="Categorias" subtitle="Navegue por grupo de serviço" />
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
              {uniqueGroups.map(([clean, { name: original, count }], i) => {
                const [bg1, bg2] = getGradient(original);
                return (
                  <motion.button
                    key={i}
                    onClick={() => navigate('/login')}
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: Math.min(i * 0.04, 0.25) }}
                    whileHover={{ y: -4 }}
                    className="flex flex-col items-center gap-3 p-5 bg-card/80 rounded-xl border border-border/20 hover:border-primary/20 hover:bg-card hover:shadow-md transition-all group"
                  >
                    <div
                      className="h-12 w-12 rounded-xl flex items-center justify-center text-white font-bold text-xs tracking-wider group-hover:scale-110 transition-transform duration-300 shadow-sm"
                      style={{ background: `linear-gradient(145deg, ${bg1}, ${bg2})` }}
                    >
                      {clean.substring(0, 2).toUpperCase()}
                    </div>
                    <div className="text-center">
                      <p className="text-[11px] font-semibold text-foreground/80 line-clamp-2 group-hover:text-primary transition-colors">
                        {clean}
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{count} serviços</p>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default ServiceGrid;
