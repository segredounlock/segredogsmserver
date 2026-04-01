import { SidebarProvider, SidebarTrigger, useSidebar } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { ThemeToggle } from '@/components/ThemeToggle';
import { LanguageToggle } from '@/components/LanguageToggle';
import { NotificationBell } from '@/components/NotificationBell';
import { LiveTickerBar } from '@/components/LiveTickerBar';
import { FloatingSupportButton } from '@/components/FloatingSupportButton';
import { Search, Settings } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { getDisplayName, getUserInitials } from '@/lib/user-utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { motion } from 'framer-motion';
import { useRef, useCallback } from 'react';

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
      <AppSidebar />
    </div>
  );
};

export const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();

  const displayName = user?.user_metadata?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || 'User';

  const initials = user?.user_metadata?.full_name
    ? user.user_metadata.full_name
        .split(' ')
        .map((n: string) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : user?.email?.slice(0, 2).toUpperCase() || 'U';

  return (
    <SidebarProvider defaultOpen={false}>
      <div className="min-h-screen flex w-full">
        <SidebarHoverWrapper />
        <div className="flex-1 flex flex-col min-w-0 max-w-full overflow-hidden">
          {/* Desktop header — ticker + controls unified */}
          <header className="sticky top-0 z-40 hidden md:flex h-11 items-center border-b bg-background/80 backdrop-blur-md">
            {/* LiveTicker takes up left/center space */}
            <div className="flex-1 overflow-hidden">
              <LiveTickerBar />
            </div>
            {/* Controls on the right */}
            <div className="flex items-center gap-1 px-3 shrink-0 border-l border-border/50">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input placeholder="Buscar..." className="pl-8 h-8 w-40 bg-muted/50 border-0 text-xs" />
              </div>
              <LanguageToggle />
              <ThemeToggle />
              <NotificationBell />
              <Avatar className="h-7 w-7 ml-1 ring-1 ring-primary/20">
                <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-white text-[10px]">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </div>
          </header>

          {/* Mobile header */}
          <header className="sticky top-0 z-40 md:hidden bg-card/90 backdrop-blur-xl border-b border-border/50" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
            <div className="flex items-center gap-3 px-4 py-3">
              <Avatar className="h-10 w-10 shrink-0 ring-2 ring-primary/30">
                <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-white text-sm font-bold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-muted-foreground">
                  Olá,{' '}
                  <motion.span className="inline-block origin-[70%_80%]" animate={{ rotate: [0, 14, -8, 14, -4, 10, 0] }} transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 3, ease: 'easeInOut' }}>👋</motion.span>
                </p>
                <p className="text-sm font-heading font-bold truncate">{displayName}</p>
              </div>
              <div className="bg-primary/10 border border-primary/20 rounded-full px-3 py-1.5 shrink-0">
                <span className="text-xs font-mono font-bold text-success">R$ 125,50</span>
              </div>
              <NotificationBell />
              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                <Settings className="h-4 w-4" />
              </Button>
            </div>
            <LiveTickerBar />
          </header>

          {/* Page content — extra bottom padding for mobile tab bar */}
          <main className="flex-1 p-3 md:p-6 pb-20 md:pb-6 overflow-x-hidden">
            {children}
          </main>
        </div>
      </div>
      <FloatingSupportButton />
    </SidebarProvider>
  );
};
