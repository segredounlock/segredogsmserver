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

// Color-to-glow mapping (section 18.2)
const glowMap: Record<string, string> = {
  'text-red-500': 'rgba(239,68,68,0.5)',
  'text-blue-400': 'rgba(96,165,250,0.5)',
  'text-amber-400': 'rgba(251,191,36,0.5)',
  'text-emerald-400': 'rgba(16,185,129,0.5)',
  'text-purple-400': 'rgba(139,92,246,0.5)',
  'text-cyan-400': 'rgba(34,211,238,0.5)',
};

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

const supportItems: MenuItem[] = [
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

  const initials = user?.user_metadata?.full_name
    ? user.user_metadata.full_name
        .split(' ')
        .map((n: string) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : user?.email?.slice(0, 2).toUpperCase() || 'U';

  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';

  const renderMenuGroup = (items: MenuItem[], startIndex: number) => (
    <SidebarMenu>
      {items.map((item, i) => {
        const active = isActive(item.url);
        const glow = glowMap[item.color] || 'rgba(148,163,184,0.3)';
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
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <motion.div
            whileHover={{ scale: 1.1 }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary shadow-glow"
          >
            <Smartphone className="h-5 w-5 text-white" />
          </motion.div>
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
              <ShieldCheck className="h-4 w-4" />
            </motion.div>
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
