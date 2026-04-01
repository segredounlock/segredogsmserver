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
  ChevronDown,
  Wallet,
  LifeBuoy,
  History,
  User,
  Server,
  Wifi,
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
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  SidebarFooter,
  SidebarHeader,
  useSidebar,
} from '@/components/ui/sidebar';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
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

const financeItems: MenuItem[] = [
  { title: 'Saldo', url: '/balance', icon: Wallet, color: 'text-emerald-400' },
  { title: 'Histórico', url: '/transactions', icon: History, color: 'text-purple-400' },
];

const supportItems: MenuItem[] = [
  { title: 'Suporte', url: '/support', icon: LifeBuoy, color: 'text-cyan-400' },
];

export function AppSidebar() {
  const { t } = useLanguage();
  const { user, isAdmin, signOut } = useAuth();
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    const [pathname] = path.split('?');
    return location.pathname.startsWith(pathname);
  };

  const initials = getUserInitials(user);
  const displayName = getDisplayName(user);

  const renderIcon = (Icon: typeof LayoutDashboard, color: string, active: boolean, idx: number) => {
    const glow = getGlow(color);
    return (
      <motion.div
        animate={{ y: [0, -3, 0] }}
        transition={{ y: { duration: 1.5, repeat: Infinity, ease: 'easeInOut', delay: idx * 0.15 } }}
        whileHover={{ scale: 1.2, rotate: [0, -10, 10, 0] }}
        whileTap={{ scale: 0.9 }}
        style={!active ? { filter: `drop-shadow(0 0 4px ${glow})` } : {}}
      >
        <Icon className={`h-5 w-5 ${active ? 'text-white' : color}`} />
      </motion.div>
    );
  };

  const renderSimpleItem = (item: MenuItem, idx: number) => {
    const active = isActive(item.url);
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
            {renderIcon(item.icon, item.color, active, idx)}
            {!collapsed && (
              <motion.span whileHover={{ x: 4 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }}>
                {item.title}
              </motion.span>
            )}
          </NavLink>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  };

  const renderCollapsibleMenu = (
    label: string,
    Icon: typeof LayoutDashboard,
    color: string,
    subItems: MenuItem[],
    idx: number,
    parentPath: string,
  ) => {
    const parentActive = location.pathname.startsWith(parentPath);
    const glow = getGlow(color);

    return (
      <Collapsible defaultOpen={parentActive} className="group/collapsible">
        <SidebarMenuItem>
          <CollapsibleTrigger asChild>
            <SidebarMenuButton
              tooltip={label}
              className={`transition-all duration-200 ${parentActive
                ? 'text-primary font-medium'
                : 'text-sidebar-foreground hover:text-sidebar-primary-foreground hover:bg-sidebar-accent'
              }`}
            >
              {renderIcon(Icon, color, false, idx)}
              {!collapsed && (
                <>
                  <motion.span whileHover={{ x: 4 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }} className="flex-1">
                    {label}
                  </motion.span>
                  <ChevronDown className="h-3.5 w-3.5 opacity-50 transition-transform group-data-[state=open]/collapsible:rotate-180" />
                </>
              )}
            </SidebarMenuButton>
          </CollapsibleTrigger>
          {!collapsed && (
            <CollapsibleContent>
              <SidebarMenuSub>
                {subItems.map((sub) => {
                  const subActive = location.pathname + location.search === sub.url.replace('?', '?' );
                  return (
                    <SidebarMenuSubItem key={sub.url}>
                      <SidebarMenuSubButton asChild isActive={subActive}>
                        <NavLink
                          to={sub.url}
                          className="text-sidebar-foreground hover:text-sidebar-primary-foreground transition-colors text-xs"
                          activeClassName=""
                        >
                          <sub.icon className={`h-3.5 w-3.5 ${sub.color}`} />
                          <span>{sub.title}</span>
                        </NavLink>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  );
                })}
              </SidebarMenuSub>
            </CollapsibleContent>
          )}
        </SidebarMenuItem>
      </Collapsible>
    );
  };

  const renderMenuGroup = (items: MenuItem[], startIndex: number) => (
    <SidebarMenu>
      {items.map((item, i) => renderSimpleItem(item, startIndex + i))}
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
      </SidebarHeader>

      <SidebarContent>
        {/* Principal */}
        <SidebarGroup>
          {!collapsed && <SidebarGroupLabel className="text-sidebar-foreground/50 text-[10px] uppercase tracking-widest">Principal</SidebarGroupLabel>}
          <SidebarGroupContent>
            <SidebarMenu>
              {renderSimpleItem({ title: 'Dashboard', url: '/', icon: LayoutDashboard, color: 'text-red-500' }, 0)}
              {renderCollapsibleMenu('Serviços', Smartphone, 'text-blue-400', [
                { title: 'Serviço IMEI', url: '/services?type=imei', icon: Smartphone, color: 'text-blue-400' },
                { title: 'Serviço Servidor', url: '/services?type=server', icon: Server, color: 'text-indigo-400' },
                { title: 'Serviço Remoto', url: '/services?type=remote', icon: Wifi, color: 'text-cyan-400' },
              ], 1, '/services')}
              {renderCollapsibleMenu('Pedidos', Package, 'text-amber-400', [
                { title: 'Pedidos IMEI', url: '/orders?tab=imei', icon: Smartphone, color: 'text-amber-400' },
                { title: 'Pedidos Servidor', url: '/orders?tab=server', icon: Server, color: 'text-orange-400' },
                { title: 'Pedidos Remotos', url: '/orders?tab=remote', icon: Wifi, color: 'text-yellow-400' },
                { title: 'Histórico Avançado', url: '/orders?tab=all', icon: History, color: 'text-purple-400' },
              ], 2, '/orders')}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Financeiro */}
        <SidebarGroup>
          {!collapsed && <SidebarGroupLabel className="text-sidebar-foreground/50 text-[10px] uppercase tracking-widest">Financeiro</SidebarGroupLabel>}
          <SidebarGroupContent>
            {renderMenuGroup(financeItems, 3)}
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Ajuda */}
        <SidebarGroup>
          {!collapsed && <SidebarGroupLabel className="text-sidebar-foreground/50 text-[10px] uppercase tracking-widest">Ajuda</SidebarGroupLabel>}
          <SidebarGroupContent>
            {renderMenuGroup(supportItems, 5)}
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Novo Pedido com sub-menu */}
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {renderCollapsibleMenu('Novo Pedido', PlusCircle, 'text-emerald-400', [
                { title: 'Serviço IMEI', url: '/services?type=imei', icon: Smartphone, color: 'text-emerald-400' },
                { title: 'Serviço Servidor', url: '/services?type=server', icon: Server, color: 'text-emerald-400' },
                { title: 'Serviço Remoto', url: '/services?type=remote', icon: Wifi, color: 'text-emerald-400' },
              ], 6, '/place-order')}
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

      <SidebarFooter className="p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton className="text-sidebar-foreground hover:text-sidebar-primary-foreground hover:bg-sidebar-accent h-auto py-2">
                  <Avatar className="h-8 w-8 shrink-0 ring-1 ring-primary/20">
                    <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-white text-xs font-bold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  {!collapsed && (
                    <div className="flex flex-1 flex-col min-w-0">
                      <span className="text-sm font-medium truncate text-sidebar-primary-foreground">
                        {displayName}
                      </span>
                      <span className="text-[11px] text-emerald-400 font-mono">
                        R$ 125,50
                      </span>
                    </div>
                  )}
                  {!collapsed && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                      </span>
                      <ChevronUp className="h-4 w-4 opacity-50" />
                    </div>
                  )}
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" className="w-56">
                <DropdownMenuItem className="gap-2">
                  <User className="h-4 w-4" />
                  Perfil
                </DropdownMenuItem>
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
