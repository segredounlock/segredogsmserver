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
  User,
  PieChart,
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

import { getGlow } from '@/lib/glow-utils';
import { getUserInitials } from '@/lib/user-utils';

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
    { title: 'API & Conexões', url: '/admin/api-settings', icon: Key, color: 'text-orange-400' },
    { title: 'Logs', url: '/admin/logs', icon: Activity, color: 'text-yellow-400' },
    { title: 'Segurança', url: '/admin/security', icon: Shield, color: 'text-red-400' },
    { title: 'Menu do Bot', url: '/admin/bot-menu', icon: Bot, color: 'text-teal-400' },
    { title: 'Mini App', url: '/admin/mini-app', icon: AppWindow, color: 'text-indigo-400' },
  ];

  const integracoesItems: MenuItem[] = [
    { title: 'Gateways', url: '/admin/gateways', icon: CreditCard, color: 'text-rose-400' },
    { title: 'Mercado VIP', url: '/admin/mercado-vip', icon: Store, color: 'text-fuchsia-400' },
    { title: 'Cupons', url: '/admin/cupons', icon: Ticket, color: 'text-lime-400' },
  ];

  const configItems: MenuItem[] = [
    { title: 'Relatórios', url: '/admin/reports', icon: PieChart, color: 'text-blue-300' },
    { title: 'Banners', url: '/admin/banners', icon: Megaphone, color: 'text-pink-300' },
    { title: 'Minha Conta', url: '/admin/account', icon: User, color: 'text-gray-400' },
    { title: 'Documentação', url: '/admin/docs', icon: FileText, color: 'text-sky-400' },
    { title: 'Configurações', url: '/admin/settings', icon: Settings, color: 'text-violet-400' },
  ];

  const isActive = (path: string) =>
    path === '/admin' ? location.pathname === '/admin' : location.pathname.startsWith(path);

  const initials = getUserInitials(user, 'A');

  const renderMenuGroup = (items: MenuItem[], startIndex: number) => (
    <SidebarMenu>
      {items.map((item, i) => {
        const active = isActive(item.url);
        const glow = getGlow(item.color);
        const idx = startIndex + i;
        return (
          <SidebarMenuItem key={item.url}>
            <SidebarMenuButton asChild isActive={active} tooltip={item.title}>
              <NavLink
                to={item.url}
                className={`transition-all duration-200 ${active
                  ? 'bg-gradient-to-r from-primary to-primary/80 text-white shadow-glow'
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
                  <item.icon className={`h-5 w-5 ${active ? 'text-white' : item.color}`} />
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
    { label: 'Integrações', items: integracoesItems, startIdx: 15 },
    { label: 'Configurações', items: configItems, startIdx: 18 },
  ];

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <SidebarHeader className={collapsed ? 'flex items-center justify-center py-4 px-0' : 'p-4'}>
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3'}`}>
          <motion.div
            whileHover={{ scale: 1.1 }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary shadow-glow"
          >
            <Globe className="h-5 w-5 text-white" />
          </motion.div>
          {!collapsed && (
            <span className="font-heading text-lg font-bold text-sidebar-primary-foreground tracking-tight">
              SEGREDO <span className="text-xs font-normal opacity-60">ADMIN</span>
            </span>
          )}
        </div>
        {!collapsed && (
          <div className="mt-3 rounded-xl border border-red-500/20 bg-red-500/5 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-sidebar-primary-foreground">
                {user?.user_metadata?.full_name || 'Admin'}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30">
                Admin
              </span>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-sidebar-accent/50 p-2">
              <Avatar className="h-8 w-8 shrink-0 ring-2 ring-red-500/30">
                <AvatarFallback className="bg-gradient-to-br from-destructive to-destructive/70 text-white text-xs font-bold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-medium text-sidebar-primary-foreground flex items-center gap-1">
                  SEGREDO <span className="text-amber-400">★</span>
                </span>
                <span className="text-[10px] text-muted-foreground truncate">
                  {user?.email || 'admin@email.com'}
                </span>
              </div>
            </div>
          </div>
        )}
      </SidebarHeader>

      <SidebarContent>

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
        {!collapsed && (
          <div className="mb-2 rounded-xl border border-red-500/20 bg-red-500/5 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-sidebar-primary-foreground">
                {user?.user_metadata?.full_name || 'Admin'}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30">
                Admin
              </span>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-sidebar-accent/50 p-2">
              <Avatar className="h-8 w-8 shrink-0 ring-2 ring-red-500/30">
                <AvatarFallback className="bg-gradient-to-br from-destructive to-destructive/70 text-white text-xs font-bold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-medium text-sidebar-primary-foreground flex items-center gap-1">
                  SEGREDO <span className="text-amber-400">★</span>
                </span>
                <span className="text-[10px] text-muted-foreground truncate">
                  {user?.email || 'admin@email.com'}
                </span>
              </div>
            </div>
          </div>
        )}
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton className="text-sidebar-foreground hover:text-sidebar-primary-foreground hover:bg-sidebar-accent h-auto py-2">
                  {collapsed && (
                    <Avatar className="h-7 w-7 ring-1 ring-destructive/30">
                      <AvatarFallback className="bg-gradient-to-br from-destructive to-destructive/70 text-white text-xs font-bold">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  {!collapsed && (
                    <>
                      <LogOut className="h-4 w-4 text-destructive" />
                      <span className="text-sm text-destructive">{t('nav.logout')}</span>
                    </>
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
