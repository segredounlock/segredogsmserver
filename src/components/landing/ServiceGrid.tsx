import { useState, useMemo, useEffect, useRef } from 'react';
import Autoplay from 'embla-carousel-autoplay';
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/i18n/LanguageContext';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { Clock, ArrowRight, Loader2, Smartphone, Server, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';
import bannerImei from '@/assets/banner-imei.jpg';
import bannerServer from '@/assets/banner-server.jpg';
import bannerTools from '@/assets/banner-tools.jpg';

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

const gradients = [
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
  return gradients[hash % gradients.length];
};

/* Category banner definitions - uses translation keys, with optional admin overrides (multiple slides allowed per category) */
type BannerSlide = { image: string; title?: string; desc?: string; link?: string };

const getCategoryBanners = (
  t: (key: any) => string,
  overrides: Record<string, BannerSlide[]> = {}
) => [
  {
    key: 'imei',
    title: t('cat.imeiTitle'),
    desc: t('cat.imeiDesc'),
    cta: t('serviceGrid.seeAll'),
    slides: overrides.imei && overrides.imei.length > 0
      ? overrides.imei
      : [{ image: bannerImei, title: t('cat.imeiTitle'), desc: t('cat.imeiDesc'), link: '/login' }],
    icon: Smartphone,
    accentHsl: '0 85% 55%',
    filter: (s: ServiceCard) => s.service_type === 'imei',
  },
  {
    key: 'file',
    title: t('cat.serverTitle'),
    desc: t('cat.serverDesc'),
    cta: t('serviceGrid.seeAll'),
    slides: overrides.file && overrides.file.length > 0
      ? overrides.file
      : [{ image: bannerServer, title: t('cat.serverTitle'), desc: t('cat.serverDesc'), link: '/login' }],
    icon: Server,
    accentHsl: '142 76% 36%',
    filter: (s: ServiceCard) => s.service_type === 'file',
  },
  {
    key: 'tools',
    title: t('cat.toolsTitle'),
    desc: t('cat.toolsDesc'),
    cta: t('serviceGrid.seeAll'),
    slides: overrides.tools && overrides.tools.length > 0
      ? overrides.tools
      : [{ image: bannerTools, title: t('cat.toolsTitle'), desc: t('cat.toolsDesc'), link: '/login' }],
    icon: Wrench,
    accentHsl: '38 92% 50%',
    filter: (s: ServiceCard) => s.service_type !== 'imei' && s.service_type !== 'file',
  },
];

/* ─── Horizontal card (KF style) ─── */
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
      className="flex items-center gap-4 p-4 bg-card/70 rounded-xl border border-border/10 hover:border-primary/20 hover:bg-card/90 transition-all text-left w-full group hover:shadow-lg hover:shadow-black/10"
    >
      {/* Avatar */}
      {hasImage ? (
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-muted/20 overflow-hidden border border-white/5">
          <img
            src={service.image_url!}
            alt={name}
            className="h-8 w-8 object-contain"
            loading="lazy"
            onError={() => setImgError(true)}
          />
        </div>
      ) : (
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg text-white font-bold text-[10px] tracking-wider shadow-sm"
          style={{ background: `linear-gradient(145deg, ${bg1}, ${bg2})` }}
        >
          {initials}
        </div>
      )}

      {/* Content */}
      <div className="min-w-0 flex-1">
        <p className="text-[12px] font-semibold leading-snug line-clamp-2 text-foreground/80 group-hover:text-primary transition-colors">
          {name}
        </p>
        <div className="flex items-center gap-2.5 mt-1.5">
          <span className="text-xs font-bold text-success tabular-nums">
            R$ {price.toFixed(2)}
          </span>
          {time && (
            <span className="inline-flex items-center gap-1 text-[9px] text-muted-foreground bg-muted/30 px-1.5 py-0.5 rounded-full">
              <Clock className="h-2.5 w-2.5" />
              {time}
            </span>
          )}
        </div>
      </div>

      {/* Arrow */}
      <div className="shrink-0 h-8 w-8 rounded-lg bg-white/[0.03] group-hover:bg-primary/10 flex items-center justify-center transition-all">
        <ArrowRight className="h-3 w-3 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
      </div>
    </motion.button>
  );
};

/* ─── Banner slide visual (image + overlay with title/desc/cta/icon) ─── */
const BannerSlideContent = ({
  slide,
  cat,
  onClick,
}: {
  slide: BannerSlide;
  cat: ReturnType<typeof getCategoryBanners>[0];
  onClick: () => void;
}) => {
  const title = slide.title || cat.title;
  const desc = slide.desc || cat.desc;
  const Icon = cat.icon;

  return (
    <button
      onClick={onClick}
      className="relative block w-full aspect-[21/9] md:aspect-[24/7] overflow-hidden rounded-2xl border border-border/40 shadow-card group text-left"
      aria-label={title}
    >
      <img
        src={slide.image}
        alt={title}
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02] mt-0"
      />
      {/* Subtle bottom gradient for legibility */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none" />
      <div
        className="absolute inset-0 opacity-30 group-hover:opacity-40 transition-opacity pointer-events-none"
        style={{ background: `linear-gradient(to top, hsl(${cat.accentHsl} / 0.45), transparent 55%)` }}
      />

      {/* Icon removed per request */}

      {/* Bottom content */}
      <div className="absolute inset-x-0 bottom-0 z-10 p-3 md:p-5 px-[20px]">
        <h3 className="font-heading text-base md:text-xl font-bold text-white tracking-tight drop-shadow-lg">
          {title}
        </h3>
        {desc && (
          <p className="hidden md:block text-[11px] md:text-xs text-white/70 mt-1 leading-relaxed line-clamp-2">
            {desc}
          </p>
        )}
        <div className="mt-2 md:mt-3 inline-flex items-center gap-2 text-[10px] md:text-[11px] font-bold tracking-wide text-white/80 group-hover:text-white transition-colors uppercase">
          <span>{cat.cta || 'Ver tudo'}</span>
          <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
      {/* Red glowing divider line at the bottom of the banner */}
      <div className="absolute bottom-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent shadow-[0_0_8px_hsl(var(--primary))] z-20 pointer-events-none" />
    </button>
  );
};

/* ─── Category Banner (carousel when multiple slides) ─── */
const CategoryBanner = ({ cat, index }: { cat: ReturnType<typeof getCategoryBanners>[0]; index: number }) => {
  const navigate = useNavigate();
  const autoplay = useRef(
    Autoplay({ delay: 5000, stopOnInteraction: false, stopOnMouseEnter: true })
  );

  const slides = cat.slides;

  if (slides.length === 1) {
    const s = slides[0];
    return (
      <motion.div
        initial={{ opacity: 0, x: 60 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.55, delay: index * 0.08, ease: 'easeOut' }}
      >
        <BannerSlideContent slide={s} cat={cat} onClick={() => navigate(s.link || '/login')} />
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 60 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.55, delay: index * 0.08, ease: 'easeOut' }}
    >
      <Carousel
        opts={{ loop: true, align: 'start' }}
        plugins={[autoplay.current]}
        className="w-full"
      >
        <CarouselContent>
          {slides.map((s, i) => (
            <CarouselItem key={i}>
              <BannerSlideContent slide={s} cat={cat} onClick={() => navigate(s.link || '/login')} />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </motion.div>
  );
};

/* ─── Mini column banner carousel (above each service column) ─── */
const ColumnBannerCarousel = ({ slides }: { slides: BannerSlide[] }) => {
  const navigate = useNavigate();
  const autoplay = useRef(
    Autoplay({ delay: 5000, stopOnInteraction: false, stopOnMouseEnter: true })
  );

  if (slides.length === 0) return null;

  const renderSlide = (s: BannerSlide) => (
    <button
      onClick={() => navigate(s.link || '/login')}
      className="relative block w-full aspect-[2/1] overflow-hidden rounded-xl border border-border/40 shadow-card group"
      aria-label={s.title || 'Banner'}
    >
      <img
        src={s.image}
        alt={s.title || 'Banner'}
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
      />
    </button>
  );

  if (slides.length === 1) {
    return <div className="mb-3">{renderSlide(slides[0])}</div>;
  }

  return (
    <div className="mb-3">
      <Carousel opts={{ loop: true, align: 'start' }} plugins={[autoplay.current]} className="w-full">
        <CarouselContent>
          {slides.map((s, i) => (
            <CarouselItem key={i}>{renderSlide(s)}</CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </div>
  );
};

/* ─── Main: Banner → Cards grouped ─── */
const ServiceGrid = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const { data: bannerOverrides = {} } = useQuery({
    queryKey: ['category-banners'],
    queryFn: async () => {
      const { data } = await supabase
        .from('banners')
        .select('image_url, title, subtitle, link, position')
        .eq('type', 'category_banner')
        .eq('enabled', true)
        .order('position');

      // Detect category by link content (admin instruction: link /services?cat=imei|file|tools)
      const detectKey = (link: string | null | undefined): 'imei' | 'file' | 'tools' | null => {
        if (!link) return null;
        const l = link.toLowerCase();
        if (l.includes('cat=imei') || l.includes('/imei')) return 'imei';
        if (l.includes('cat=file') || l.includes('cat=server') || l.includes('/server') || l.includes('/file')) return 'file';
        if (l.includes('cat=tools') || l.includes('/tools')) return 'tools';
        return null;
      };

      const map: Record<string, BannerSlide[]> = { imei: [], file: [], tools: [] };
      const orphans: typeof data = [];
      (data || []).forEach(b => {
        if (!b.image_url) return;
        const key = detectKey(b.link);
        const slide: BannerSlide = {
          image: b.image_url,
          title: b.title || undefined,
          desc: b.subtitle || undefined,
          link: b.link || undefined,
        };
        if (key) map[key].push(slide);
        else orphans.push(b);
      });

      // Backwards-compat: banners without a recognized category link → fill empty slots in order imei, file, tools
      const fallbackKeys: Array<'imei' | 'file' | 'tools'> = ['imei', 'file', 'tools'];
      orphans?.forEach(b => {
        const slot = fallbackKeys.find(k => map[k].length === 0);
        if (slot) {
          map[slot].push({
            image: b.image_url!,
            title: b.title || undefined,
            desc: b.subtitle || undefined,
            link: b.link || undefined,
          });
        }
      });

      return map;
    },
  });

  // Mini column banners (above each service column)
  const { data: columnBanners = { imei: [], file: [], tools: [] } as Record<'imei' | 'file' | 'tools', BannerSlide[]> } = useQuery({
    queryKey: ['column-banners'],
    queryFn: async () => {
      const { data } = await supabase
        .from('banners')
        .select('image_url, title, subtitle, link, position')
        .eq('type', 'column_banner')
        .eq('enabled', true)
        .order('position');

      const detectKey = (link: string | null | undefined): 'imei' | 'file' | 'tools' | null => {
        if (!link) return null;
        const l = link.toLowerCase();
        if (l.includes('cat=imei') || l.includes('/imei')) return 'imei';
        if (l.includes('cat=file') || l.includes('cat=server') || l.includes('/server') || l.includes('/file')) return 'file';
        if (l.includes('cat=tools') || l.includes('/tools')) return 'tools';
        return null;
      };

      const map: Record<'imei' | 'file' | 'tools', BannerSlide[]> = { imei: [], file: [], tools: [] };
      (data || []).forEach(b => {
        if (!b.image_url) return;
        const key = detectKey(b.link);
        if (key) {
          map[key].push({
            image: b.image_url,
            title: b.title || undefined,
            desc: b.subtitle || undefined,
            link: b.link || undefined,
          });
        }
      });
      return map;
    },
  });

  const categoryBanners = useMemo(() => getCategoryBanners(t, bannerOverrides), [t, bannerOverrides]);

  const { data: services = [], isLoading } = useQuery({
    queryKey: ['public-services'],
    queryFn: async () => {
      // Use the public-safe view (excludes extra_data and wholesale credit)
      const { data, error } = await supabase
        .from('services_public' as any)
        .select('id, name, sell_price, group_name, service_type, image_url')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return ((data || []) as any[]).map(s => ({
        ...s,
        credit: null,
        extra_data: null,
      })) as ServiceCard[];
    },
  });

  const handleOrder = () => navigate('/login');

  const groupedCategories = useMemo(() => {
    return categoryBanners.map(cat => ({
      ...cat,
      services: services.filter(cat.filter).slice(0, 9),
    }));
  }, [services, categoryBanners]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3">
        <div className="relative">
          <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl" />
          <Loader2 className="h-7 w-7 animate-spin text-primary relative z-10" />
        </div>
        <p className="text-xs text-muted-foreground">{t('serviceGrid.loadingCatalog')}</p>
      </div>
    );
  }

  return (
    <div className="pt-2 md:pt-4 pb-8 md:pb-14">
      <div className="container space-y-10 md:space-y-14">
        {/* Each category: full-width banner + 3 columns (each with optional mini-banner on top) */}
        {groupedCategories.map((cat, catIdx) => {
          const colSlides = columnBanners[cat.key as 'imei' | 'file' | 'tools'] || [];
          // Split services into 3 column groups
          const cols: ServiceCard[][] = [[], [], []];
          cat.services.forEach((s, i) => cols[i % 3].push(s));
          // Distribute mini-banners across 3 columns (one slide per column when there are >=3,
          // else show all available in column 1)
          // Cada coluna recebe seu próprio mini-banner (replicando quando há menos slides que colunas)
          const bannersPerCol: BannerSlide[][] = [[], [], []];
          if (colSlides.length === 1) {
            bannersPerCol[0] = colSlides;
            bannersPerCol[1] = colSlides;
            bannersPerCol[2] = colSlides;
          } else if (colSlides.length === 2) {
            bannersPerCol[0] = [colSlides[0]];
            bannersPerCol[1] = [colSlides[1]];
            bannersPerCol[2] = [colSlides[0]];
          } else if (colSlides.length >= 3) {
            bannersPerCol[0] = [colSlides[0]];
            bannersPerCol[1] = [colSlides[1]];
            bannersPerCol[2] = colSlides.slice(2);
          }

          return (
            <section key={cat.key} className="space-y-4">
              {/* Full-width Category Banner */}
              <CategoryBanner cat={cat} index={catIdx} />

              {/* 3 columns: each with optional mini-banner on top + services list */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {cols.map((colServices, colIdx) => (
                  <div key={colIdx} className="flex flex-col gap-3">
                    {bannersPerCol[colIdx].length > 0 && (
                      <ColumnBannerCarousel slides={bannersPerCol[colIdx]} />
                    )}
                    {colServices.map((s, i) => (
                      <motion.div
                        key={s.id}
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: '-20px' }}
                        transition={{ duration: 0.3, delay: Math.min(i * 0.05, 0.2) }}
                      >
                        <ServiceCardItem service={s} onClick={handleOrder} />
                      </motion.div>
                    ))}
                  </div>
                ))}
              </div>
            </section>
          );
        })}

        {/* View all CTA */}
        {services.length > 9 && (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center pt-8"
          >
            <Button
              variant="outline"
              size="lg"
              asChild
              className="gap-2.5 px-10 h-12 text-sm rounded-xl border-border/30 hover:border-primary/25 hover:bg-primary/5"
            >
              <Link to="/services">
                {t('serviceGrid.viewAll')} <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ServiceGrid;
