import { useLocation } from 'react-router-dom';
import { useLanguage } from '@/i18n/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { NavLink } from '@/components/NavLink';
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
  FileText,
  Shield,
  Activity,
  Globe,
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

export function AdminSidebar() {
  const { t } = useLanguage();
  const { user, signOut } = useAuth();
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const location = useLocation();

  // GG Store-inspired menu structure
  const gestaoItems = [
    { title: 'Dashboard', url: '/admin', icon: LayoutDashboard },
    { title: 'Serviços / Loja', url: '/admin/services', icon: Smartphone },
    { title: 'Pedidos', url: '/admin/orders', icon: Package },
    { title: 'Pedidos Varejo', url: '/admin/retail-orders', icon: ShoppingCart },
  ];

  const crmItems = [
    { title: 'Clientes / CRM', url: '/admin/customers', icon: Users },
    { title: 'Financeiro', url: '/admin/financeiro', icon: Wallet },
  ];

  const suporteItems = [
    { title: 'Suporte / Tickets', url: '/admin/support', icon: MessageSquare },
  ];

  const sistemaItems = [
    { title: 'Relatórios', url: '/admin/reports', icon: BarChart3 },
    { title: 'Logs & Auditoria', url: '/admin/logs', icon: Activity },
  ];

  const configItems = [
    { title: 'Configurações', url: '/admin/settings', icon: Settings },
    { title: 'Config. API', url: '/admin/api-settings', icon: Key },
    { title: 'Conta API', url: '/admin/account', icon: Server },
    { title: 'Segurança', url: '/admin/security', icon: Shield },
    { title: 'Ajuda', url: '/admin/help', icon: HelpCircle },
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

  const renderMenuGroup = (items: typeof gestaoItems) => (
    <SidebarMenu>
      {items.map((item) => (
        <SidebarMenuItem key={item.url}>
          <SidebarMenuButton
            asChild
            isActive={isActive(item.url)}
            tooltip={item.title}
          >
            <NavLink
              to={item.url}
              className="text-sidebar-foreground hover:text-sidebar-primary-foreground hover:bg-sidebar-accent"
              activeClassName="bg-sidebar-primary text-sidebar-primary-foreground"
            >
              <item.icon className="h-4 w-4" />
              {!collapsed && <span>{item.title}</span>}
            </NavLink>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );

  const groups = [
    { label: 'Gestão', items: gestaoItems },
    { label: 'Usuários & Financeiro', items: crmItems },
    { label: 'Suporte', items: suporteItems },
    { label: 'Sistema', items: sistemaItems },
    { label: 'Configurações', items: configItems },
  ];

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-destructive">
            <Globe className="h-5 w-5 text-destructive-foreground" />
          </div>
          {!collapsed && (
            <span className="font-heading text-lg font-bold text-sidebar-primary-foreground tracking-tight">
              ADMIN <span className="text-xs font-normal opacity-60">Panel</span>
            </span>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        {/* Back */}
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
                    <ArrowLeft className="h-4 w-4" />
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
              {renderMenuGroup(group.items)}
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton className="text-sidebar-foreground hover:text-sidebar-primary-foreground hover:bg-sidebar-accent">
                  <Avatar className="h-7 w-7">
                    <AvatarFallback className="bg-destructive text-destructive-foreground text-xs">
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
