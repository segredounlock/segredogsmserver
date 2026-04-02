import { useState, useRef, useCallback, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '@/i18n/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Smartphone, Package, ShieldCheck, PlusCircle, LogOut, Wallet,
  LifeBuoy, History, User, Moon, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { ProfileAvatar } from '@/components/ProfileAvatar';
import { FloatingMenuIcon } from '@/components/FloatingMenuIcon';
import { getUserInitials, getDisplayName } from '@/lib/user-utils';
import { supabase } from '@/integrations/supabase/client';

interface MenuItem {
  titleKey: string;
  url: string;
  icon: typeof LayoutDashboard;
  color: string;
}

export function AppSidebar() {
  const { t } = useLanguage();
  const { user, isAdmin, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(true);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();

  const handleEnter = useCallback(() => {
    clearTimeout(timeoutRef.current);
    setCollapsed(false);
  }, []);

  const handleLeave = useCallback(() => {
    timeoutRef.current = setTimeout(() => setCollapsed(true), 300);
  }, []);

  const mainItems: MenuItem[] = [
    { titleKey: 'sidebar.dashboard', url: '/', icon: LayoutDashboard, color: 'text-red-500' },
    { titleKey: 'sidebar.services', url: '/services', icon: Smartphone, color: 'text-blue-400' },
    { titleKey: 'sidebar.orders', url: '/orders', icon: Package, color: 'text-amber-400' },
  ];

  const financeItems: MenuItem[] = [
    { titleKey: 'sidebar.balance', url: '/balance', icon: Wallet, color: 'text-emerald-400' },
    { titleKey: 'sidebar.history', url: '/transactions', icon: History, color: 'text-purple-400' },
  ];

  const accountItems: MenuItem[] = [
    { titleKey: 'sidebar.profile', url: '/profile', icon: User, color: 'text-pink-400' },
    { titleKey: 'sidebar.support', url: '/support', icon: LifeBuoy, color: 'text-cyan-400' },
  ];

  const isActive = (path: string) => path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);
  const initials = getUserInitials(user);
  const displayName = getDisplayName(user);

  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!user?.id) return;
    supabase.from('profiles').select('avatar_url').eq('user_id', user.id).maybeSingle()
      .then(({ data }) => { if (data?.avatar_url) setAvatarUrl(data.avatar_url); });
  }, [user?.id]);

  const renderSection = (label: string, items: MenuItem[], startIndex: number) => (
    <div className="space-y-1">
      {!collapsed && (
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground/50 px-3 mb-1">{label}</p>
      )}
      {items.map((item, i) => {
        const active = isActive(item.url);
        const idx = startIndex + i;
        const title = t(item.titleKey as any);
        return (
          <button
            key={item.url}
            onClick={() => navigate(item.url)}
            title={collapsed ? title : item.titleKey}
            className={`w-full flex items-center ${collapsed ? 'justify-center' : ''} gap-3
              ${collapsed ? 'px-2 py-2.5' : 'px-3 py-2.5'}
              rounded-lg text-left text-sm font-medium transition-all
              ${active ? 'nav-item-active' : 'text-muted-foreground hover:text-foreground hover:bg-muted/40'}`}
          >
            <FloatingMenuIcon icon={item.icon} color={item.color} isActive={active} index={idx} />
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
              >
                {title}
              </motion.span>
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <div
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      className={`hidden md:flex md:flex-col md:sticky top-0 left-0 h-screen z-30
        border-r border-border bg-card/95 backdrop-blur-xl overflow-y-auto overflow-x-hidden
        transition-all duration-300 shrink-0
        ${collapsed ? 'w-[72px]' : 'w-[280px]'}`}
    >
      <div className="flex flex-col flex-1 py-4 px-2 space-y-4">
        {/* Gradient glow */}
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />

        {/* Header */}
        <div className={`relative flex items-center ${collapsed ? 'justify-center' : 'justify-between px-2'}`}>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col"
            >
              <span className="font-heading text-lg font-bold tracking-tight shimmer-letters">SEGREDO</span>
              <span className="text-[10px] uppercase tracking-widest text-muted-foreground">GSM Server</span>
            </motion.div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={`flex items-center justify-center rounded-full border border-border/50
              hover:bg-muted/50 transition-all ${collapsed ? 'h-9 w-9' : 'h-7 w-7'}`}
          >
            {collapsed ? <ChevronRight className="h-4 w-4 text-muted-foreground" /> : <ChevronLeft className="h-4 w-4 text-muted-foreground" />}
          </button>
        </div>

        {/* User card — expanded */}
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-xl p-3 space-y-2 rgb-border"
          >
            <div className="flex items-center gap-2">
              <Avatar className="h-9 w-9 shrink-0 ring-2 ring-primary/30">
                <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-white text-xs font-bold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-bold truncate">{displayName}</span>
                <span className="text-[10px] text-muted-foreground truncate">{user?.email || 'user@email.com'}</span>
              </div>
            </div>
            <div className="rounded-lg bg-muted/30 px-3 py-1.5">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{t('sidebar.yourBalance')}</span>
              <p className="text-lg font-bold text-emerald-400 font-mono">R$ 125,50</p>
            </div>
          </motion.div>
        )}

        {/* User card — collapsed */}
        {collapsed && (
          <div className="flex flex-col items-center gap-2">
            <Avatar className="h-9 w-9 ring-2 ring-primary/30">
              <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-white text-xs font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <span className="text-[10px] font-mono font-bold text-emerald-400">R$ 125</span>
          </div>
        )}

        {/* Nav sections */}
        <nav className="flex-1 space-y-4 overflow-y-auto">
          {renderSection(t('sidebar.main'), mainItems, 0)}
          {renderSection(t('sidebar.financial'), financeItems, 3)}
          {renderSection(t('sidebar.account'), accountItems, 5)}

          {/* New order */}
          <div className="space-y-1">
            <button
              onClick={() => navigate('/services')}
              title={collapsed ? t('sidebar.newOrder') : ''}
              className={`w-full flex items-center ${collapsed ? 'justify-center' : ''} gap-3
                ${collapsed ? 'px-2 py-2.5' : 'px-3 py-2.5'}
                rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-all`}
            >
              <FloatingMenuIcon icon={PlusCircle} color="text-emerald-400" isActive={false} index={7} />
              {!collapsed && <span>{t('sidebar.newOrder')}</span>}
            </button>
          </div>
        </nav>

        {/* Admin link */}
        {isAdmin && (
          <button
            onClick={() => navigate('/admin')}
            className={`flex items-center ${collapsed ? 'justify-center' : ''} gap-2 w-full px-3 py-2.5 rounded-lg
              bg-destructive/15 text-destructive hover:bg-destructive/25 transition-all border border-destructive/20 font-medium text-sm`}
          >
            <FloatingMenuIcon icon={ShieldCheck} color="text-red-500" isActive={false} index={8} />
            {!collapsed && <span>{t('sidebar.adminPanel')}</span>}
          </button>
        )}

        {/* Footer */}
        <div className="space-y-2 pt-2 border-t border-border/50">
          <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between px-1'}`}>
            {!collapsed && <span className="text-sm text-muted-foreground">{t('sidebar.theme')}</span>}
            <button className="p-1.5 rounded-lg hover:bg-muted/50 transition-colors">
              <Moon className="h-4 w-4 text-emerald-400" />
            </button>
          </div>
          <button
            onClick={signOut}
            className={`w-full flex items-center ${collapsed ? 'justify-center' : ''} gap-2 py-2.5 rounded-xl
              border border-destructive/30 text-destructive hover:bg-destructive/10 transition-colors text-sm font-medium
              ${collapsed ? 'px-2' : 'justify-center'}`}
          >
            <LogOut className="h-4 w-4" />
            {!collapsed && t('sidebar.signOut')}
          </button>
        </div>
      </div>
    </div>
  );
}
