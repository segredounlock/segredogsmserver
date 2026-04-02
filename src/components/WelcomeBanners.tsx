import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, MessageCircle, X, Rocket, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useLanguage } from '@/i18n/LanguageContext';

export interface BannerConfig {
  id: string;
  enabled: boolean;
  icon: 'warning' | 'chat' | 'rocket';
  title: string;
  message: string;
  accentColor: 'yellow' | 'cyan' | 'green' | 'red' | 'purple';
  youtubeUrl?: string;
  links?: { type: 'whatsapp' | 'telegram'; url: string }[];
  bannerType?: 'top' | 'popup' | 'slide';
  subtitle?: string;
  linkUrl?: string;
}

const defaultBanners: BannerConfig[] = [
  {
    id: 'frp-promo',
    enabled: true,
    icon: 'rocket',
    title: '🔓 FRP VIA IMEI ONLINE — APROVEITEM!',
    message: 'Serviço de remoção FRP via IMEI disponível online. Rápido, seguro e automatizado!',
    accentColor: 'green',
    bannerType: 'top',
  },
  {
    id: 'pix-info',
    enabled: true,
    icon: 'rocket',
    title: '💰 Depósito Automático via PIX',
    message: 'Depósito automático via PIX 24h por dia, 7 dias por semana. Créditos adicionados instantaneamente!',
    accentColor: 'green',
    bannerType: 'top',
  },
  {
    id: 'support-info',
    enabled: true,
    icon: 'chat',
    title: '📞 Qualquer dúvida, fale conosco!',
    message: 'Procure nosso atendimento no WhatsApp ou Telegram. Suporte rápido e direto!',
    accentColor: 'cyan',
    bannerType: 'top',
    links: [
      { type: 'whatsapp', url: 'https://wa.me/5511999999999' },
      { type: 'telegram', url: 'https://t.me/segredounlock' },
    ],
  },
  {
    id: 'tutorial-video',
    enabled: true,
    icon: 'rocket',
    title: '🎬 Como colocar crédito no site',
    message: 'Assista ao tutorial completo no YouTube e aprenda como adicionar créditos na sua conta.',
    accentColor: 'purple',
    bannerType: 'top',
    youtubeUrl: 'https://www.youtube.com/watch?v=76vAP2qCd7s',
  },
];

const iconMap = {
  warning: AlertTriangle,
  chat: MessageCircle,
  rocket: Rocket,
};

const colorMap = {
  yellow: {
    border: 'border-yellow-500/40',
    accent: 'bg-gradient-to-r from-yellow-500 to-yellow-500/50',
    iconBg: 'bg-yellow-500/15',
    iconColor: 'text-yellow-500',
    glow: 'shadow-[0_0_20px_rgba(234,179,8,0.12),0_0_6px_rgba(234,179,8,0.08),inset_0_0_12px_rgba(234,179,8,0.04)]',
  },
  cyan: {
    border: 'border-cyan-400/40',
    accent: 'bg-gradient-to-r from-cyan-400 to-cyan-400/50',
    iconBg: 'bg-cyan-400/15',
    iconColor: 'text-cyan-400',
    glow: 'shadow-[0_0_20px_rgba(34,211,238,0.12),0_0_6px_rgba(34,211,238,0.08),inset_0_0_12px_rgba(34,211,238,0.04)]',
  },
  green: {
    border: 'border-emerald-400/40',
    accent: 'bg-gradient-to-r from-emerald-400 to-emerald-400/50',
    iconBg: 'bg-emerald-400/15',
    iconColor: 'text-emerald-400',
    glow: 'shadow-[0_0_20px_rgba(16,185,129,0.12),0_0_6px_rgba(16,185,129,0.08),inset_0_0_12px_rgba(16,185,129,0.04)]',
  },
  red: {
    border: 'border-red-400/40',
    accent: 'bg-gradient-to-r from-red-400 to-red-400/50',
    iconBg: 'bg-red-400/15',
    iconColor: 'text-red-400',
    glow: 'shadow-[0_0_20px_rgba(248,113,113,0.12),0_0_6px_rgba(248,113,113,0.08),inset_0_0_12px_rgba(248,113,113,0.04)]',
  },
  purple: {
    border: 'border-purple-400/40',
    accent: 'bg-gradient-to-r from-purple-400 to-purple-400/50',
    iconBg: 'bg-purple-400/15',
    iconColor: 'text-purple-400',
    glow: 'shadow-[0_0_20px_rgba(167,139,250,0.12),0_0_6px_rgba(167,139,250,0.08),inset_0_0_12px_rgba(167,139,250,0.04)]',
  },
};

export const getBannerConfig = (): BannerConfig[] => {
  try {
    const stored = localStorage.getItem('admin-banners');
    if (stored) return JSON.parse(stored);
  } catch {}
  return defaultBanners;
};

export const saveBannerConfig = (banners: BannerConfig[]) => {
  localStorage.setItem('admin-banners', JSON.stringify(banners));
};

/* ─── Single Banner Card (used for "top" type) ─── */
const BannerCard = ({ b, dismiss, t }: { b: BannerConfig; dismiss: (id: string) => void; t: (k: string) => string }) => {
  const Icon = iconMap[b.icon] || AlertTriangle;
  const colors = colorMap[b.accentColor] || colorMap.yellow;

  return (
    <motion.div
      key={b.id}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0, marginBottom: 0 }}
      transition={{ duration: 0.3 }}
      className={`relative overflow-hidden rounded-xl border ${colors.border} bg-card shadow-card ${colors.glow}`}
    >
      <div className={`absolute top-0 left-0 right-0 h-0.5 ${colors.accent}`} />
      <div className={`absolute top-0 left-0 bottom-0 w-0.5 ${colors.accent}`} />

      <div className="relative p-4">
        <button
          onClick={() => dismiss(b.id)}
          className="absolute top-3 right-3 text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex gap-3">
          <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${colors.iconBg}`}>
            <Icon className={`h-6 w-6 ${colors.iconColor}`} />
          </div>
          <div className="flex-1 min-w-0 pr-6">
            <p className="text-sm font-heading font-bold">{b.title}</p>
            <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{b.message}</p>

            {b.links && b.links.length > 0 && (
              <div className="flex gap-3 mt-3">
                {b.links.map(link => (
                  <a
                    key={link.type}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex h-10 w-10 items-center justify-center rounded-full transition-transform hover:scale-110 ${
                      link.type === 'whatsapp' ? 'bg-green-500 text-white' : 'bg-sky-500 text-white'
                    }`}
                  >
                    {link.type === 'whatsapp' ? (
                      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                    ) : (
                      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current"><path d="M11.944 0A12 12 0 000 12a12 12 0 006.752 10.787l-.109-.424-1.723-5.631 5.835 1.678A12 12 0 0024 12 12 12 0 0011.944 0zm3.31 17.1c-.484 0-1.294-.135-3.311-.98-2.502-1.047-4.178-3.596-4.302-3.763-.124-.167-1.016-1.348-1.016-2.572 0-1.224.644-1.827.871-2.076.228-.249.496-.311.662-.311h.478c.153 0 .36-.058.563.429.207.496.703 1.717.764 1.841.062.124.104.269.021.434-.083.165-.124.269-.249.414-.124.145-.262.323-.374.434-.124.124-.254.26-.109.509.145.249.644 1.065 1.382 1.726.95.849 1.751 1.113 1.999 1.237.249.124.394.104.538-.062.145-.165.621-.724.786-.973.165-.249.331-.207.559-.124.228.083 1.448.683 1.696.807.249.124.414.187.476.29.062.104.062.6-.145 1.178-.207.579-1.213 1.107-1.694 1.141-.462.034-.953.065-1.542-.189z"/></svg>
                    )}
                  </a>
                ))}
              </div>
            )}

            {b.youtubeUrl && (
              <div className="mt-3 rounded-lg overflow-hidden aspect-video max-w-sm">
                <iframe
                  src={`https://www.youtube.com/embed/${b.youtubeUrl.split('v=')[1]?.split('&')[0]}`}
                  title={b.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              </div>
            )}

            {(b as any).linkUrl && (
              <div className="mt-3">
                <a href={(b as any).linkUrl} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-primary text-primary-foreground text-xs font-medium hover:opacity-90 transition-opacity">
                  Acessar →
                </a>
              </div>
            )}

            <div className="flex justify-end mt-3">
              <Button size="sm" variant="outline" onClick={() => dismiss(b.id)} className="text-xs h-7 px-4 rounded-lg">
                {t('banners.understood')}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

/* ─── Slide Carousel ─── */
const SlideCarousel = ({ banners, dismiss, t }: { banners: BannerConfig[]; dismiss: (id: string) => void; t: (k: string) => string }) => {
  const [current, setCurrent] = useState(0);

  // Auto-rotate every 5s
  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent(prev => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  // Keep index in bounds
  useEffect(() => {
    if (current >= banners.length) setCurrent(0);
  }, [banners.length, current]);

  if (banners.length === 0) return null;
  const b = banners[current];
  if (!b) return null;
  const Icon = iconMap[b.icon] || AlertTriangle;
  const colors = colorMap[b.accentColor] || colorMap.yellow;

  return (
    <div className={`relative overflow-hidden rounded-xl border ${colors.border} bg-card shadow-card ${colors.glow}`}>
      <div className={`absolute top-0 left-0 right-0 h-0.5 ${colors.accent}`} />
      <div className={`absolute top-0 left-0 bottom-0 w-0.5 ${colors.accent}`} />

      <div className="relative p-4">
        <button
          onClick={() => dismiss(b.id)}
          className="absolute top-3 right-3 text-muted-foreground hover:text-foreground transition-colors z-10"
        >
          <X className="h-4 w-4" />
        </button>

        <AnimatePresence mode="wait">
          <motion.div
            key={b.id}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.3 }}
            className="flex gap-3"
          >
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${colors.iconBg}`}>
              <Icon className={`h-6 w-6 ${colors.iconColor}`} />
            </div>
            <div className="flex-1 min-w-0 pr-6">
              <p className="text-sm font-heading font-bold">{b.title}</p>
              <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{b.message}</p>
              {(b as any).linkUrl && (
                <a href={(b as any).linkUrl} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 mt-2 px-4 py-1.5 rounded-full bg-primary text-primary-foreground text-xs font-medium hover:opacity-90 transition-opacity">
                  Acessar →
                </a>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Navigation dots + arrows */}
        {banners.length > 1 && (
          <div className="flex items-center justify-center gap-3 mt-3">
            <button onClick={() => setCurrent((current - 1 + banners.length) % banners.length)}
              className="text-muted-foreground hover:text-foreground transition-colors">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex gap-1.5">
              {banners.map((_, i) => (
                <button key={i} onClick={() => setCurrent(i)}
                  className={`h-1.5 rounded-full transition-all ${i === current ? `w-4 ${colors.accent}` : 'w-1.5 bg-muted-foreground/30'}`}
                />
              ))}
            </div>
            <button onClick={() => setCurrent((current + 1) % banners.length)}
              className="text-muted-foreground hover:text-foreground transition-colors">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* ─── Popup Banner ─── */
const PopupBanner = ({ b, onClose, t }: { b: BannerConfig; onClose: () => void; t: (k: string) => string }) => {
  const Icon = iconMap[b.icon] || AlertTriangle;
  const colors = colorMap[b.accentColor] || colorMap.yellow;

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className={`max-w-sm border ${colors.border} ${colors.glow} bg-card p-0 overflow-hidden`}>
        <DialogTitle className="sr-only">{b.title}</DialogTitle>
        <div className={`absolute top-0 left-0 right-0 h-1 ${colors.accent}`} />
        <div className="p-6 text-center space-y-4">
          <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${colors.iconBg}`}>
            <Icon className={`h-8 w-8 ${colors.iconColor}`} />
          </div>
          <div>
            <p className="text-lg font-heading font-bold">{b.title}</p>
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{b.message}</p>
          </div>

          {b.links && b.links.length > 0 && (
            <div className="flex justify-center gap-3">
              {b.links.map(link => (
                <a key={link.type} href={link.url} target="_blank" rel="noopener noreferrer"
                  className={`flex h-12 w-12 items-center justify-center rounded-full transition-transform hover:scale-110 ${
                    link.type === 'whatsapp' ? 'bg-green-500 text-white' : 'bg-sky-500 text-white'
                  }`}>
                  {link.type === 'whatsapp' ? (
                    <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                  ) : (
                    <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current"><path d="M11.944 0A12 12 0 000 12a12 12 0 006.752 10.787l-.109-.424-1.723-5.631 5.835 1.678A12 12 0 0024 12 12 12 0 0011.944 0zm3.31 17.1c-.484 0-1.294-.135-3.311-.98-2.502-1.047-4.178-3.596-4.302-3.763-.124-.167-1.016-1.348-1.016-2.572 0-1.224.644-1.827.871-2.076.228-.249.496-.311.662-.311h.478c.153 0 .36-.058.563.429.207.496.703 1.717.764 1.841.062.124.104.269.021.434-.083.165-.124.269-.249.414-.124.145-.262.323-.374.434-.124.124-.254.26-.109.509.145.249.644 1.065 1.382 1.726.95.849 1.751 1.113 1.999 1.237.249.124.394.104.538-.062.145-.165.621-.724.786-.973.165-.249.331-.207.559-.124.228.083 1.448.683 1.696.807.249.124.414.187.476.29.062.104.062.6-.145 1.178-.207.579-1.213 1.107-1.694 1.141-.462.034-.953.065-1.542-.189z"/></svg>
                  )}
                </a>
              ))}
            </div>
          )}

          {(b as any).linkUrl && (
            <a href={(b as any).linkUrl} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-6 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
              Acessar agora →
            </a>
          )}

          <Button variant="outline" onClick={onClose} className="w-full text-sm">
            {t('banners.understood')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

/* ─── Main Component ─── */
export const WelcomeBanners = () => {
  const { t } = useLanguage();
  const [dismissed, setDismissed] = useState<Set<string>>(() => {
    try {
      const stored = sessionStorage.getItem('dismissed-banners');
      return stored ? new Set(JSON.parse(stored)) : new Set();
    } catch { return new Set(); }
  });

  const dismiss = useCallback((id: string) => {
    setDismissed(prev => {
      const next = new Set(prev);
      next.add(id);
      sessionStorage.setItem('dismissed-banners', JSON.stringify([...next]));
      return next;
    });
  }, []);

  const allBanners = getBannerConfig().filter(b => b.enabled && !dismissed.has(b.id));

  const topBanners = allBanners.filter(b => (b.bannerType || 'top') === 'top');
  const slideBanners = allBanners.filter(b => b.bannerType === 'slide');
  const popupBanners = allBanners.filter(b => b.bannerType === 'popup');

  if (allBanners.length === 0) return null;

  return (
    <>
      <div className="space-y-3">
        {/* Slide carousel (if any) */}
        {slideBanners.length > 0 && (
          <SlideCarousel banners={slideBanners} dismiss={dismiss} t={t} />
        )}

        {/* Top banners (static cards) */}
        <AnimatePresence>
          {topBanners.map(b => (
            <BannerCard key={b.id} b={b} dismiss={dismiss} t={t} />
          ))}
        </AnimatePresence>
      </div>

      {/* Popup modals */}
      {popupBanners.length > 0 && (
        <PopupBanner b={popupBanners[0]} onClose={() => dismiss(popupBanners[0].id)} t={t} />
      )}
    </>
  );
};
