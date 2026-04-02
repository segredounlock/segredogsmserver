import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/i18n/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import {
  LayoutDashboard, Package, Wallet, Smartphone, X, History, LifeBuoy, Heart, Settings,
  Star, MoreHorizontal, ShieldCheck, User, LogOut,
} from 'lucide-react';
import { FloatingMenuIcon, FloatingGridIcon } from '@/components/FloatingMenuIcon';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { getDisplayName, getUserInitials } from '@/lib/user-utils';
import { getGlowSolid } from '@/lib/glow-utils';

interface Tab {
  labelKey: string;
  icon: typeof LayoutDashboard;
  url: string;
  color: string;
  elevated?: boolean;
}

export const BottomTabBar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAdmin, signOut } = useAuth();
  const { t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);

  const displayName = getDisplayName(user);
  const initials = getUserInitials(user);

  const mainTabs: Tab[] = [
    { labelKey: 'tab.home', icon: LayoutDashboard, url: '/', color: 'text-red-500' },
    { labelKey: 'tab.store', icon: Smartphone, url: '/services', color: 'text-blue-400' },
    { labelKey: 'tab.balance', icon: Wallet, url: '/balance', color: 'text-emerald-400', elevated: true },
    { labelKey: 'tab.orders', icon: Package, url: '/orders', color: 'text-amber-400' },
  ];

  const gridItems: Tab[] = [
    { labelKey: 'tab.home', icon: LayoutDashboard, url: '/', color: 'text-red-500' },
    { labelKey: 'tab.store', icon: Smartphone, url: '/services', color: 'text-blue-400' },
    { labelKey: 'tab.balance', icon: Wallet, url: '/balance', color: 'text-emerald-400' },
    { labelKey: 'tab.orders', icon: Package, url: '/orders', color: 'text-amber-400' },
    { labelKey: 'tab.history', icon: History, url: '/transactions', color: 'text-purple-400' },
    { labelKey: 'sidebar.profile', icon: User, url: '/profile', color: 'text-pink-400' },
    { labelKey: 'tab.support', icon: LifeBuoy, url: '/support', color: 'text-cyan-400' },
    { labelKey: 'tab.favorites', icon: Heart, url: '/favorites', color: 'text-pink-500' },
    { labelKey: 'tab.settings', icon: Settings, url: '/settings', color: 'text-orange-400' },
  ];

  const allGridItems = isAdmin
    ? [...gridItems, { labelKey: 'tab.adminPanel', icon: ShieldCheck, url: '/admin', color: 'text-red-500' }]
    : gridItems;

  if (!user) return null;
  if (location.pathname.startsWith('/admin')) return null;

  const isActive = (url: string) => url === '/' ? location.pathname === '/' : location.pathname.startsWith(url);

  const handleNav = (url: string) => {
    navigate(url);
    setMenuOpen(false);
  };

  return (
    <>
      {/* Bottom Sheet Grid */}
      <AnimatePresence>
        {menuOpen && (
          <>
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm md:hidden"
              onClick={() => setMenuOpen(false)}
            />

            {/* Sheet */}
            <motion.div
              initial={{ opacity: 0, y: '100%' }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: '100%' }}
              transition={{ type: 'spring', stiffness: 400, damping: 35 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-card rounded-t-3xl border-t border-border/50 md:hidden max-h-[85vh] overflow-y-auto"
            >
              {/* Drag handle */}
              <div className="flex justify-center py-2">
                <div className="w-10 h-1 rounded-full bg-muted-foreground/30" />
              </div>

              {/* Header */}
              <div className="flex items-center justify-between px-5 pb-3">
                <p className="text-base font-heading font-bold">Menu</p>
                <button
                  onClick={() => setMenuOpen(false)}
                  className="w-8 h-8 rounded-full bg-destructive/10 flex items-center justify-center text-destructive"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* User card */}
              <div className="mx-4 mb-4 glass-card rounded-xl p-3">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10 ring-2 ring-primary/30">
                    <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-white text-sm font-bold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold truncate">{displayName}</p>
                    <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-lg font-bold text-emerald-400 font-mono">R$ 125,50</p>
                  </div>
                </div>
              </div>

              {/* Grid 3 colunas */}
              <div className="grid grid-cols-3 gap-2 px-4 pb-8">
                {allGridItems.map((item, index) => {
                  const active = isActive(item.url);
                  return (
                    <button
                      key={item.url}
                      onClick={() => handleNav(item.url)}
                      className={`flex flex-col items-center justify-center gap-2 py-4 px-2 rounded-xl
                        active:scale-95 transition-all
                        ${active
                          ? 'bg-primary/15 text-primary border border-primary/25 shadow-[0_0_12px_hsl(var(--primary)/0.1)]'
                          : 'bg-muted/30 text-foreground hover:bg-muted/50'
                        }`}
                    >
                      <FloatingGridIcon icon={item.icon} color={item.color} isActive={active} index={index} />
                      <span className={`text-xs font-medium ${active ? 'text-primary' : 'text-muted-foreground'}`}>
                        {t(item.labelKey as any)}
                      </span>
                    </button>
                  );
                {allGridItems.map((item, index) => {
                  const active = isActive(item.url);
                  return (
                    <button
                      key={item.url}
                      onClick={() => handleNav(item.url)}
                      className={`flex flex-col items-center justify-center gap-2 py-4 px-2 rounded-xl
                        active:scale-95 transition-all
                        ${active
                          ? 'bg-primary/15 text-primary border border-primary/25 shadow-[0_0_12px_hsl(var(--primary)/0.1)]'
                          : 'bg-muted/30 text-foreground hover:bg-muted/50'
                        }`}
                    >
                      <FloatingGridIcon icon={item.icon} color={item.color} isActive={active} index={index} />
                      <span className={`text-xs font-medium ${active ? 'text-primary' : 'text-muted-foreground'}`}>
                        {t(item.labelKey as any)}
                      </span>
                    </button>
                  );
                })}

                {/* Logout button */}
                <button
                  onClick={() => { setMenuOpen(false); signOut(); }}
                  className="flex flex-col items-center justify-center gap-2 py-4 px-2 rounded-xl
                    active:scale-95 transition-all bg-destructive/10 text-destructive hover:bg-destructive/20 border border-destructive/20"
                >
                  <LogOut className="h-6 w-6" />
                  <span className="text-xs font-medium">{t('nav.logout')}</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Bottom Nav Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 md:hidden safe-area-bottom">
        <div className="relative">
          <div className="absolute inset-0 bg-card/90 backdrop-blur-xl border-t border-border" />
          <div className="relative flex items-center justify-around px-2 py-2">
            {mainTabs.map((tab, i) => {
              const active = isActive(tab.url);

              // Elevated central item
              if (tab.elevated) {
                return (
                  <motion.button
                    key={tab.url}
                    onClick={() => navigate(tab.url)}
                    className="flex flex-col items-center justify-center relative -mt-6 z-10 flex-1"
                    whileTap={{ scale: 0.9 }}
                  >
                    {/* Snake border circle */}
                    <div className="relative w-14 h-14">
                      <svg className="absolute inset-0 w-14 h-14 animate-[spin_8s_linear_infinite]" viewBox="0 0 56 56">
                        <circle cx="28" cy="28" r="26" fill="none" stroke="hsl(var(--primary))" strokeWidth="2" strokeDasharray="6 4" opacity="0.4" />
                      </svg>
                      <svg className="absolute inset-0 w-14 h-14 animate-[spin_12s_linear_infinite_reverse]" viewBox="0 0 56 56">
                        <circle cx="28" cy="28" r="22" fill="none" stroke="hsl(var(--primary))" strokeWidth="1.5" strokeDasharray="4 6" opacity="0.25" />
                      </svg>
                      <div className={`absolute inset-2 rounded-full flex items-center justify-center
                        ${active ? 'bg-primary shadow-glow' : 'bg-primary/20 border border-primary/30'}`}>
                        <tab.icon className={`h-6 w-6 ${active ? 'text-primary-foreground' : tab.color}`} />
                      </div>
                    </div>
                    <span className={`text-[10px] font-bold mt-0.5 ${active ? 'text-primary' : tab.color}`}>
                      {t(tab.labelKey as any)}
                    </span>
                  </motion.button>
                );
              }

              // Normal items
              return (
                <motion.button
                  key={tab.url}
                  onClick={() => navigate(tab.url)}
                  className={`flex flex-col items-center justify-center gap-0.5 flex-1 h-full tap-highlight-transparent
                    ${active ? '' : 'opacity-50'}`}
                  whileTap={{ scale: 0.9 }}
                >
                  <FloatingMenuIcon icon={tab.icon} color={tab.color} isActive={active} index={i} size="h-5 w-5" />
                  <span className={`text-[10px] font-medium ${active ? tab.color : 'text-muted-foreground'}`}>
                    {t(tab.labelKey as any)}
                  </span>
                  {active && (
                    <motion.div
                      layoutId="nav-dot"
                      className="w-1 h-1 rounded-full mt-0.5"
                      style={{ backgroundColor: getGlowSolid(tab.color) }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  )}
                </motion.button>
              );
            })}

            {/* More button */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex flex-col items-center justify-center gap-0.5 flex-1 h-full opacity-50 tap-highlight-transparent"
            >
              {menuOpen ? <X className="h-5 w-5 text-muted-foreground" /> : <MoreHorizontal className="h-5 w-5 text-muted-foreground" />}
              <span className="text-[10px] font-medium text-muted-foreground">{t('tab.more')}</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
