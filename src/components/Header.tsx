import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '@/i18n/LanguageContext';
import { LanguageToggle } from '@/components/LanguageToggle';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import { Menu, Smartphone, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export const Header = () => {
  const { t } = useLanguage();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  // TODO: Replace with actual auth state
  const isLoggedIn = false;
  const isAdmin = false;

  const navItems = [
    { href: '/', label: t('nav.home') },
    { href: '/services', label: t('nav.services') },
    ...(isLoggedIn ? [{ href: '/orders', label: t('nav.orders') }] : []),
    ...(isAdmin ? [{ href: '/admin', label: t('nav.admin') }] : []),
  ];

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
    <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
            <Smartphone className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="font-heading text-xl font-bold tracking-tight">UnlockPro</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 md:flex">
          <NavLinks />
        </nav>

        <div className="flex items-center gap-2">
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
            <Button variant="ghost" size="sm" className="hidden md:inline-flex">
              {t('nav.logout')}
            </Button>
          )}

          {/* Mobile Menu */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <div className="flex flex-col gap-4 pt-8">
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
                    <Button variant="ghost">{t('nav.logout')}</Button>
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
