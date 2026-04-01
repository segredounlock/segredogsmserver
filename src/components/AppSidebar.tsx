import { useLocation } from 'react-router-dom';
import { useLanguage } from '@/i18n/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { NavLink } from '@/components/NavLink';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Smartphone,
  Package,
  ShieldCheck,
  PlusCircle,
  LogOut,
  ChevronUp,
  Wallet,
  LifeBuoy,
  History,
  User,
  Moon,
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
import { getUserInitials, getDisplayName } from '@/lib/user-utils';

interface MenuItem {
  title: string;
  url: string;
  icon: typeof LayoutDashboard;
  color: string;
}

const mainItems: MenuItem[] = [
  { title: 'Dashboard', url: '/', icon: LayoutDashboard, color: 'text-red-500' },
  { title: 'Serviços', url: '/services', icon: Smartphone, color: 'text-blue-400' },
  { title: 'Pedidos', url: '/orders', icon: Package, color: 'text-amber-400' },
];

const financeItems: MenuItem[] = [
  { title: 'Saldo', url: '/balance', icon: Wallet, color: 'text-emerald-400' },
  { title: 'Histórico', url: '/transactions', icon: History, color: 'text-purple-400' },
];

const accountItems: MenuItem[] = [
  { title: 'Perfil', url: '/profile', icon: User, color: 'text-pink-400' },
  { title: 'Suporte', url: '/support', icon: LifeBuoy, color: 'text-cyan-400' },
];

export function AppSidebar() {
  const { t } = useLanguage();
  const { user, isAdmin, signOut } = useAuth();
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const location = useLocation();

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const initials = getUserInitials(user);
  const displayName = getDisplayName(user);

  const renderMenuGroup = (items: MenuItem[], startIndex: number) => (
    <SidebarMenu>
      {items.map((item, i) => {
        const active = isActive(item.url);
        const glow = getGlow(item.color);
        const idx = startIndex + i;
        return (
          <SidebarMenuItem key={item.url}>
            <SidebarMenuButton
              asChild
              isActive={active}
              tooltip={item.title}
            >
              <NavLink
                to={item.url}
                className={`transition-all duration-200 ${active
                  ? 'bg-gradient-to-r from-primary to-primary/80 text-white shadow-glow'
                  : 'text-sidebar-foreground hover:text-sidebar-primary-foreground hover:bg-sidebar-accent'
                }`}
                activeClassName=""
              >
                {/* Floating icon with glow */}
                <motion.div
                  animate={{ y: [0, -3, 0] }}
                  transition={{ y: { duration: 1.5, repeat: Infinity, ease: 'easeInOut', delay: idx * 0.15 } }}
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

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <SidebarHeader className={collapsed ? 'flex items-center justify-center py-4 px-0' : 'p-4'}>
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3'}`}>
          <motion.div
            whileHover={{ scale: 1.1 }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary shadow-glow"
          >
            <Smartphone className="h-5 w-5 text-white" />
          </motion.div>
          {!collapsed && (
            <span className="font-heading text-lg font-bold text-sidebar-primary-foreground tracking-tight">
              SEGREDO <span className="text-xs font-normal opacity-60">GSM</span>
            </span>
          )}
        </div>
        {!collapsed && (
          <div className="mt-3 rounded-xl border border-red-500/20 bg-red-500/5 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-sidebar-primary-foreground">{displayName}</span>
              <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30">
                Cliente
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
                  {user?.email || 'user@email.com'}
                </span>
              </div>
            </div>
            <div className="rounded-lg bg-sidebar-accent/30 px-3 py-1.5">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Seu Saldo</span>
              <p className="text-lg font-bold text-emerald-400 font-mono">R$ 125,50</p>
            </div>
          </div>
        )}
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          {!collapsed && <SidebarGroupLabel className="text-sidebar-foreground/50 text-[10px] uppercase tracking-widest">Principal</SidebarGroupLabel>}
          <SidebarGroupContent>
            {renderMenuGroup(mainItems, 0)}
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          {!collapsed && <SidebarGroupLabel className="text-sidebar-foreground/50 text-[10px] uppercase tracking-widest">Financeiro</SidebarGroupLabel>}
          <SidebarGroupContent>
            {renderMenuGroup(financeItems, 3)}
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          {!collapsed && <SidebarGroupLabel className="text-sidebar-foreground/50 text-[10px] uppercase tracking-widest">Ajuda</SidebarGroupLabel>}
          <SidebarGroupContent>
            {renderMenuGroup(supportItems, 5)}
          </SidebarGroupContent>
        </SidebarGroup>

        {/* New Order action */}
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Novo Pedido">
                  <NavLink
                    to="/services"
                    className="text-sidebar-foreground hover:text-sidebar-primary-foreground hover:bg-sidebar-accent"
                    activeClassName=""
                  >
                    <motion.div
                      animate={{ y: [0, -2, 0] }}
                      transition={{ y: { duration: 2, repeat: Infinity, ease: 'easeInOut' } }}
                      style={{ filter: 'drop-shadow(0 0 4px rgba(16,185,129,0.5))' }}
                    >
                      <PlusCircle className="h-5 w-5 text-emerald-400" />
                    </motion.div>
                    {!collapsed && <span>Novo Pedido</span>}
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Admin button */}
      {isAdmin && (
        <div className="px-3 mb-2">
          <NavLink
            to="/admin"
            className="flex items-center gap-2 w-full px-3 py-2.5 rounded-lg bg-destructive/15 text-destructive hover:bg-destructive/25 transition-all border border-destructive/20 font-medium text-sm"
            activeClassName="bg-destructive/25"
          >
            <motion.div
              animate={{ y: [0, -2, 0] }}
              transition={{ y: { duration: 1.5, repeat: Infinity, ease: 'easeInOut' } }}
              style={{ filter: 'drop-shadow(0 0 4px rgba(239,68,68,0.5))' }}
            >
              <ShieldCheck className="h-5 w-5" />
            </motion.div>
            {!collapsed && <span>Painel Administrativo</span>}
          </NavLink>
        </div>
      )}

      <SidebarFooter className="p-3 space-y-2">
        {!collapsed && (
          <>
            <div className="flex items-center justify-between">
              <span className="text-sm text-sidebar-foreground">Tema</span>
              <div className="flex items-center gap-2">
                <div className="w-10 h-5 rounded-full bg-emerald-500/30 flex items-center justify-end px-0.5">
                  <div className="h-4 w-4 rounded-full bg-sidebar-accent flex items-center justify-center">
                    <Moon className="h-2.5 w-2.5 text-emerald-400" />
                  </div>
                </div>
              </div>
            </div>
            <button
              onClick={signOut}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-destructive/30 text-destructive hover:bg-destructive/10 transition-colors text-sm font-medium"
            >
              <LogOut className="h-4 w-4" />
              Sair
            </button>
          </>
        )}
        {collapsed && (
          <div className="flex flex-col items-center gap-2">
            <button className="p-1.5 rounded-lg hover:bg-sidebar-accent transition-colors">
              <Moon className="h-4 w-4 text-emerald-400" />
            </button>
            <button onClick={signOut} className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors">
              <LogOut className="h-4 w-4 text-destructive" />
            </button>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
