import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, ExternalLink, Send } from 'lucide-react';
import { getColorClasses } from '@/features/banners/lib/banner-colors';

interface SlideItem {
  id: string;
  title: string;
  subtitle: string;
  link?: string;
  icon_url?: string;
  accentColor?: string;
}

interface SlideBannerProps {
  items: SlideItem[];
  onDismiss?: (id: string) => void;
  interval?: number;
}

export const SlideBanner = ({ items, onDismiss, interval = 5000 }: SlideBannerProps) => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (items.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent(prev => (prev + 1) % items.length);
    }, interval);
    return () => clearInterval(timer);
  }, [items.length, interval]);

  useEffect(() => {
    if (current >= items.length) setCurrent(0);
  }, [items.length, current]);

  if (items.length === 0) return null;
  const item = items[current];
  if (!item) return null;

  const colors = getColorClasses(item.accentColor || 'green');

  return (
    <div className={`relative overflow-hidden rounded-xl border ${colors.border} bg-card shadow-card ${colors.glow}`}>
      <div className={`absolute top-0 left-0 right-0 h-0.5 ${colors.accent}`} />
      <div className={`absolute top-0 left-0 bottom-0 w-0.5 ${colors.accent}`} />

      <div className="relative p-4">
        <button
          onClick={() => onDismiss?.(item.id)}
          className="absolute top-3 right-3 text-muted-foreground hover:text-foreground transition-colors z-10"
        >
          <X className="h-4 w-4" />
        </button>

        <AnimatePresence mode="wait">
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.3 }}
            className="flex gap-3"
          >
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${colors.iconBg}`}>
              {item.icon_url ? (
                <img src={item.icon_url} alt="" className="h-7 w-7 rounded-lg object-cover" />
              ) : (
                <Send className={`h-6 w-6 ${colors.iconColor}`} />
              )}
            </div>
            <div className="flex-1 min-w-0 pr-6">
              <p className="text-sm font-heading font-bold">{item.title}</p>
              <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{item.subtitle}</p>
              {item.link && (
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1.5 mt-2 px-4 py-1.5 rounded-full bg-primary text-primary-foreground text-xs font-medium hover:opacity-90 transition-opacity"
                >
                  Acessar <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        {items.length > 1 && (
          <div className="flex items-center justify-center gap-3 mt-3">
            <button
              onClick={() => setCurrent((current - 1 + items.length) % items.length)}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex gap-1.5">
              {items.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className={`h-1.5 rounded-full transition-all ${
                    i === current ? `w-4 ${colors.accent}` : 'w-1.5 bg-muted-foreground/30'
                  }`}
                />
              ))}
            </div>
            <button
              onClick={() => setCurrent((current + 1) % items.length)}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
