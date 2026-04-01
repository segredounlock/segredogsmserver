import { SidebarProvider, SidebarTrigger, useSidebar } from '@/components/ui/sidebar';
import { AdminSidebar } from '@/components/AdminSidebar';
import { NotificationBell } from '@/components/NotificationBell';
import { ThemeToggle } from '@/components/ThemeToggle';
import { LanguageToggle } from '@/components/LanguageToggle';
import { useAuth } from '@/hooks/useAuth';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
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
      <AdminSidebar />
    </div>
  );
};

const AdminContent = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();

  const initials = user?.user_metadata?.full_name
    ? user.user_metadata.full_name
        .split(' ')
        .map((n: string) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : user?.email?.slice(0, 2).toUpperCase() || 'A';

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <header className="sticky top-0 z-40 flex h-14 items-center gap-4 border-b bg-background/80 backdrop-blur-md px-4">
        <SidebarTrigger className="-ml-1" />
        <Badge variant="destructive" className="text-[10px] font-mono">ADMIN</Badge>
        <div className="flex-1" />
        <div className="flex items-center gap-1">
          <LanguageToggle />
          <ThemeToggle />
          <NotificationBell />
          <Avatar className="h-8 w-8 ml-1 ring-1 ring-destructive/20">
            <AvatarFallback className="bg-gradient-to-br from-destructive to-destructive/70 text-white text-xs">
              {initials}
            </AvatarFallback>
          </Avatar>
        </div>
      </header>
      <main className="flex-1 p-6">
        {children}
      </main>
    </div>
  );
};

export const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <SidebarProvider defaultOpen={false}>
      <div className="min-h-screen flex w-full">
        <SidebarHoverWrapper />
        <AdminContent>{children}</AdminContent>
      </div>
    </SidebarProvider>
  );
};
