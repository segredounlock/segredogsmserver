import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import {
  LayoutDashboard,
  Package,
  Wallet,
  Smartphone,
  X,
  History,
  LifeBuoy,
  Heart,
  Settings,
  Star,
  MoreHorizontal,
  ShieldCheck,
} from 'lucide-react';

const glowMap: Record<string, string> = {
  'text-red-500': 'rgba(239,68,68,0.5)',
  'text-blue-500': 'rgba(59,130,246,0.5)',
  'text-emerald-500': 'rgba(16,185,129,0.5)',
  'text-amber-500': 'rgba(245,158,11,0.5)',
  'text-purple-500': 'rgba(168,85,247,0.5)',
  'text-cyan-500': 'rgba(6,182,212,0.5)',
  'text-pink-500': 'rgba(236,72,153,0.5)',
  'text-yellow-500': 'rgba(234,179,8,0.5)',
  'text-orange-500': 'rgba(249,115,22,0.5)',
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
  { label: 'Favoritos', icon: Heart, url: '/favorites', color: 'text-pink-500' },
  { label: 'Pontos', icon: Star, url: '/points', color: 'text-yellow-500' },
  { label: 'Configurações', icon: Settings, url: '/settings', color: 'text-orange-500' },
];

export const BottomTabBar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const [moreOpen, setMoreOpen] = useState(false);

  const allMoreTabs = isAdmin
    ? [...moreTabs, { label: 'Painel Admin', icon: ShieldCheck, url: '/admin', color: 'text-red-500' }]
    : moreTabs;

  if (!user) return null;
  if (location.pathname.startsWith('/admin')) return null;

  const isActive = (url: string) =>
    url === '/' ? location.pathname === '/' : location.pathname.startsWith(url);

  return (
    <>
      {/* Full-screen "Mais" menu */}
      <AnimatePresence>
        {moreOpen && (
          <motion.div
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ type: 'spring', stiffness: 400, damping: 35 }}
            className="fixed inset-0 z-50 bg-background backdrop-blur-xl md:hidden flex flex-col"
          >
            {/* Close button */}
            <div className="flex items-center justify-between px-5 pt-4 pb-2">
              <span className="text-base font-heading font-bold">Mais opções</span>
              <button
                onClick={() => setMoreOpen(false)}
                className="h-9 w-9 rounded-full bg-muted/50 flex items-center justify-center"
              >
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>

            {/* Menu items list */}
            <div className="flex-1 overflow-y-auto px-3 pb-20">
              {allMoreTabs.map((tab, i) => {
                const active = isActive(tab.url);
                const glow = glowMap[tab.color] || 'rgba(148,163,184,0.3)';
                return (
                  <motion.button
                    key={tab.url}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    onClick={() => { navigate(tab.url); setMoreOpen(false); }}
                    className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-colors ${
                      active ? 'bg-muted/60' : 'hover:bg-muted/30'
                    }`}
                  >
                    <div
                      className="shrink-0"
                      style={{ filter: `drop-shadow(0 0 6px ${glow})` }}
                    >
                      <tab.icon className={`h-5 w-5 ${tab.color}`} />
                    </div>
                    <span className={`text-sm font-medium ${active ? 'text-foreground' : 'text-muted-foreground'}`}>
                      {tab.label}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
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
              {moreOpen ? (
                <X className="h-5 w-5 text-muted-foreground" />
              ) : (
                <MoreHorizontal className="h-5 w-5 text-muted-foreground" />
              )}
              <span className="text-[10px] font-medium text-muted-foreground">Mais</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
