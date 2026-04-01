import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AdminSidebar } from '@/components/AdminSidebar';
import { NotificationBell } from '@/components/NotificationBell';
import { ThemeToggle } from '@/components/ThemeToggle';
import { LanguageToggle } from '@/components/LanguageToggle';
import { useAuth } from '@/hooks/useAuth';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

export const AdminLayout = ({ children }: { children: React.ReactNode }) => {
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
    <SidebarProvider defaultOpen={false}>
      <div className="min-h-screen flex w-full">
        <div
          onMouseEnter={() => {
            const trigger = document.querySelector('[data-sidebar="sidebar"]')?.closest('[data-state]');
            if (trigger?.getAttribute('data-state') === 'collapsed') {
              document.querySelector<HTMLButtonElement>('[data-sidebar-trigger]')?.click();
            }
          }}
        >
          <AdminSidebar />
        </div>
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
      </div>
    </SidebarProvider>
  );
};
