import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, MessageCircle, X } from 'lucide-react';

interface Banner {
  id: string;
  icon: typeof AlertTriangle;
  title: string;
  message: string;
  borderColor: string;
  accentBar: string;
  bgGlow: string;
  iconColor: string;
}

const banners: Banner[] = [
  {
    id: 'maintenance-info',
    icon: AlertTriangle,
    title: 'Manutenção Programada',
    message: 'Alguns serviços Samsung podem ter atraso nas próximas 2h. Pedimos desculpas!',
    borderColor: 'border-warning/30',
    accentBar: 'bg-gradient-to-r from-warning to-warning/50',
    bgGlow: 'bg-warning/5',
    iconColor: 'text-warning',
  },
  {
    id: 'support-info',
    icon: MessageCircle,
    title: 'Suporte 24/7',
    message: 'Precisa de ajuda? Nosso suporte está disponível via chat ou ticket a qualquer momento.',
    borderColor: 'border-sky-400/30',
    accentBar: 'bg-gradient-to-r from-sky-400 to-sky-400/50',
    bgGlow: 'bg-sky-400/5',
    iconColor: 'text-sky-400',
  },
];

export const WelcomeBanners = () => {
  const [dismissed, setDismissed] = useState<Set<string>>(() => {
    const stored = sessionStorage.getItem('dismissed-banners');
    return stored ? new Set(JSON.parse(stored)) : new Set();
  });

  const dismiss = (id: string) => {
    const next = new Set(dismissed);
    next.add(id);
    setDismissed(next);
    sessionStorage.setItem('dismissed-banners', JSON.stringify([...next]));
  };

  const visible = banners.filter(b => !dismissed.has(b.id));
  if (visible.length === 0) return null;

  return (
    <div className="space-y-2">
      <AnimatePresence>
        {visible.map(b => (
          <motion.div
            key={b.id}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            transition={{ duration: 0.3 }}
            className={`relative overflow-hidden rounded-lg border ${b.borderColor} bg-card`}
          >
            <div className={`absolute top-0 left-0 right-0 h-0.5 ${b.accentBar}`} />
            <div className={`absolute inset-0 ${b.bgGlow}`} />
            <div className="relative flex items-start gap-3 p-3">
              <b.icon className={`h-5 w-5 shrink-0 mt-0.5 ${b.iconColor}`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{b.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{b.message}</p>
              </div>
              <button onClick={() => dismiss(b.id)} className="shrink-0 text-muted-foreground hover:text-foreground transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
