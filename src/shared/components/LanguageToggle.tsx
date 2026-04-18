import { useLanguage } from '@/shared/i18n/LanguageContext';
import { Button } from '@/shared/components/ui/button';
import { Globe } from 'lucide-react';

interface LanguageToggleProps {
  size?: 'sm' | 'lg';
}

export const LanguageToggle = ({ size = 'sm' }: LanguageToggleProps) => {
  const { language, setLanguage } = useLanguage();

  const isLarge = size === 'lg';

  return (
    <Button
      variant="outline"
      size={isLarge ? 'default' : 'sm'}
      onClick={() => setLanguage(language === 'en' ? 'pt-BR' : 'en')}
      className={`gap-1.5 font-bold border-primary/30 hover:border-primary hover:bg-primary/10 transition-all
        ${isLarge ? 'h-10 px-4 text-sm' : 'h-8 px-2.5 text-xs'}`}
    >
      <Globe className={isLarge ? 'h-5 w-5 text-primary' : 'h-4 w-4 text-primary'} />
      <span className="uppercase tracking-wide">
        {language === 'en' ? '🇧🇷 PT' : '🇺🇸 EN'}
      </span>
    </Button>
  );
};
