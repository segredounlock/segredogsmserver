import { useState } from 'react';
import { Download, Smartphone, Share, Plus, X, Check } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/shared/components/ui/dialog';
import { usePWAInstall } from '@/features/auth/hooks/usePWAInstall';
import { useLanguage } from '@/shared/i18n/LanguageContext';
import { useToast } from '@/shared/hooks/use-toast';
import { motion } from 'framer-motion';

interface InstallAppButtonProps {
  variant?: 'default' | 'compact';
  className?: string;
}

export const InstallAppButton = ({ variant = 'default', className }: InstallAppButtonProps) => {
  const { canInstall, isInstalled, platform, promptInstall, showIOSInstructions } = usePWAInstall();
  const { language } = useLanguage();
  const { toast } = useToast();
  const [iosOpen, setIosOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const isPT = language === 'pt-BR';

  if (isInstalled) {
    return (
      <div className={`flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-500 ${className ?? ''}`}>
        <Check className="h-4 w-4" />
        {isPT ? 'Aplicativo instalado' : 'App installed'}
      </div>
    );
  }

  const handleClick = async () => {
    if (showIOSInstructions) {
      setIosOpen(true);
      return;
    }
    if (canInstall) {
      const { outcome } = await promptInstall();
      if (outcome === 'accepted') {
        toast({
          title: isPT ? '🎉 App instalado!' : '🎉 App installed!',
          description: isPT ? 'Acesse pela tela inicial.' : 'Access from your home screen.',
        });
      }
      return;
    }
    // Fallback: show help dialog
    setHelpOpen(true);
  };

  const label = isPT ? 'Instalar Aplicativo' : 'Install App';

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleClick}
        className={`group relative w-full overflow-hidden rounded-xl border border-primary/30 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-4 text-left transition-all hover:border-primary/50 hover:shadow-[0_0_24px_-8px_hsl(var(--primary)/0.5)] ${className ?? ''}`}
      >
        {/* Animated gradient sheen */}
        <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-primary/10 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/70 shadow-lg shadow-primary/30">
            <Download className="h-5 w-5 text-primary-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-foreground">{label}</p>
            <p className="text-[11px] text-muted-foreground">
              {isPT ? 'Acesso rápido pela tela inicial · Offline' : 'Quick access from home screen · Offline'}
            </p>
          </div>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15">
            <Smartphone className="h-4 w-4 text-primary" />
          </div>
        </div>
      </motion.button>

      {/* iOS instructions */}
      <Dialog open={iosOpen} onOpenChange={setIosOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-primary" />
              {isPT ? 'Instalar no iPhone' : 'Install on iPhone'}
            </DialogTitle>
            <DialogDescription>
              {isPT ? 'Adicione o app à tela inicial em 3 passos:' : 'Add the app to your home screen in 3 steps:'}
            </DialogDescription>
          </DialogHeader>
          <ol className="space-y-3 text-sm">
            <li className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">1</span>
              <span className="flex items-center gap-1.5">
                {isPT ? 'Toque em' : 'Tap'}
                <Share className="h-4 w-4 text-primary inline" />
                {isPT ? 'Compartilhar na barra do Safari' : 'Share in Safari toolbar'}
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">2</span>
              <span className="flex items-center gap-1.5">
                {isPT ? 'Selecione' : 'Select'}
                <Plus className="h-4 w-4 text-primary inline" />
                {isPT ? '"Adicionar à Tela de Início"' : '"Add to Home Screen"'}
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">3</span>
              <span>{isPT ? 'Toque em "Adicionar" no canto superior' : 'Tap "Add" in the top corner'}</span>
            </li>
          </ol>
          <Button onClick={() => setIosOpen(false)} className="w-full">
            {isPT ? 'Entendi' : 'Got it'}
          </Button>
        </DialogContent>
      </Dialog>

      {/* Generic help dialog (Android/desktop fallback when prompt unavailable) */}
      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Download className="h-5 w-5 text-primary" />
              {isPT ? 'Como instalar' : 'How to install'}
            </DialogTitle>
            <DialogDescription>
              {platform === 'android'
                ? (isPT
                    ? 'Abra o menu do navegador (⋮) e toque em "Adicionar à tela inicial" ou "Instalar app".'
                    : 'Open the browser menu (⋮) and tap "Add to home screen" or "Install app".')
                : (isPT
                    ? 'No Chrome/Edge, clique no ícone de instalar (⊕) na barra de endereço, ou no menu ⋮ > "Instalar Segredo GSM".'
                    : 'In Chrome/Edge, click the install icon (⊕) in the address bar, or menu ⋮ > "Install Segredo GSM".')}
            </DialogDescription>
          </DialogHeader>
          <Button onClick={() => setHelpOpen(false)} className="w-full">
            {isPT ? 'Entendi' : 'Got it'}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
};
