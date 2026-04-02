import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send } from 'lucide-react';

interface PromoBannerProps {
  title?: string;
  subtitle?: string;
  visible?: boolean;
  link?: string;
  icon_url?: string;
  onClose?: () => void;
}

const floatingEmojis = ['🤖', '⚡', '📱', '🚀', '💬'];

export const PromoBanner = ({ title, subtitle, visible = true, link, icon_url, onClose }: PromoBannerProps) => {
  const [dismissed, setDismissed] = useState(false);

  if (!visible || dismissed) return null;

  const handleClose = () => {
    setDismissed(true);
    onClose?.();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, height: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        <div
          onClick={() => link && window.open(link, '_blank')}
          className={`relative overflow-hidden rounded-xl border border-primary/20 ${link ? 'cursor-pointer' : ''}`}
          style={{ background: 'linear-gradient(135deg, hsl(var(--primary) / 0.15), hsl(var(--background)), hsl(var(--accent) / 0.1))' }}
        >
          {/* Floating emojis */}
          {floatingEmojis.map((emoji, i) => (
            <motion.span
              key={i}
              className="absolute text-lg opacity-10 pointer-events-none select-none"
              style={{ top: `${15 + i * 15}%`, left: `${5 + i * 20}%` }}
              animate={{
                y: [0, -10, 0],
                rotate: [0, 10, -10, 0],
                opacity: [0.06, 0.12, 0.06],
              }}
              transition={{ duration: 3 + i * 0.5, repeat: Infinity, delay: i * 0.4 }}
            >
              {emoji}
            </motion.span>
          ))}

          <div className="relative flex items-center gap-3 p-4">
            {/* Animated icon */}
            <motion.div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/15"
              animate={{ scale: [1, 1.05, 1], rotate: [0, 3, -3, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              {icon_url ? (
                <img src={icon_url} alt="" className="h-7 w-7 rounded-lg object-cover" />
              ) : (
                <Send className="h-6 w-6 text-primary" />
              )}
            </motion.div>

            {/* Text */}
            <div className="flex-1 min-w-0 pr-8">
              <p className="text-sm font-heading font-bold">
                <span className="shimmer-letters">{title || 'Promoção'}</span> 🤖 🚀
              </p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                📱 {subtitle || ''} ⚡💬
              </p>
            </div>

            {/* Close */}
            <button
              onClick={(e) => { e.stopPropagation(); handleClose(); }}
              className="absolute top-3 right-3 p-1 rounded-lg hover:bg-destructive/15 text-destructive transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Bottom animated bar */}
          <motion.div
            className="h-0.5 bg-gradient-to-r from-primary via-accent to-primary"
            animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
            style={{ backgroundSize: '200% 100%' }}
            transition={{ duration: 4, repeat: Infinity }}
          />
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
