import { LiveTickerBar } from '@/components/LiveTickerBar';
import { FloatingSupportButton } from '@/components/FloatingSupportButton';
import { NotificationBell } from '@/components/NotificationBell';
import { LanguageToggle } from '@/components/LanguageToggle';
import { ThemeToggle } from '@/components/ThemeToggle';
import { ProfileAvatar } from '@/components/ProfileAvatar';
import { Search, Settings, LogOut, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/i18n/LanguageContext';
import { getDisplayName, getUserInitials } from '@/lib/user-utils';
import { motion } from 'framer-motion';
import { AppSidebar } from '@/components/AppSidebar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';

export const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const displayName = getDisplayName(user);
  const initials = getUserInitials(user);

  const { data: profile } = useQuery({
    queryKey: ['profile-avatar', user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('profiles')
        .select('avatar_url, display_name')
        .eq('user_id', user!.id)
        .maybeSingle();
      return data;
    },
    enabled: !!user,
  });

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  return (
    <div className="h-screen flex w-full overflow-hidden">
      <AppSidebar />
      <div className="flex-1 flex flex-col min-w-0 max-w-full overflow-hidden">
        {/* Desktop header */}
        <header className="sticky top-0 z-40 hidden md:flex h-11 items-center border-b bg-background/80 backdrop-blur-md">
          <div className="flex-1 overflow-hidden">
            <LiveTickerBar />
          </div>
          <div className="flex items-center gap-1 px-3 shrink-0 border-l border-border/50">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder={t('dashboard.search')} className="pl-8 h-8 w-44 bg-card border border-border/60 rounded-lg text-xs shadow-sm focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all" />
            </div>
            <LanguageToggle />
            <ThemeToggle />
            <NotificationBell />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="ml-1 rounded-full ring-1 ring-primary/20 hover:ring-primary/50 transition-all focus:outline-none">
                  <ProfileAvatar
                    src={profile?.avatar_url}
                    fallback={initials}
                    className="h-7 w-7 cursor-pointer"
                    fallbackClassName="bg-gradient-to-br from-primary to-accent text-white text-[10px]"
                  />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <div className="px-3 py-2">
                  <p className="text-sm font-medium truncate">{displayName}</p>
                  <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate('/profile')} className="gap-2 cursor-pointer">
                  <User className="h-4 w-4" /> Perfil
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="gap-2 cursor-pointer text-destructive focus:text-destructive">
                  <LogOut className="h-4 w-4" /> Sair
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Mobile header */}
        <header className="sticky top-0 z-40 md:hidden bg-card/90 backdrop-blur-xl border-b border-border/50" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
          <div className="flex items-center gap-3 px-4 py-3">
            <ProfileAvatar
              src={profile?.avatar_url}
              fallback={initials}
              className="h-10 w-10 shrink-0 ring-2 ring-primary/30"
              fallbackClassName="bg-gradient-to-br from-primary to-accent text-white text-sm font-bold"
            />
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground">
                {t('dashboard.hello')}{' '}
                <motion.span className="inline-block origin-[70%_80%]" animate={{ rotate: [0, 14, -8, 14, -4, 10, 0] }} transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 3, ease: 'easeInOut' }}>👋</motion.span>
              </p>
              <p className="text-sm font-heading font-bold truncate">{displayName}</p>
            </div>
            <div className="bg-primary/10 border border-primary/20 rounded-full px-3 py-1.5 shrink-0">
              <span className="text-xs font-mono font-bold text-success">R$ 125,50</span>
            </div>
            <LanguageToggle />
            <NotificationBell />
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" onClick={() => navigate('/profile')}>
              <Settings className="h-4 w-4" />
            </Button>
          </div>
          <LiveTickerBar />
        </header>

        {/* Page content */}
        <main className="flex-1 p-3 md:p-6 pb-20 md:pb-6 overflow-y-auto overflow-x-hidden">
          {children}
        </main>
      </div>
      <FloatingSupportButton />
    </div>
  );
};
