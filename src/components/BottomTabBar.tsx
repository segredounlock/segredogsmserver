import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import {
  LayoutDashboard,
  Package,
  Wallet,
  Smartphone,
  MoreHorizontal,
  History,
  LifeBuoy,
  X,
} from 'lucide-react';

const glowMap: Record<string, string> = {
  'text-red-500': 'rgba(239,68,68,0.5)',
  'text-blue-500': 'rgba(59,130,246,0.5)',
  'text-emerald-500': 'rgba(16,185,129,0.5)',
  'text-amber-500': 'rgba(245,158,11,0.5)',
  'text-purple-500': 'rgba(168,85,247,0.5)',
  'text-cyan-500': 'rgba(6,182,212,0.5)',
};

interface Tab {
  label: string;
  icon: typeof LayoutDashboard;
  url: string;
  color: string;
  highlight?: boolean;
}

const mainTabs: Tab[] = [
  { label: 'Início', icon: LayoutDashboard, url: '/', color: 'text-red-500' },
  { label: 'Loja', icon: Smartphone, url: '/services', color: 'text-blue-500' },
  { label: 'Saldo', icon: Wallet, url: '/balance', color: 'text-emerald-500', highlight: true },
  { label: 'Pedidos', icon: Package, url: '/orders', color: 'text-amber-500' },
];

const moreTabs: Tab[] = [
  { label: 'Histórico', icon: History, url: '/transactions', color: 'text-purple-500' },
  { label: 'Suporte', icon: LifeBuoy, url: '/support', color: 'text-cyan-500' },
];

export const BottomTabBar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [moreOpen, setMoreOpen] = useState(false);

  if (!user) return null;
  // Hide on admin
  if (location.pathname.startsWith('/admin')) return null;

  const isActive = (url: string) =>
    url === '/' ? location.pathname === '/' : location.pathname.startsWith(url);

  return (
    <>
      {/* More menu overlay */}
      <AnimatePresence>
        {moreOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
              onClick={() => setMoreOpen(false)}
            />
            <motion.div
              initial={{ y: 200, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 200, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="fixed bottom-16 left-0 right-0 z-50 mx-4 rounded-xl border bg-card/95 backdrop-blur-xl p-4 md:hidden safe-area-bottom"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-heading font-semibold">Mais opções</span>
                <button onClick={() => setMoreOpen(false)}>
                  <X className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {moreTabs.map((tab, i) => {
                  const glow = glowMap[tab.color] || 'rgba(148,163,184,0.3)';
                  return (
                    <motion.button
                      key={tab.url}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                      onClick={() => { navigate(tab.url); setMoreOpen(false); }}
                      className="flex flex-col items-center gap-1.5 p-3 rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <motion.div
                        animate={{ y: [0, -3, 0] }}
                        transition={{ y: { duration: 1.5, repeat: Infinity, ease: 'easeInOut', delay: i * 0.15 } }}
                        style={{ filter: `drop-shadow(0 0 4px ${glow})` }}
                      >
                        <tab.icon className={`h-5 w-5 ${tab.color}`} />
                      </motion.div>
                      <span className="text-[10px] font-medium">{tab.label}</span>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Tab bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 md:hidden safe-area-bottom">
        <div className="relative">
          <div className="absolute inset-0 bg-card/90 backdrop-blur-xl border-t border-border" />
          <div className="relative flex items-center justify-around px-2 py-2">
            {mainTabs.map((tab, i) => {
              const active = isActive(tab.url);
              const glow = glowMap[tab.color] || 'rgba(148,163,184,0.3)';
              return (
                <button
                  key={tab.url}
                  onClick={() => navigate(tab.url)}
                  className={`relative flex flex-col items-center gap-0.5 px-3 py-1 tap-highlight-transparent ${
                    tab.highlight ? 'bg-emerald-500/10 rounded-xl border border-emerald-500/20' : ''
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="tab-indicator"
                      className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full"
                      style={{ backgroundColor: glow.replace('0.5)', '1)') }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  )}
                  <motion.div
                    animate={{ y: [0, -3, 0] }}
                    transition={{ y: { duration: 1.5, repeat: Infinity, ease: 'easeInOut', delay: i * 0.15 } }}
                    style={!active ? { filter: `drop-shadow(0 0 4px ${glow})` } : {}}
                  >
                    <tab.icon className={`h-5 w-5 ${active ? tab.color : 'text-muted-foreground'}`} />
                  </motion.div>
                  <span className={`text-[10px] font-medium ${active ? tab.color : 'text-muted-foreground'}`}>
                    {tab.label}
                  </span>
                </button>
              );
            })}
            {/* More button */}
            <button
              onClick={() => setMoreOpen(!moreOpen)}
              className="flex flex-col items-center gap-0.5 px-3 py-1 tap-highlight-transparent"
            >
              <MoreHorizontal className="h-5 w-5 text-muted-foreground" />
              <span className="text-[10px] font-medium text-muted-foreground">Mais</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
