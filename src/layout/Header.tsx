import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '@/shared/i18n/LanguageContext';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { LanguageToggle } from '@/shared/components/LanguageToggle';
import { ThemeToggle } from '@/shared/components/ThemeToggle';
import { Button } from '@/shared/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/shared/components/ui/sheet';
import { Menu } from 'lucide-react';
import logoSegredo from '@/assets/logo-segredo-unlocker.png';
import { cn } from '@/shared/lib/utils';

export const Header = () => {
  const { t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAdmin, signOut } = useAuth();
  const [open, setOpen] = useState(false);

  const isLoggedIn = !!user;

  const navItems = [
    { href: '/', label: t('nav.home') },
    { href: '/services', label: t('nav.services') },
    ...(isLoggedIn ? [{ href: '/orders', label: t('nav.orders') }] : []),
    { href: '/termos', label: 'Termos' },
    ...(isAdmin ? [{ href: '/admin', label: t('nav.admin') }] : []),
  ];

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const NavLinks = ({ mobile = false }: { mobile?: boolean }) => (
    <>
      {navItems.map((item) => (
        <Link
          key={item.href}
          to={item.href}
          onClick={() => mobile && setOpen(false)}
          className={cn(
            'text-sm font-medium transition-colors hover:text-primary',
            location.pathname === item.href ? 'text-primary' : 'text-muted-foreground',
            mobile && 'text-lg py-2'
          )}
        >
          {item.label}
        </Link>
      ))}
    </>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex flex-col leading-none">
          <span className="font-heading text-lg font-bold tracking-tight shimmer-letters">SEGREDO</span>
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground mt-0.5">GSM Server</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <NavLinks />
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <LanguageToggle />
          
          {!isLoggedIn ? (
            <div className="hidden items-center gap-2 md:flex">
              <Button variant="ghost" size="sm" asChild>
                <Link to="/login">{t('nav.login')}</Link>
              </Button>
              <Button size="sm" asChild>
                <Link to="/signup">{t('nav.signup')}</Link>
              </Button>
            </div>
          ) : (
            <Button variant="ghost" size="sm" className="hidden md:inline-flex" onClick={handleSignOut}>
              {t('nav.logout')}
            </Button>
          )}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <Link to="/" onClick={() => setOpen(false)} className="flex flex-col leading-none pt-2">
                <span className="font-heading text-lg font-bold tracking-tight shimmer-letters">SEGREDO</span>
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground mt-0.5">GSM Server</span>
              </Link>
              <div className="flex flex-col gap-4 pt-6">
                <NavLinks mobile />
                <div className="border-t pt-4 flex flex-col gap-2">
                  {!isLoggedIn ? (
                    <>
                      <Button variant="ghost" asChild onClick={() => setOpen(false)}>
                        <Link to="/login">{t('nav.login')}</Link>
                      </Button>
                      <Button asChild onClick={() => setOpen(false)}>
                        <Link to="/signup">{t('nav.signup')}</Link>
                      </Button>
                    </>
                  ) : (
                    <Button variant="ghost" onClick={() => { handleSignOut(); setOpen(false); }}>
                      {t('nav.logout')}
                    </Button>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};
