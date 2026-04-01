import { useLocation } from 'react-router-dom';
import { useLanguage } from '@/i18n/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { NavLink } from '@/components/NavLink';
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

// Each menu item gets its own icon color like GG Store
const iconColors: Record<string, string> = {
  '/': 'text-red-500',
  '/services': 'text-blue-400',
  '/orders': 'text-amber-400',
  '/balance': 'text-emerald-400',
  '/transactions': 'text-purple-400',
  '/support': 'text-cyan-400',
  '/admin': 'text-red-500',
};

export function AppSidebar() {
  const { t } = useLanguage();
  const { user, isAdmin, signOut } = useAuth();
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const location = useLocation();

  const mainItems = [
    { title: 'Dashboard', url: '/', icon: LayoutDashboard },
    { title: t('nav.services'), url: '/services', icon: Smartphone },
    { title: t('nav.orders'), url: '/orders', icon: Package },
  ];

  const financeItems = [
    { title: 'Saldo', url: '/balance', icon: Wallet },
    { title: 'Histórico', url: '/transactions', icon: History },
  ];

  const supportItems = [
    { title: 'Suporte', url: '/support', icon: LifeBuoy },
  ];

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const initials = user?.user_metadata?.full_name
    ? user.user_metadata.full_name
        .split(' ')
        .map((n: string) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : user?.email?.slice(0, 2).toUpperCase() || 'U';

  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';

  const renderMenuGroup = (items: typeof mainItems) => (
    <SidebarMenu>
      {items.map((item) => {
        const active = isActive(item.url);
        const color = iconColors[item.url] || 'text-sidebar-foreground';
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
                <item.icon className={`h-4 w-4 ${active ? 'text-white' : color}`} />
                {!collapsed && <span>{item.title}</span>}
              </NavLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary shadow-glow">
            <Smartphone className="h-5 w-5 text-white" />
          </div>
          {!collapsed && (
            <span className="font-heading text-lg font-bold text-sidebar-primary-foreground tracking-tight">
              PANEL <span className="text-xs font-normal opacity-60">2.0</span>
            </span>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          {!collapsed && <SidebarGroupLabel className="text-sidebar-foreground/50 text-[10px] uppercase tracking-widest">Principal</SidebarGroupLabel>}
          <SidebarGroupContent>
            {renderMenuGroup(mainItems)}
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          {!collapsed && <SidebarGroupLabel className="text-sidebar-foreground/50 text-[10px] uppercase tracking-widest">Financeiro</SidebarGroupLabel>}
          <SidebarGroupContent>
            {renderMenuGroup(financeItems)}
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          {!collapsed && <SidebarGroupLabel className="text-sidebar-foreground/50 text-[10px] uppercase tracking-widest">Ajuda</SidebarGroupLabel>}
          <SidebarGroupContent>
            {renderMenuGroup(supportItems)}
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Novo Pedido - action button */}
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
                    <PlusCircle className="h-4 w-4 text-emerald-400" />
                    {!collapsed && <span>Novo Pedido</span>}
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Admin button - styled like GG Store red button */}
      {isAdmin && (
        <div className="px-3 mb-2">
          <NavLink
            to="/admin"
            className="flex items-center gap-2 w-full px-3 py-2.5 rounded-lg bg-destructive/15 text-destructive hover:bg-destructive/25 transition-all border border-destructive/20 font-medium text-sm"
            activeClassName="bg-destructive/25"
          >
            <ShieldCheck className="h-4 w-4" />
            {!collapsed && <span>Painel Admin</span>}
          </NavLink>
        </div>
      )}

      <SidebarFooter className="p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton className="text-sidebar-foreground hover:text-sidebar-primary-foreground hover:bg-sidebar-accent h-auto py-2">
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarFallback className="bg-primary text-white text-xs font-bold">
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
                      <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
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
