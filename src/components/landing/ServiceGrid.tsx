import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { Clock, ArrowRight, Loader2 } from 'lucide-react';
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

const avatarColors = [
  ['hsl(0 85% 55%)', 'hsl(0 70% 42%)'],
  ['hsl(142 76% 36%)', 'hsl(142 66% 26%)'],
  ['hsl(38 92% 50%)', 'hsl(25 85% 42%)'],
  ['hsl(330 81% 60%)', 'hsl(330 71% 45%)'],
  ['hsl(200 80% 50%)', 'hsl(210 70% 38%)'],
  ['hsl(270 70% 55%)', 'hsl(270 60% 40%)'],
  ['hsl(172 66% 50%)', 'hsl(172 56% 36%)'],
  ['hsl(15 90% 55%)', 'hsl(15 80% 40%)'],
];

const getAvatarColor = (name: string) => {
  const hash = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  return avatarColors[hash % avatarColors.length];
};

const ServiceCardItem = ({ service, onClick }: { service: ServiceCard; onClick: () => void }) => {
  const name = cleanName(service.name);
  const time = getTime(service.extra_data);
  const price = service.sell_price ?? service.credit ?? 0;
  const initials = cleanName(service.group_name || name).substring(0, 2).toUpperCase();
  const [bg1, bg2] = getAvatarColor(service.group_name || service.name);
  const [imgError, setImgError] = useState(false);
  const hasImage = service.image_url && !imgError;

  return (
    <motion.button
      onClick={onClick}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      className="flex items-center gap-4 p-4 bg-card rounded-xl border border-border/30 hover:border-white/10 hover:shadow-lg hover:shadow-black/20 transition-all duration-200 text-left w-full group"
    >
      {hasImage ? (
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-muted/30 overflow-hidden border border-border/20">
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
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white font-bold text-[11px] tracking-wide"
          style={{ background: `linear-gradient(145deg, ${bg1}, ${bg2})` }}
        >
          {initials}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium leading-snug line-clamp-2 group-hover:text-primary transition-colors">
          {name}
        </p>
        <div className="flex items-center gap-2.5 mt-1.5">
          <span className="text-sm font-bold text-success tabular-nums">
            R$ {price.toFixed(2)}
          </span>
          {time && (
            <span className="text-[10px] text-muted-foreground flex items-center gap-1">
              <Clock className="h-2.5 w-2.5 text-warning/70" />
              {time}
            </span>
          )}
        </div>
      </div>

      <div className="shrink-0">
        <div className="h-7 w-7 rounded-lg bg-primary/8 group-hover:bg-primary/15 flex items-center justify-center transition-colors">
          <ArrowRight className="h-3.5 w-3.5 text-primary/60 group-hover:text-primary transition-colors" />
        </div>
      </div>
    </motion.button>
  );
};

const SectionHeader = ({ title, subtitle }: { title: string; subtitle?: string }) => (
  <div className="mb-8">
    <div className="flex items-center gap-3">
      <div className="w-1 h-6 rounded-full bg-gradient-to-b from-primary to-primary/40" />
      <h2 className="font-heading text-lg md:text-xl font-bold tracking-tight">{title}</h2>
    </div>
    {subtitle && (
      <p className="text-xs text-muted-foreground mt-2 ml-[18px]">{subtitle}</p>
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
    const groups = new Map<string, string>();
    services.forEach(s => {
      if (s.group_name) {
        const clean = cleanName(s.group_name);
        if (clean.length > 2 && !groups.has(clean)) {
          groups.set(clean, s.group_name);
        }
      }
    });
    return Array.from(groups.entries()).slice(0, 10);
  }, [services]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
        <p className="text-xs text-muted-foreground">Carregando serviços...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Recent Services */}
      {recentServices.length > 0 && (
        <section className="py-10 md:py-14">
          <div className="container">
            <SectionHeader
              title="Adicionados Recentemente"
              subtitle={`${services.length} serviços disponíveis na plataforma`}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {recentServices.map((s, i) => (
                <motion.div
                  key={s.id}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-30px' }}
                  transition={{ duration: 0.3, delay: i * 0.03 }}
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
                <Button variant="outline" size="lg" asChild className="gap-2 px-10 h-11 text-sm border-border/50 hover:border-primary/30">
                  <Link to="/services">
                    Ver Todos os Serviços <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </motion.div>
            )}
          </div>
        </section>
      )}

      {/* Divider */}
      <div className="container"><div className="h-px bg-gradient-to-r from-transparent via-border/50 to-transparent" /></div>

      {/* Best Selling */}
      {bestSelling.length > 0 && (
        <section className="py-10 md:py-14">
          <div className="container">
            <SectionHeader
              title="Mais Vendidos"
              subtitle="Serviços populares entre nossos clientes"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {bestSelling.map((s, i) => (
                <motion.div
                  key={`best-${s.id}`}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-30px' }}
                  transition={{ duration: 0.3, delay: i * 0.03 }}
                >
                  <ServiceCardItem service={s} onClick={handleOrder} />
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Divider */}
      <div className="container"><div className="h-px bg-gradient-to-r from-transparent via-border/50 to-transparent" /></div>

      {/* Categories */}
      {uniqueGroups.length > 0 && (
        <section className="py-10 md:py-14">
          <div className="container">
            <SectionHeader title="Categorias" subtitle="Navegue por grupo de serviço" />
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {uniqueGroups.map(([clean, original], i) => {
                const [bg1, bg2] = getAvatarColor(original);
                return (
                  <motion.button
                    key={i}
                    onClick={() => navigate('/login')}
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.25, delay: i * 0.03 }}
                    whileHover={{ y: -3 }}
                    className="flex flex-col items-center gap-3 p-5 bg-card rounded-xl border border-border/30 hover:border-white/10 hover:shadow-md transition-all group"
                  >
                    <div
                      className="h-12 w-12 rounded-xl flex items-center justify-center text-white font-bold text-xs tracking-wide group-hover:scale-110 transition-transform duration-200"
                      style={{ background: `linear-gradient(145deg, ${bg1}, ${bg2})` }}
                    >
                      {clean.substring(0, 2).toUpperCase()}
                    </div>
                    <p className="text-[11px] font-medium text-center text-muted-foreground line-clamp-2 group-hover:text-foreground transition-colors">
                      {clean}
                    </p>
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
