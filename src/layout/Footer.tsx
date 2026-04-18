import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/shared/i18n/LanguageContext';

export const Footer = React.forwardRef<HTMLElement>((_, ref) => {
  const { t } = useLanguage();

  return (
    <footer ref={ref} className="border-t bg-card">
      <div className="container py-8">
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          <div className="flex items-center gap-2">
            <span className="font-heading text-lg font-bold tracking-tight shimmer-letters">SEGREDO</span>
            <span className="text-xs font-normal opacity-60 uppercase tracking-widest">GSM Server</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link to="/termos" className="hover:text-foreground transition-colors">{t('footer.terms')}</Link>
            <Link to="/privacy" className="hover:text-foreground transition-colors">{t('footer.privacy')}</Link>
          </div>
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Segredo GSM Server. {t('footer.rights')}
          </p>
        </div>
      </div>
    </footer>
  );
});

Footer.displayName = 'Footer';
