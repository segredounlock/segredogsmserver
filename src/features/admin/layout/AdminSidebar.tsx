import { useState, useRef, useCallback, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '@/shared/i18n/LanguageContext';
import { useAuth } from '@/features/auth';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Package, Smartphone, Users, BarChart3, Settings, LogOut, Key,
  ShoppingCart, MessageSquare, HelpCircle, Wallet, Shield, Activity, Globe, Megaphone,
  CreditCard, Bell, Bot, AppWindow, Store, Ticket, FileText, Crown, User, PieChart,
  Moon, ChevronLeft, ChevronRight, Clock,
} from 'lucide-react';
import { ProfileAvatar } from '@/shared/components/ProfileAvatar';
import { FloatingMenuIcon } from '@/shared/components/FloatingMenuIcon';
import { getUserInitials } from '@/shared/lib/user-utils';
import { supabase } from '@/integrations/supabase/client';

interface MenuItem {
  titleKey: string;
  url: string;
  icon: typeof LayoutDashboard;
  color: string;
}

export function AdminSidebar() {
  const { t } = useLanguage();
  const { user, signOut } = useAuth();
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

  const principalItems: MenuItem[] = [
    { titleKey: 'sidebar.dashboard', url: '/admin', icon: LayoutDashboard, color: 'text-red-500' },
    { titleKey: 'adminSidebar.products', url: '/admin/services', icon: Smartphone, color: 'text-blue-400' },
    { titleKey: 'sidebar.orders', url: '/admin/orders', icon: ShoppingCart, color: 'text-amber-400' },
  ];

  const usuariosItems: MenuItem[] = [
    { titleKey: 'adminSidebar.users', url: '/admin/customers', icon: Users, color: 'text-purple-400' },
    { titleKey: 'adminSidebar.crmLoyalty', url: '/admin/crm', icon: Crown, color: 'text-yellow-400' },
  ];

  const financeiroItems: MenuItem[] = [
    { titleKey: 'adminSidebar.transactions', url: '/admin/transacoes', icon: Wallet, color: 'text-emerald-400' },
    { titleKey: 'adminSidebar.financial', url: '/admin/financeiro', icon: BarChart3, color: 'text-green-400' },
  ];

  const comunicacaoItems: MenuItem[] = [
    { titleKey: 'adminSidebar.chat', url: '/admin/chat', icon: MessageSquare, color: 'text-cyan-400' },
    { titleKey: 'adminSidebar.notifications', url: '/admin/notificacoes', icon: Bell, color: 'text-orange-400' },
    { titleKey: 'tab.support', url: '/admin/support', icon: HelpCircle, color: 'text-pink-400' },
  ];

  const sistemaItems: MenuItem[] = [
    { titleKey: 'adminSidebar.apiConnections', url: '/admin/api-settings', icon: Key, color: 'text-orange-400' },
    { titleKey: 'adminSidebar.diagnostics', url: '/admin/diagnostics', icon: Activity, color: 'text-emerald-400' },
    { titleKey: 'adminSidebar.backups', url: '/admin/backups', icon: Package, color: 'text-sky-300' },
    { titleKey: 'adminSidebar.logs', url: '/admin/logs', icon: Activity, color: 'text-yellow-400' },
    { titleKey: 'adminSidebar.cronJobs', url: '/admin/cron-jobs', icon: Clock, color: 'text-cyan-400' },
    { titleKey: 'adminSidebar.security', url: '/admin/security', icon: Shield, color: 'text-red-400' },
    { titleKey: 'adminSidebar.botMenu', url: '/admin/bot-menu', icon: Bot, color: 'text-teal-400' },
    { titleKey: 'adminSidebar.miniApp', url: '/admin/mini-app', icon: AppWindow, color: 'text-indigo-400' },
    { titleKey: 'adminSidebar.aiAssistant', url: '/admin/ai-assistant', icon: Bot, color: 'text-violet-400' },
  ];

  const integracoesItems: MenuItem[] = [
    { titleKey: 'adminSidebar.gateways', url: '/admin/gateways', icon: CreditCard, color: 'text-rose-400' },
    { titleKey: 'adminSidebar.vipMarket', url: '/admin/mercado-vip', icon: Store, color: 'text-fuchsia-400' },
    { titleKey: 'adminSidebar.coupons', url: '/admin/cupons', icon: Ticket, color: 'text-lime-400' },
  ];

  const configItems: MenuItem[] = [
    { titleKey: 'adminSidebar.reports', url: '/admin/reports', icon: PieChart, color: 'text-blue-300' },
    { titleKey: 'adminSidebar.banners', url: '/admin/banners', icon: Megaphone, color: 'text-pink-300' },
    { titleKey: 'adminSidebar.myAccount', url: '/admin/account', icon: User, color: 'text-gray-400' },
    { titleKey: 'adminSidebar.documentation', url: '/admin/docs', icon: FileText, color: 'text-sky-400' },
    { titleKey: 'adminSidebar.settings', url: '/admin/settings', icon: Settings, color: 'text-violet-400' },
  ];

  const groups = [
    { labelKey: 'sidebar.main', items: principalItems, startIdx: 0 },
    { labelKey: 'adminSidebar.users', items: usuariosItems, startIdx: 3 },
    { labelKey: 'sidebar.financial', items: financeiroItems, startIdx: 5 },
    { labelKey: 'adminSidebar.communication', items: comunicacaoItems, startIdx: 7 },
    { labelKey: 'adminSidebar.system', items: sistemaItems, startIdx: 10 },
    { labelKey: 'adminSidebar.integrations', items: integracoesItems, startIdx: 15 },
    { labelKey: 'adminSidebar.config', items: configItems, startIdx: 18 },
  ];

  const isActive = (path: string) => path === '/admin' ? location.pathname === '/admin' : location.pathname.startsWith(path);
  const initials = getUserInitials(user, 'A');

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
            title={collapsed ? title : ''}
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
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-red-500/5 to-transparent pointer-events-none" />

        {/* Header */}
        <div className={`relative flex items-center ${collapsed ? 'justify-center' : 'justify-between px-2'}`}>
          {!collapsed && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col">
              <span className="font-heading text-lg font-bold tracking-tight shimmer-letters">SEGREDO</span>
              <span className="text-[10px] uppercase tracking-widest text-muted-foreground">ADMIN</span>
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
              <ProfileAvatar src={avatarUrl} fallback={initials} className="h-9 w-9 shrink-0 ring-2 ring-red-500/30" fallbackClassName="bg-gradient-to-br from-red-600 to-red-800 text-white text-xs font-bold" />
              <div className="flex flex-col min-w-0 flex-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-sm font-bold truncate">{user?.user_metadata?.full_name || 'Admin'}</span>
                  <span className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30 shrink-0 leading-none">
                    Admin
                  </span>
                </div>
                <span className="text-[10px] text-muted-foreground truncate">{user?.email || 'admin@email.com'}</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* User card — collapsed */}
        {collapsed && (
          <div className="flex flex-col items-center">
            <ProfileAvatar src={avatarUrl} fallback={initials} className="h-9 w-9 ring-2 ring-red-500/30" fallbackClassName="bg-gradient-to-br from-red-600 to-red-800 text-white text-xs font-bold" />
          </div>
        )}

        {/* Nav sections */}
        <nav className="flex-1 space-y-4 overflow-y-auto">
          {groups.map((group) => renderSection(t(group.labelKey as any), group.items, group.startIdx))}
        </nav>

        {/* Footer */}
        <div className="space-y-2 pt-2 border-t border-border/50">
          <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between px-1'}`}>
            {!collapsed && <span className="text-sm text-muted-foreground">{t('sidebar.theme')}</span>}
            <button className="p-1.5 rounded-lg hover:bg-muted/50 transition-colors">
              <Moon className="h-4 w-4 text-emerald-400" />
            </button>
          </div>
          <button
            onClick={() => signOut()}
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
