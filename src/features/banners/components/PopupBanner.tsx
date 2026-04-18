import { motion, AnimatePresence } from 'framer-motion';
import { X, Flag } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { getColorClasses } from '@/features/banners/lib/banner-colors';

interface PopupBannerProps {
  title?: string;
  subtitle?: string;
  visible?: boolean;
  link?: string;
  icon_url?: string;
  accentColor?: string;
  onClose?: () => void;
}

export const PopupBanner = ({ title, subtitle, visible = true, link, icon_url, accentColor = 'green', onClose }: PopupBannerProps) => {
  const colors = getColorClasses(accentColor);

  if (!visible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 24 }}
        transition={{ type: 'spring', damping: 22, stiffness: 280 }}
        className="fixed inset-x-0 bottom-[6.5rem] z-50 flex justify-center p-4 pointer-events-none"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          className={`relative pointer-events-auto w-full max-w-sm rounded-2xl border ${colors.border} ${colors.glow} bg-card shadow-2xl overflow-hidden`}
        >
          <div className={`h-1 ${colors.accent}`} />

          <div className="p-6 text-center space-y-4">
            <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${colors.iconBg}`}>
              {icon_url ? (
                <img src={icon_url} alt="" className="h-9 w-9 rounded-xl object-cover" />
              ) : (
                <Flag className={`h-8 w-8 ${colors.iconColor}`} />
              )}
            </div>

            <div>
              <p className="text-lg font-heading font-bold">{title || 'Promoção'}</p>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{subtitle || ''}</p>
            </div>

            {link && (
              <a
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
              >
                Acessar agora →
              </a>
            )}

            <Button variant="outline" onClick={onClose} className="w-full text-sm">
              Fechar
            </Button>
          </div>

          <button
            onClick={onClose}
            className="absolute top-3 right-3 p-1 rounded-lg hover:bg-muted text-muted-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
