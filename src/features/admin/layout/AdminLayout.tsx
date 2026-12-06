import { AdminSidebar } from './AdminSidebar';
import { NotificationBell } from '@/features/account';
import { ThemeToggle } from '@/shared/components/ThemeToggle';
import { LanguageToggle } from '@/shared/components/LanguageToggle';
import { useAuth } from '@/features/auth';
import { ProfileAvatar } from '@/shared/components/ProfileAvatar';
import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getGreeting, formatFullDateBR, formatTimeBR } from '@/shared/lib/brazil-time';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import {
  LayoutDashboard, Smartphone, ShoppingCart, Users, MessageSquare, HelpCircle,
  CreditCard, Settings, Megaphone, X, MoreHorizontal, Wallet, BarChart3, Activity,
  Bell, Bot, AppWindow, Store, Ticket, FileText, Crown, Shield, Key, PieChart, User,
  ArrowLeft, Stethoscope, Clock, LogOut,
  Archive,
} from 'lucide-react';
import { FloatingMenuIcon, FloatingGridIcon } from '@/shared/components/FloatingMenuIcon';
import { getDisplayName, getUserInitials } from '@/shared/lib/user-utils';
import { getGlowSolid } from '@/shared/lib/glow-utils';

interface AdminTab {
  label: string;
  icon: typeof LayoutDashboard;
  url: string;
  color: string;
}

const adminMainTabs: AdminTab[] = [
  { label: 'Início', icon: LayoutDashboard, url: '/admin', color: 'text-red-500' },
  { label: 'Produtos', icon: Smartphone, url: '/admin/services', color: 'text-blue-400' },
  { label: 'Pedidos', icon: ShoppingCart, url: '/admin/orders', color: 'text-amber-400' },
  { label: 'Usuários', icon: Users, url: '/admin/customers', color: 'text-purple-400' },
];

const adminGridItems: AdminTab[] = [
  { label: 'Início', icon: LayoutDashboard, url: '/admin', color: 'text-red-500' },
  { label: 'Produtos', icon: Smartphone, url: '/admin/services', color: 'text-blue-400' },
  { label: 'Pedidos', icon: ShoppingCart, url: '/admin/orders', color: 'text-amber-400' },
  { label: 'Usuários', icon: Users, url: '/admin/customers', color: 'text-purple-400' },
  { label: 'CRM', icon: Crown, url: '/admin/crm', color: 'text-yellow-400' },
  { label: 'Transações', icon: Wallet, url: '/admin/transacoes', color: 'text-emerald-400' },
  { label: 'Financeiro', icon: BarChart3, url: '/admin/financeiro', color: 'text-green-400' },
  { label: 'Chat', icon: MessageSquare, url: '/admin/chat', color: 'text-cyan-400' },
  { label: 'Notificações', icon: Bell, url: '/admin/notificacoes', color: 'text-orange-400' },
  { label: 'Suporte', icon: HelpCircle, url: '/admin/support', color: 'text-pink-400' },
  { label: 'API', icon: Key, url: '/admin/api-settings', color: 'text-orange-400' },
  { label: 'Diagnóstico', icon: Stethoscope, url: '/admin/diagnostics', color: 'text-emerald-400' },
  { label: 'Backup', icon: Archive, url: '/admin/backups', color: 'text-sky-300' },
  { label: 'Logs', icon: Activity, url: '/admin/logs', color: 'text-yellow-400' },
  { label: 'Cron Jobs', icon: Clock, url: '/admin/cron-jobs', color: 'text-cyan-400' },
  { label: 'Segurança', icon: Shield, url: '/admin/security', color: 'text-red-400' },
  { label: 'Bot Menu', icon: Bot, url: '/admin/bot-menu', color: 'text-teal-400' },
  { label: 'Mini App', icon: AppWindow, url: '/admin/mini-app', color: 'text-indigo-400' },
  { label: 'Gateways', icon: CreditCard, url: '/admin/gateways', color: 'text-rose-400' },
  { label: 'Mercado VIP', icon: Store, url: '/admin/mercado-vip', color: 'text-fuchsia-400' },
  { label: 'Cupons', icon: Ticket, url: '/admin/cupons', color: 'text-lime-400' },
  { label: 'Relatórios', icon: PieChart, url: '/admin/reports', color: 'text-blue-300' },
  { label: 'Banners', icon: Megaphone, url: '/admin/banners', color: 'text-pink-300' },
  { label: 'Conta', icon: User, url: '/admin/account', color: 'text-gray-400' },
  { label: 'Docs', icon: FileText, url: '/admin/docs', color: 'text-sky-400' },
  { label: 'Config', icon: Settings, url: '/admin/settings', color: 'text-violet-400' },
];

const quickActions: AdminTab[] = [
  { label: 'Produtos', icon: Smartphone, url: '/admin/services', color: 'text-blue-400' },
  { label: 'Pedidos', icon: ShoppingCart, url: '/admin/orders', color: 'text-amber-400' },
  { label: 'Usuários', icon: Users, url: '/admin/customers', color: 'text-purple-400' },
  { label: 'Chat', icon: MessageSquare, url: '/admin/chat', color: 'text-cyan-400' },
  { label: 'Broadcast', icon: Megaphone, url: '/admin/notificacoes', color: 'text-green-400' },
  { label: 'Suporte', icon: HelpCircle, url: '/admin/support', color: 'text-pink-400' },
  { label: 'Gateways', icon: CreditCard, url: '/admin/gateways', color: 'text-yellow-400' },
  { label: 'Config.', icon: Settings, url: '/admin/settings', color: 'text-violet-400' },
];

const AdminBottomTabBar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (url: string) =>
    url === '/admin' ? location.pathname === '/admin' : location.pathname.startsWith(url);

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
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm md:hidden"
              onClick={() => setMenuOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: '100%' }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: '100%' }}
              transition={{ type: 'spring', stiffness: 400, damping: 35 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-card rounded-t-3xl border-t border-border/50 md:hidden max-h-[85vh] overflow-y-auto"
            >
              <div className="flex justify-center py-2">
                <div className="w-10 h-1 rounded-full bg-muted-foreground/30" />
              </div>
              <div className="flex items-center justify-between px-5 pb-3">
                <p className="text-base font-heading font-bold">Admin Menu</p>
                <button onClick={() => setMenuOpen(false)} className="w-8 h-8 rounded-full bg-destructive/10 flex items-center justify-center text-destructive">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 px-4 pb-4">
                {adminGridItems.map((item, index) => {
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
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="px-4 pb-8">
                <button
                  onClick={async () => { setMenuOpen(false); await signOut(); }}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-destructive/30 bg-destructive/5 text-destructive font-medium text-sm hover:bg-destructive/10 active:scale-95 transition-all"
                >
                  <LogOut className="h-4 w-4" />
                  Sair da conta
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Bottom Nav */}
      <div className="fixed bottom-0 left-0 right-0 z-40 md:hidden safe-area-bottom">
        <div className="relative">
          <div className="absolute inset-0 bg-card/90 backdrop-blur-xl border-t border-border" />
          <div className="relative flex items-center justify-around px-2 py-2">
            {adminMainTabs.map((tab, i) => {
              const active = isActive(tab.url);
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
                    {tab.label}
                  </span>
                  {active && (
                    <motion.div
                      layoutId="admin-nav-dot"
                      className="w-1 h-1 rounded-full mt-0.5"
                      style={{ backgroundColor: getGlowSolid(tab.color) }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  )}
                </motion.button>
              );
            })}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex flex-col items-center justify-center gap-0.5 flex-1 h-full opacity-50 tap-highlight-transparent"
            >
              {menuOpen ? <X className="h-5 w-5 text-muted-foreground" /> : <MoreHorizontal className="h-5 w-5 text-muted-foreground" />}
              <span className="text-[10px] font-medium text-muted-foreground">Mais</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  const displayName = getDisplayName(user, 'Admin');
  const initials = getUserInitials(user, 'A');
  const greeting = getGreeting();
  const dateStr = formatFullDateBR();
  const timeStr = formatTimeBR();

  useEffect(() => {
    if (!user?.id) return;
    supabase.from('profiles').select('avatar_url').eq('user_id', user.id).maybeSingle()
      .then(({ data }) => { if (data?.avatar_url) setAvatarUrl(data.avatar_url); });
  }, [user?.id]);

  return (
    <div className="h-screen flex w-full overflow-hidden">
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0 max-w-full overflow-hidden">
        {/* Desktop header */}
        <header className="sticky top-0 z-40 hidden md:flex h-14 items-center gap-4 border-b bg-background/80 backdrop-blur-md px-4">
          <button onClick={() => navigate('/')} className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors opacity-60 hover:opacity-100">
            <ArrowLeft className="h-3 w-3" />
            <span>Cliente</span>
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-1">
            <LanguageToggle />
            <ThemeToggle />
            <NotificationBell />
            <button onClick={() => navigate('/admin/account')} aria-label="Minha conta">
              <ProfileAvatar
                src={avatarUrl}
                fallback={initials}
                className="h-8 w-8 ml-1 ring-1 ring-red-500/30 hover:ring-red-500/60 transition-all"
                fallbackClassName="bg-gradient-to-br from-red-600 to-red-800 text-white text-xs"
              />
            </button>
          </div>
        </header>

        {/* Mobile header */}
        <header className="sticky top-0 z-40 md:hidden bg-card/95 backdrop-blur-xl border-b border-border/50" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
          <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2 px-[16px] py-[12px]">
            <button onClick={() => navigate('/')} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted/50">
              <ArrowLeft className="h-4 w-4 text-muted-foreground" />
            </button>
            <div className="flex-col min-w-0 flex items-center justify-center my-0 mx-0 px-0 py-0 pb-0 pr-0 mb-0 mt-[5px]">
              <span className="font-heading text-base font-bold tracking-tight leading-none shimmer-letters px-0 mx-0 ml-[30px] my-0">SEGREDO</span>
              <span className="text-[9px] uppercase tracking-[0.2em] text-red-500 font-bold pl-0 pt-0 mx-[31px] px-px py-px pb-0 pr-0 mb-0 mr-0 ml-[30px] my-0 mt-0">GSM • ADMIN</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <NotificationBell />
              <button onClick={() => navigate('/admin/account')} aria-label="Minha conta">
                <ProfileAvatar
                  src={avatarUrl}
                  fallback={initials}
                  className="h-9 w-9 ring-2 ring-red-500/30 hover:ring-red-500/60 transition-all"
                  fallbackClassName="bg-gradient-to-br from-red-600 to-red-800 text-white text-xs font-bold"
                />
              </button>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-3 md:p-6 pb-20 md:pb-6 overflow-y-auto overflow-x-hidden">
          {location.pathname === '/admin' && (
            <div className="md:hidden space-y-4 mb-4">
              <div>
                <h1 className="font-heading text-xl font-bold">
                  {greeting.text}, <span className="text-red-500">{displayName}</span> {greeting.emoji}
                </h1>
                <p className="text-[11px] text-muted-foreground flex items-center gap-2 mt-0.5">
                  📅 {dateStr} • {timeStr}
                </p>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {quickActions.map((action, i) => (
                  <motion.button
                    key={action.url}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.04 }}
                    onClick={() => navigate(action.url)}
                    className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-card border border-border/50 hover:bg-muted/50 transition-colors"
                  >
                    <action.icon className={`h-5 w-5 ${action.color}`} />
                    <span className="text-[10px] font-medium text-muted-foreground">{action.label}</span>
                  </motion.button>
                ))}
              </div>
            </div>
          )}
          {children}
        </main>

        <AdminBottomTabBar />
      </div>
    </div>
  );
};
