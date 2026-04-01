import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, MessageCircle, X, Rocket } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface BannerConfig {
  id: string;
  enabled: boolean;
  icon: 'warning' | 'chat' | 'rocket';
  title: string;
  message: string;
  accentColor: 'yellow' | 'cyan' | 'green' | 'red' | 'purple';
  youtubeUrl?: string;
  links?: { type: 'whatsapp' | 'telegram'; url: string }[];
}

// Default banners — admin can override via localStorage
const defaultBanners: BannerConfig[] = [
  {
    id: 'frp-promo',
    enabled: true,
    icon: 'rocket',
    title: '🔓 FRP VIA IMEI ONLINE — APROVEITEM!',
    message: 'Serviço de remoção FRP via IMEI disponível online. Rápido, seguro e automatizado!',
    accentColor: 'green',
  },
  {
    id: 'pix-info',
    enabled: true,
    icon: 'rocket',
    title: '💰 Depósito Automático via PIX',
    message: 'Depósito automático via PIX 24h por dia, 7 dias por semana. Créditos adicionados instantaneamente!',
    accentColor: 'green',
  },
  {
    id: 'support-info',
    enabled: true,
    icon: 'chat',
    title: '📞 Qualquer dúvida, fale conosco!',
    message: 'Procure nosso atendimento no WhatsApp ou Telegram. Suporte rápido e direto!',
    accentColor: 'cyan',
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
    border: 'border-yellow-500/30',
    accent: 'bg-gradient-to-r from-yellow-500 to-yellow-500/50',
    iconBg: 'bg-yellow-500/15',
    iconColor: 'text-yellow-500',
  },
  cyan: {
    border: 'border-cyan-400/30',
    accent: 'bg-gradient-to-r from-cyan-400 to-cyan-400/50',
    iconBg: 'bg-cyan-400/15',
    iconColor: 'text-cyan-400',
  },
  green: {
    border: 'border-emerald-400/30',
    accent: 'bg-gradient-to-r from-emerald-400 to-emerald-400/50',
    iconBg: 'bg-emerald-400/15',
    iconColor: 'text-emerald-400',
  },
  red: {
    border: 'border-red-400/30',
    accent: 'bg-gradient-to-r from-red-400 to-red-400/50',
    iconBg: 'bg-red-400/15',
    iconColor: 'text-red-400',
  },
  purple: {
    border: 'border-purple-400/30',
    accent: 'bg-gradient-to-r from-purple-400 to-purple-400/50',
    iconBg: 'bg-purple-400/15',
    iconColor: 'text-purple-400',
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

export const WelcomeBanners = () => {
  const [dismissed, setDismissed] = useState<Set<string>>(() => {
    try {
      const stored = sessionStorage.getItem('dismissed-banners');
      return stored ? new Set(JSON.parse(stored)) : new Set();
    } catch { return new Set(); }
  });

  const banners = getBannerConfig().filter(b => b.enabled);

  const dismiss = (id: string) => {
    const next = new Set(dismissed);
    next.add(id);
    setDismissed(next);
    sessionStorage.setItem('dismissed-banners', JSON.stringify([...next]));
  };

  const visible = banners.filter(b => !dismissed.has(b.id));
  if (visible.length === 0) return null;

  return (
    <div className="space-y-3">
      <AnimatePresence>
        {visible.map(b => {
          const Icon = iconMap[b.icon] || AlertTriangle;
          const colors = colorMap[b.accentColor] || colorMap.yellow;
          return (
            <motion.div
              key={b.id}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              transition={{ duration: 0.3 }}
              className={`relative overflow-hidden rounded-xl border ${colors.border} bg-card shadow-card`}
            >
              {/* Accent bar top */}
              <div className={`absolute top-0 left-0 right-0 h-0.5 ${colors.accent}`} />
              {/* Accent bar left */}
              <div className={`absolute top-0 left-0 bottom-0 w-0.5 ${colors.accent}`} />

              <div className="relative p-4">
                {/* Close button */}
                <button
                  onClick={() => dismiss(b.id)}
                  className="absolute top-3 right-3 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>

                <div className="flex gap-3">
                  {/* Icon circle */}
                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${colors.iconBg}`}>
                    <Icon className={`h-6 w-6 ${colors.iconColor}`} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0 pr-6">
                    <p className="text-sm font-heading font-bold">{b.title}</p>
                    <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{b.message}</p>

                    {/* "Entendi" button */}
                    <div className="flex justify-end mt-3">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => dismiss(b.id)}
                        className="text-xs h-7 px-4 rounded-lg"
                      >
                        Entendi
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
