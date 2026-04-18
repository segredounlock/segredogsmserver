import { useState } from 'react';
import { useLanguage } from '@/shared/i18n/LanguageContext';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { Eye, EyeOff, ShieldAlert, Loader2 } from 'lucide-react';

interface ReauthDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  title?: string;
  description?: string;
}

/**
 * Reauth dialog for critical actions (OWASP: re-authenticate before sensitive operations).
 * User must enter current password before proceeding.
 */
export const ReauthDialog = ({ open, onOpenChange, onSuccess, title, description }: ReauthDialogProps) => {
  const { language } = useLanguage();
  const { reauthenticate } = useAuth();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || loading) return;
    
    setLoading(true);
    setError('');
    
    const { error: authError } = await reauthenticate(password);
    
    if (authError) {
      setError(language === 'pt-BR' ? 'Senha incorreta.' : 'Incorrect password.');
    } else {
      setPassword('');
      setError('');
      onSuccess();
      onOpenChange(false);
    }
    
    setLoading(false);
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      setPassword('');
      setError('');
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-amber-500" />
            <DialogTitle>
              {title || (language === 'pt-BR' ? 'Confirme sua identidade' : 'Confirm your identity')}
            </DialogTitle>
          </div>
          <DialogDescription>
            {description || (language === 'pt-BR'
              ? 'Por segurança, insira sua senha atual para continuar.'
              : 'For security, enter your current password to continue.')}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="reauth-password">{language === 'pt-BR' ? 'Senha atual' : 'Current password'}</Label>
            <div className="relative">
              <Input
                id="reauth-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {error && <p className="text-xs text-destructive">{error}</p>}
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={loading}>
              {language === 'pt-BR' ? 'Cancelar' : 'Cancel'}
            </Button>
            <Button type="submit" disabled={loading || !password}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              {language === 'pt-BR' ? 'Confirmar' : 'Confirm'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
