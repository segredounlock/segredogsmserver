import { useLocation } from 'react-router-dom';
import { useLanguage } from '@/i18n/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { NavLink } from '@/components/NavLink';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Package,
  Smartphone,
  Users,
  Server,
  BarChart3,
  Settings,
  ArrowLeft,
  LogOut,
  ChevronUp,
  Key,
  ShoppingCart,
  MessageSquare,
  HelpCircle,
  Wallet,
  Shield,
  Activity,
  Globe,
  Megaphone,
  CreditCard,
  Bell,
  Bot,
  AppWindow,
  Store,
  Ticket,
  FileText,
  Crown,
  Heart,
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  SidebarHeader,
  useSidebar,
} from '@/components/ui/sidebar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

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
  'text-sky-400': 'rgba(56,189,248,0.5)',
  'text-rose-400': 'rgba(251,113,133,0.5)',
  'text-violet-400': 'rgba(167,139,250,0.5)',
  'text-lime-400': 'rgba(163,230,53,0.5)',
  'text-teal-400': 'rgba(45,212,191,0.5)',
  'text-indigo-400': 'rgba(129,140,248,0.5)',
  'text-fuchsia-400': 'rgba(232,121,249,0.5)',
};

interface MenuItem {
  title: string;
  url: string;
  icon: typeof LayoutDashboard;
  color: string;
}

export function AdminSidebar() {
  const { t } = useLanguage();
  const { user, signOut } = useAuth();
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const location = useLocation();

  const principalItems: MenuItem[] = [
    { title: 'Dashboard', url: '/admin', icon: LayoutDashboard, color: 'text-red-500' },
    { title: 'Produtos', url: '/admin/services', icon: Smartphone, color: 'text-blue-400' },
    { title: 'Pedidos', url: '/admin/orders', icon: ShoppingCart, color: 'text-amber-400' },
  ];

  const usuariosItems: MenuItem[] = [
    { title: 'Usuários', url: '/admin/customers', icon: Users, color: 'text-purple-400' },
    { title: 'CRM & Fidelidade', url: '/admin/crm', icon: Crown, color: 'text-yellow-400' },
  ];

  const financeiroItems: MenuItem[] = [
    { title: 'Transações', url: '/admin/transacoes', icon: Wallet, color: 'text-emerald-400' },
    { title: 'Financeiro', url: '/admin/financeiro', icon: BarChart3, color: 'text-green-400' },
  ];

  const comunicacaoItems: MenuItem[] = [
    { title: 'Bate-Papo', url: '/admin/chat', icon: MessageSquare, color: 'text-cyan-400' },
    { title: 'Notificações', url: '/admin/notificacoes', icon: Bell, color: 'text-orange-400' },
    { title: 'Suporte', url: '/admin/support', icon: HelpCircle, color: 'text-pink-400' },
  ];

  const sistemaItems: MenuItem[] = [
    { title: 'Logs', url: '/admin/logs', icon: Activity, color: 'text-yellow-400' },
    { title: 'Menu do Bot', url: '/admin/bot-menu', icon: Bot, color: 'text-teal-400' },
    { title: 'Mini App', url: '/admin/mini-app', icon: AppWindow, color: 'text-indigo-400' },
  ];

  const integracoesItems: MenuItem[] = [
    { title: 'Gateways', url: '/admin/gateways', icon: CreditCard, color: 'text-rose-400' },
    { title: 'Mercado VIP', url: '/admin/mercado-vip', icon: Store, color: 'text-fuchsia-400' },
    { title: 'Cupons', url: '/admin/cupons', icon: Ticket, color: 'text-lime-400' },
  ];

  const configItems: MenuItem[] = [
    { title: 'Documentação', url: '/admin/docs', icon: FileText, color: 'text-sky-400' },
    { title: 'Configurações', url: '/admin/settings', icon: Settings, color: 'text-violet-400' },
  ];

  const isActive = (path: string) =>
    path === '/admin' ? location.pathname === '/admin' : location.pathname.startsWith(path);

  const initials = user?.user_metadata?.full_name
    ? user.user_metadata.full_name
        .split(' ')
        .map((n: string) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : user?.email?.slice(0, 2).toUpperCase() || 'A';

  const renderMenuGroup = (items: MenuItem[], startIndex: number) => (
    <SidebarMenu>
      {items.map((item, i) => {
        const active = isActive(item.url);
        const glow = glowMap[item.color] || 'rgba(148,163,184,0.3)';
        const idx = startIndex + i;
        return (
          <SidebarMenuItem key={item.url}>
            <SidebarMenuButton asChild isActive={active} tooltip={item.title}>
              <NavLink
                to={item.url}
                className={`transition-all duration-200 ${active
                  ? 'bg-gradient-to-r from-destructive/80 to-destructive/60 text-white shadow-[0_0_20px_-5px_rgba(239,68,68,0.4)]'
                  : 'text-sidebar-foreground hover:text-sidebar-primary-foreground hover:bg-sidebar-accent'
                }`}
                activeClassName=""
              >
                <motion.div
                  animate={{ y: [0, -3, 0] }}
                  transition={{ y: { duration: 1.5, repeat: Infinity, ease: 'easeInOut', delay: idx * 0.12 } }}
                  whileHover={{ scale: 1.2, rotate: [0, -10, 10, 0] }}
                  whileTap={{ scale: 0.9 }}
                  style={!active ? { filter: `drop-shadow(0 0 4px ${glow})` } : {}}
                >
                  <item.icon className={`h-4 w-4 ${active ? 'text-white' : item.color}`} />
                </motion.div>
                {!collapsed && (
                  <motion.span
                    whileHover={{ x: 4 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  >
                    {item.title}
                  </motion.span>
                )}
              </NavLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );

  const groups = [
    { label: 'Principal', items: principalItems, startIdx: 0 },
    { label: 'Usuários', items: usuariosItems, startIdx: 3 },
    { label: 'Financeiro', items: financeiroItems, startIdx: 5 },
    { label: 'Comunicação', items: comunicacaoItems, startIdx: 7 },
    { label: 'Sistema', items: sistemaItems, startIdx: 10 },
    { label: 'Integrações', items: integracoesItems, startIdx: 13 },
    { label: 'Configurações', items: configItems, startIdx: 16 },
  ];

  return (
    <Sidebar collapsible="offcanvas" className="border-r-0">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <motion.div
            whileHover={{ scale: 1.1 }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-destructive shadow-[0_0_20px_-5px_rgba(239,68,68,0.5)]"
          >
            <Globe className="h-5 w-5 text-destructive-foreground" />
          </motion.div>
          {!collapsed && (
            <span className="font-heading text-lg font-bold text-sidebar-primary-foreground tracking-tight">
              ADMIN <span className="text-xs font-normal opacity-60">Panel</span>
            </span>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Voltar ao painel">
                  <NavLink
                    to="/"
                    className="text-sidebar-foreground hover:text-sidebar-primary-foreground hover:bg-sidebar-accent"
                    activeClassName=""
                  >
                    <motion.div whileHover={{ x: -3 }} transition={{ type: 'spring', stiffness: 300 }}>
                      <ArrowLeft className="h-4 w-4" />
                    </motion.div>
                    {!collapsed && <span>Voltar ao Painel</span>}
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {groups.map((group) => (
          <SidebarGroup key={group.label}>
            {!collapsed && (
              <SidebarGroupLabel className="text-sidebar-foreground/50 text-[10px] uppercase tracking-widest">
                {group.label}
              </SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              {renderMenuGroup(group.items, group.startIdx)}
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton className="text-sidebar-foreground hover:text-sidebar-primary-foreground hover:bg-sidebar-accent h-auto py-2">
                  <Avatar className="h-7 w-7 ring-1 ring-destructive/30">
                    <AvatarFallback className="bg-gradient-to-br from-destructive to-destructive/70 text-white text-xs font-bold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  {!collapsed && (
                    <div className="flex flex-1 items-center justify-between">
                      <span className="text-sm truncate max-w-[120px]">
                        {user?.user_metadata?.full_name || user?.email || 'Admin'}
                      </span>
                      <ChevronUp className="h-4 w-4 opacity-50" />
                    </div>
                  )}
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" className="w-56">
                <DropdownMenuItem onClick={signOut} className="gap-2 text-destructive">
                  <LogOut className="h-4 w-4" />
                  {t('nav.logout')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
