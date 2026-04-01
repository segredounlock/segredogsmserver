import { SidebarProvider, SidebarTrigger, useSidebar } from '@/components/ui/sidebar';
import { AdminSidebar } from '@/components/AdminSidebar';
import { NotificationBell } from '@/components/NotificationBell';
import { ThemeToggle } from '@/components/ThemeToggle';
import { LanguageToggle } from '@/components/LanguageToggle';
import { useAuth } from '@/hooks/useAuth';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useRef, useCallback, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getGreeting, formatFullDateBR, formatTimeBR } from '@/lib/brazil-time';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Smartphone,
  ShoppingCart,
  Users,
  MessageSquare,
  HelpCircle,
  CreditCard,
  Settings,
  Megaphone,
  X,
  MoreHorizontal,
  Wallet,
  BarChart3,
  Activity,
  Bell,
  Bot,
  AppWindow,
  Store,
  Ticket,
  FileText,
  Crown,
  Shield,
  Globe,
  ChevronLeft,
} from 'lucide-react';

const SidebarHoverWrapper = () => {
  const { setOpen } = useSidebar();
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();

  const handleEnter = useCallback(() => {
    clearTimeout(timeoutRef.current);
    setOpen(true);
  }, [setOpen]);

  const handleLeave = useCallback(() => {
    timeoutRef.current = setTimeout(() => setOpen(false), 300);
  }, [setOpen]);

  return (
    <div onMouseEnter={handleEnter} onMouseLeave={handleLeave}>
      <AdminSidebar />
    </div>
  );
};

// Admin bottom tab bar items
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

const adminMoreTabs: AdminTab[] = [
  { label: 'CRM & Fidelidade', icon: Crown, url: '/admin/crm', color: 'text-yellow-400' },
  { label: 'Transações', icon: Wallet, url: '/admin/transacoes', color: 'text-emerald-400' },
  { label: 'Financeiro', icon: BarChart3, url: '/admin/financeiro', color: 'text-green-400' },
  { label: 'Bate-Papo', icon: MessageSquare, url: '/admin/chat', color: 'text-cyan-400' },
  { label: 'Notificações', icon: Bell, url: '/admin/notificacoes', color: 'text-orange-400' },
  { label: 'Suporte', icon: HelpCircle, url: '/admin/support', color: 'text-pink-400' },
  { label: 'Logs', icon: Activity, url: '/admin/logs', color: 'text-yellow-400' },
  { label: 'Menu do Bot', icon: Bot, url: '/admin/bot-menu', color: 'text-teal-400' },
  { label: 'Mini App', icon: AppWindow, url: '/admin/mini-app', color: 'text-indigo-400' },
  { label: 'Gateways', icon: CreditCard, url: '/admin/gateways', color: 'text-rose-400' },
  { label: 'Mercado VIP', icon: Store, url: '/admin/mercado-vip', color: 'text-fuchsia-400' },
  { label: 'Cupons', icon: Ticket, url: '/admin/cupons', color: 'text-lime-400' },
  { label: 'Configurações', icon: Settings, url: '/admin/settings', color: 'text-violet-400' },
];

// Quick action grid for mobile admin header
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

const glowMap: Record<string, string> = {
  'text-red-500': 'rgba(239,68,68,0.5)',
  'text-blue-400': 'rgba(96,165,250,0.5)',
  'text-amber-400': 'rgba(251,191,36,0.5)',
  'text-emerald-400': 'rgba(16,185,129,0.5)',
  'text-purple-400': 'rgba(139,92,246,0.5)',
  'text-cyan-400': 'rgba(34,211,238,0.5)',
  'text-orange-400': 'rgba(251,146,60,0.5)',
  'text-yellow-400': 'rgba(250,204,21,0.5)',
  'text-pink-400': 'rgba(244,114,182,0.5)',
  'text-green-400': 'rgba(74,222,128,0.5)',
  'text-teal-400': 'rgba(45,212,191,0.5)',
  'text-indigo-400': 'rgba(129,140,248,0.5)',
  'text-rose-400': 'rgba(251,113,133,0.5)',
  'text-fuchsia-400': 'rgba(232,121,249,0.5)',
  'text-lime-400': 'rgba(163,230,53,0.5)',
  'text-violet-400': 'rgba(167,139,250,0.5)',
};

const AdminBottomTabBar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [moreOpen, setMoreOpen] = useState(false);

  const isActive = (url: string) =>
    url === '/admin' ? location.pathname === '/admin' : location.pathname.startsWith(url);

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
              <span className="text-base font-heading font-bold">Mais opções</span>
              <button
                onClick={() => setMoreOpen(false)}
                className="h-9 w-9 rounded-full bg-muted/50 flex items-center justify-center"
              >
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 pb-20">
              {adminMoreTabs.map((tab, i) => {
                const active = isActive(tab.url);
                const glow = glowMap[tab.color] || 'rgba(148,163,184,0.3)';
                return (
                  <motion.button
                    key={tab.url}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                    onClick={() => { navigate(tab.url); setMoreOpen(false); }}
                    className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-colors ${
                      active ? 'bg-muted/60' : 'hover:bg-muted/30'
                    }`}
                  >
                    <div className="shrink-0" style={{ filter: `drop-shadow(0 0 6px ${glow})` }}>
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

      <div className="fixed bottom-0 left-0 right-0 z-40 md:hidden safe-area-bottom">
        <div className="relative">
          <div className="absolute inset-0 bg-card/90 backdrop-blur-xl border-t border-border" />
          <div className="relative flex items-center justify-around px-2 py-2">
            {adminMainTabs.map((tab, i) => {
              const active = isActive(tab.url);
              const glow = glowMap[tab.color] || 'rgba(148,163,184,0.3)';
              return (
                <button
                  key={tab.url}
                  onClick={() => navigate(tab.url)}
                  className="relative flex flex-col items-center gap-0.5 px-3 py-1 tap-highlight-transparent"
                >
                  {active && (
                    <motion.div
                      layoutId="admin-tab-indicator"
                      className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full bg-red-500"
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

const AdminContent = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const displayName = user?.user_metadata?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || 'Admin';

  const initials = user?.user_metadata?.full_name
    ? user.user_metadata.full_name
        .split(' ')
        .map((n: string) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : user?.email?.slice(0, 2).toUpperCase() || 'A';

  const getGreeting = () => {
    const now = new Date();
    const brHour = parseInt(now.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', hour: 'numeric', hour12: false }));
    if (brHour < 5) return { text: 'Boa madrugada', emoji: '🌙' };
    if (brHour < 12) return { text: 'Bom dia', emoji: '☀️' };
    if (brHour < 18) return { text: 'Boa tarde', emoji: '🌤️' };
    return { text: 'Boa noite', emoji: '🌙' };
  };

  const greeting = getGreeting();

  const now = new Date();
  const dateStr = now.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo', weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const timeStr = now.toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo' });

  return (
    <div className="flex-1 flex flex-col min-w-0 max-w-full overflow-hidden">
      {/* Desktop header */}
      <header className="sticky top-0 z-40 hidden md:flex h-14 items-center gap-4 border-b bg-background/80 backdrop-blur-md px-4">
        <SidebarTrigger className="-ml-1" />
        <button onClick={() => navigate('/')} className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors">
          <ChevronLeft className="h-4 w-4" />
          <Badge variant="destructive" className="text-[10px] font-mono">ADMIN</Badge>
        </button>
        <div className="flex-1" />
        <div className="flex items-center gap-1">
          <LanguageToggle />
          <ThemeToggle />
          <NotificationBell />
          <Avatar className="h-8 w-8 ml-1 ring-1 ring-red-500/30">
            <AvatarFallback className="bg-gradient-to-br from-red-600 to-red-800 text-white text-xs">
              {initials}
            </AvatarFallback>
          </Avatar>
        </div>
      </header>

      {/* Mobile header */}
      <header className="sticky top-0 z-40 md:hidden bg-card/95 backdrop-blur-xl border-b border-border/50" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
        <div className="flex items-center gap-3 px-4 py-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-600 shadow-[0_0_15px_-3px_rgba(239,68,68,0.5)]">
            <Globe className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Painel</p>
            <p className="text-sm font-heading font-bold">Administrador</p>
          </div>
          <NotificationBell />
          <Avatar className="h-9 w-9 ring-2 ring-red-500/30">
            <AvatarFallback className="bg-gradient-to-br from-red-600 to-red-800 text-white text-xs font-bold">
              {initials}
            </AvatarFallback>
          </Avatar>
        </div>
      </header>

      {/* Page content */}
      <main className="flex-1 p-3 md:p-6 pb-20 md:pb-6 overflow-x-hidden">
        {/* Mobile greeting + quick actions (only on admin dashboard) */}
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

            {/* Quick action grid */}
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
  );
};

export const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <SidebarProvider defaultOpen={false}>
      <div className="min-h-screen flex w-full admin-theme">
        <SidebarHoverWrapper />
        <AdminContent>{children}</AdminContent>
      </div>
    </SidebarProvider>
  );
};
