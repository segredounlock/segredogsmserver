import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/i18n/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import {
  LayoutDashboard, Package, Wallet, Smartphone, X, History, LifeBuoy, Heart, Settings, Star, MoreHorizontal, ShieldCheck,
} from 'lucide-react';
import { getGlow, getGlowSolid } from '@/lib/glow-utils';

interface Tab {
  labelKey: string;
  icon: typeof LayoutDashboard;
  url: string;
  color: string;
  highlight?: boolean;
}

export const BottomTabBar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const { t } = useLanguage();
  const [moreOpen, setMoreOpen] = useState(false);

  const mainTabs: Tab[] = [
    { labelKey: 'tab.home', icon: LayoutDashboard, url: '/', color: 'text-red-500' },
    { labelKey: 'tab.store', icon: Smartphone, url: '/services', color: 'text-blue-500' },
    { labelKey: 'tab.balance', icon: Wallet, url: '/balance', color: 'text-emerald-500', highlight: true },
    { labelKey: 'tab.orders', icon: Package, url: '/orders', color: 'text-amber-500' },
  ];

  const moreTabs: Tab[] = [
    { labelKey: 'tab.history', icon: History, url: '/transactions', color: 'text-purple-500' },
    { labelKey: 'tab.support', icon: LifeBuoy, url: '/support', color: 'text-cyan-500' },
    { labelKey: 'tab.favorites', icon: Heart, url: '/favorites', color: 'text-pink-500' },
    { labelKey: 'tab.points', icon: Star, url: '/points', color: 'text-yellow-500' },
    { labelKey: 'tab.settings', icon: Settings, url: '/settings', color: 'text-orange-500' },
  ];

  const allMoreTabs = isAdmin
    ? [...moreTabs, { labelKey: 'tab.adminPanel', icon: ShieldCheck, url: '/admin', color: 'text-red-500' }]
    : moreTabs;

  if (!user) return null;
  if (location.pathname.startsWith('/admin')) return null;

  const isActive = (url: string) => url === '/' ? location.pathname === '/' : location.pathname.startsWith(url);

  return (
    <>
      <AnimatePresence>
        {moreOpen && (
          <motion.div
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ type: 'spring', stiffness: 400, damping: 35 }}
            className="fixed inset-0 z-50 bg-background backdrop-blur-xl md:hidden flex flex-col"
          >
            <div className="flex items-center justify-between px-5 pt-4 pb-2">
              <span className="text-base font-heading font-bold">{t('tab.moreOptions')}</span>
              <button onClick={() => setMoreOpen(false)} className="h-9 w-9 rounded-full bg-muted/50 flex items-center justify-center">
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 pb-20">
              {allMoreTabs.map((tab, i) => {
                const active = isActive(tab.url);
                const glow = getGlow(tab.color);
                return (
                  <motion.button
                    key={tab.url}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    onClick={() => { navigate(tab.url); setMoreOpen(false); }}
                    className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-colors ${active ? 'bg-muted/60' : 'hover:bg-muted/30'}`}
                  >
                    <div className="shrink-0" style={{ filter: `drop-shadow(0 0 6px ${glow})` }}>
                      <tab.icon className={`h-5 w-5 ${tab.color}`} />
                    </div>
                    <span className={`text-sm font-medium ${active ? 'text-foreground' : 'text-muted-foreground'}`}>
                      {t(tab.labelKey as any)}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed bottom-0 left-0 right-0 z-40 md:hidden safe-area-bottom">
        <div className="relative">
          <div className="absolute inset-0 bg-card/90 backdrop-blur-xl border-t border-border" />
          <div className="relative flex items-center justify-around px-2 py-2">
            {mainTabs.map((tab, i) => {
              const active = isActive(tab.url);
              const glow = getGlow(tab.color);
              return (
                <button
                  key={tab.url}
                  onClick={() => navigate(tab.url)}
                  className={`relative flex flex-col items-center gap-0.5 px-3 py-1 tap-highlight-transparent ${tab.highlight ? 'bg-emerald-500/10 rounded-xl border border-emerald-500/20' : ''}`}
                >
                  {active && (
                    <motion.div
                      layoutId="tab-indicator"
                      className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full"
                      style={{ backgroundColor: getGlowSolid(tab.color) }}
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
                    {t(tab.labelKey as any)}
                  </span>
                </button>
              );
            })}
            <button onClick={() => setMoreOpen(!moreOpen)} className="flex flex-col items-center gap-0.5 px-3 py-1 tap-highlight-transparent">
              {moreOpen ? <X className="h-5 w-5 text-muted-foreground" /> : <MoreHorizontal className="h-5 w-5 text-muted-foreground" />}
              <span className="text-[10px] font-medium text-muted-foreground">{t('tab.more')}</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
