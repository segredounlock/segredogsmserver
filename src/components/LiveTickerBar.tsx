import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Radio, ShoppingCart, Trophy, Zap } from 'lucide-react';

interface TickerItem {
  id: number;
  type: 'purchase' | 'achievement' | 'level_up' | 'streak';
  username: string;
  message: string;
}

const tickerIcons = {
  purchase: { icon: ShoppingCart, color: 'text-success' },
  achievement: { icon: Trophy, color: 'text-warning' },
  level_up: { icon: Zap, color: 'text-purple-400' },
  streak: { icon: Zap, color: 'text-stat-orange' },
};

// Demo ticker data
const demoTickers: TickerItem[] = [
  { id: 1, type: 'purchase', username: 'Carlos M.', message: 'comprou Samsung Galaxy S24 Unlock' },
  { id: 2, type: 'purchase', username: 'Ana P.', message: 'comprou iPhone 15 Pro iCloud Remove' },
  { id: 3, type: 'achievement', username: 'Pedro S.', message: 'completou 50 pedidos! 🏆' },
  { id: 4, type: 'purchase', username: 'Maria L.', message: 'comprou Motorola Network Unlock' },
  { id: 5, type: 'level_up', username: 'João R.', message: 'subiu para nível Ouro ⚡' },
  { id: 6, type: 'purchase', username: 'Lucas F.', message: 'comprou LG Unlock Code' },
  { id: 7, type: 'streak', username: 'Bruna K.', message: 'está em sequência de 7 dias 🔥' },
  { id: 8, type: 'purchase', username: 'Rafael D.', message: 'comprou Huawei FRP Bypass' },
];

export const LiveTickerBar = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % demoTickers.length);
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  const current = demoTickers[currentIndex];
  const { icon: Icon, color } = tickerIcons[current.type];

  return (
    <div className="bg-card/50 backdrop-blur border-b border-border/50">
      <div className="flex items-center gap-2 px-4 py-2">
        <Radio className="w-3 h-3 text-success animate-pulse shrink-0" />
        <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider shrink-0">AO VIVO</span>
        <div className="h-3 w-px bg-border mx-1 shrink-0" />
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id + '-' + currentIndex}
            initial={{ y: 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -14, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="flex items-center gap-1.5 min-w-0"
          >
            <Icon className={`w-3 h-3 shrink-0 ${color}`} />
            <span className="text-xs truncate">
              <span className="font-medium">{current.username}</span>{' '}
              <span className="text-muted-foreground">{current.message}</span>
            </span>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
