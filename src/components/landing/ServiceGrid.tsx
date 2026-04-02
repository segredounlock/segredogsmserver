import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { Clock, ArrowRight, Loader2, ShoppingCart } from 'lucide-react';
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
  ['hsl(0 85% 55%)', 'hsl(0 75% 40%)'],
  ['hsl(142 76% 36%)', 'hsl(142 66% 28%)'],
  ['hsl(38 92% 50%)', 'hsl(38 82% 42%)'],
  ['hsl(330 81% 60%)', 'hsl(330 71% 48%)'],
  ['hsl(200 80% 50%)', 'hsl(200 70% 40%)'],
  ['hsl(25 95% 53%)', 'hsl(25 85% 43%)'],
  ['hsl(270 70% 55%)', 'hsl(270 60% 42%)'],
  ['hsl(172 66% 50%)', 'hsl(172 56% 38%)'],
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
      whileHover={{ y: -3, scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      className="flex items-center gap-3 p-4 bg-card rounded-xl border border-border/40 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 transition-all text-left w-full group"
    >
      {/* Avatar / Image */}
      {hasImage ? (
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-muted/50 overflow-hidden border border-border/30">
          <img
            src={service.image_url!}
            alt={name}
            className="h-10 w-10 object-contain"
            loading="lazy"
            onError={() => setImgError(true)}
          />
        </div>
      ) : (
        <div
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-white font-bold text-xs shadow-sm"
          style={{ background: `linear-gradient(135deg, ${bg1}, ${bg2})` }}
        >
          {initials}
        </div>
      )}

      {/* Info */}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium leading-tight line-clamp-2 group-hover:text-primary transition-colors">
          {name}
        </p>
        <div className="flex items-center gap-3 mt-2">
          <span className="text-sm font-bold text-success">
            R$ {price.toFixed(2)}
          </span>
          {time && (
            <Badge variant="outline" className="text-[10px] px-1.5 py-0 gap-1 text-warning border-warning/30">
              <Clock className="h-2.5 w-2.5" />
              {time}
            </Badge>
          )}
        </div>
      </div>

      {/* CTA */}
      <div className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
          <ShoppingCart className="h-4 w-4 text-primary" />
        </div>
      </div>
    </motion.button>
  );
};

const SectionHeader = ({ title, badge }: { title: string; badge?: string }) => (
  <div className="flex items-center gap-3 mb-6">
    <div className="w-1 h-8 rounded-full bg-success" />
    <h2 className="font-heading text-base font-bold uppercase tracking-wider text-success">
      {title}
    </h2>
    {badge && (
      <Badge variant="secondary" className="text-[10px]">{badge}</Badge>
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

  const recentServices = services.slice(0, 12);
  const bestSelling = useMemo(() => {
    return [...services]
      .filter(s => (s.sell_price ?? s.credit ?? 0) > 0)
      .sort(() => 0.5 - Math.random())
      .slice(0, 12);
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
      <div className="flex justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="bg-background">
      {/* Recent Services */}
      {recentServices.length > 0 && (
        <section className="py-8 border-b border-border/30">
          <div className="container">
            <SectionHeader title="Adicionados Recentemente" badge={`${recentServices.length} serviços`} />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {recentServices.map((s, i) => (
                <motion.div
                  key={s.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.35, delay: i * 0.04 }}
                >
                  <ServiceCardItem service={s} onClick={handleOrder} />
                </motion.div>
              ))}
            </div>
            {services.length > 12 && (
              <div className="mt-8 text-center">
                <Button variant="outline" size="lg" asChild className="gap-2 px-8">
                  <Link to="/services">
                    Ver Todos os Serviços <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Best Selling */}
      {bestSelling.length > 0 && (
        <section className="py-8 border-b border-border/30">
          <div className="container">
            <SectionHeader title="Mais Vendidos" badge="🔥 Popular" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {bestSelling.map((s, i) => (
                <motion.div
                  key={`best-${s.id}`}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.35, delay: i * 0.04 }}
                >
                  <ServiceCardItem service={s} onClick={handleOrder} />
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Categories */}
      {uniqueGroups.length > 0 && (
        <section className="py-8 border-b border-border/30">
          <div className="container">
            <SectionHeader title="Categorias" />
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {uniqueGroups.map(([clean, original], i) => {
                const [bg1, bg2] = getAvatarColor(original);
                return (
                  <motion.button
                    key={i}
                    onClick={() => navigate('/login')}
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: i * 0.04 }}
                    whileHover={{ scale: 1.05, y: -3 }}
                    className="flex flex-col items-center gap-2.5 p-5 bg-card rounded-xl border border-border/40 hover:shadow-md hover:border-primary/30 transition-all group"
                  >
                    <div
                      className="h-14 w-14 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-sm group-hover:scale-110 transition-transform"
                      style={{ background: `linear-gradient(135deg, ${bg1}, ${bg2})` }}
                    >
                      {clean.substring(0, 2).toUpperCase()}
                    </div>
                    <p className="text-xs font-medium text-center line-clamp-2 group-hover:text-primary transition-colors">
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
