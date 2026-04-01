import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Trophy, Zap, Radio } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';

interface TickerItem {
  id: number;
  type: 'purchase' | 'achievement' | 'level_up' | 'streak';
  username: string;
  messageKey?: string;
  messageArgs?: string;
}

const tickerIcons = {
  purchase: { icon: ShoppingCart, color: 'text-emerald-400' },
  achievement: { icon: Trophy, color: 'text-yellow-400' },
  level_up: { icon: Zap, color: 'text-purple-400' },
  streak: { icon: Zap, color: 'text-orange-400' },
};

const demoTickersPtBR: TickerItem[] = [
  { id: 1, type: 'purchase', username: 'Carlos M.', messageArgs: 'Samsung Galaxy S24 Unlock — R$ 15.00' },
  { id: 2, type: 'purchase', username: 'Ana P.', messageArgs: 'iPhone 15 Pro iCloud Remove — R$ 45.00' },
  { id: 3, type: 'achievement', username: 'Pedro S.', messageKey: 'ticker.completed50' },
  { id: 4, type: 'purchase', username: 'Maria L.', messageArgs: 'Motorola Network Unlock — R$ 8.00' },
  { id: 5, type: 'level_up', username: 'João R.', messageKey: 'ticker.levelGold' },
  { id: 6, type: 'purchase', username: 'Lucas F.', messageArgs: 'LG Unlock Code — R$ 6.00' },
  { id: 7, type: 'streak', username: 'Bruna K.', messageKey: 'ticker.streak7' },
  { id: 8, type: 'purchase', username: 'Rafael D.', messageArgs: 'Huawei FRP Bypass — R$ 20.00' },
  { id: 9, type: 'purchase', username: 'Juliana M.', messageArgs: 'Nokia Network Unlock — R$ 5.00' },
  { id: 10, type: 'purchase', username: 'Thiago B.', messageArgs: 'OnePlus FRP Bypass — R$ 12.00' },
];

export const LiveTickerBar = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const { t } = useLanguage();

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % demoTickersPtBR.length);
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  const current = demoTickersPtBR[currentIndex];
  const { icon: Icon, color } = tickerIcons[current.type];

  const getMessage = () => {
    if (current.messageKey) return t(current.messageKey as any);
    if (current.messageArgs) return `${t('ticker.bought')} ${current.messageArgs}`;
    return '';
  };

  return (
    <div className="flex items-center gap-2 px-4 py-2">
      <Radio className="w-3 h-3 text-emerald-400 animate-pulse shrink-0" />
      <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider shrink-0">{t('ticker.live')}</span>
      <div className="h-3 w-px bg-border shrink-0" />
      <div className="flex-1 min-w-0 overflow-hidden h-5 relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id + '-' + currentIndex}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="flex items-center gap-1.5 absolute inset-0"
          >
            <Icon className={`w-3 h-3 shrink-0 ${color}`} />
            <span className="text-xs truncate">
              <span className="font-medium">{current.username}</span>{' '}
              <span className="text-muted-foreground">{getMessage()}</span>
            </span>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
