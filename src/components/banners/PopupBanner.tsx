import { motion, AnimatePresence } from 'framer-motion';
import { X, Flag } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PopupBannerProps {
  title?: string;
  subtitle?: string;
  visible?: boolean;
  link?: string;
  icon_url?: string;
  onClose?: () => void;
}

export const PopupBanner = ({ title, subtitle, visible = true, link, icon_url, onClose }: PopupBannerProps) => {
  if (!visible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, y: 20 }}
          transition={{ type: 'spring', damping: 20, stiffness: 300 }}
          className="relative z-10 w-full max-w-sm rounded-2xl border border-primary/20 bg-card shadow-2xl overflow-hidden"
        >
          <div className="h-1 bg-gradient-to-r from-primary via-accent to-primary" />

          <div className="p-6 text-center space-y-4">
            {/* Icon */}
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/15">
              {icon_url ? (
                <img src={icon_url} alt="" className="h-9 w-9 rounded-xl object-cover" />
              ) : (
                <Flag className="h-8 w-8 text-destructive" />
              )}
            </div>

            {/* Text */}
            <div>
              <p className="text-lg font-heading font-bold">{title || 'Promoção'}</p>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{subtitle || ''}</p>
            </div>

            {/* Action button */}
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

            {/* Close */}
            <Button variant="outline" onClick={onClose} className="w-full text-sm">
              Fechar
            </Button>
          </div>

          {/* Close X */}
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
