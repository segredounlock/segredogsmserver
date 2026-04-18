import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/shared/i18n/LanguageContext';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { useToast } from '@/shared/hooks/use-toast';
import { translateAuthError } from '@/features/auth/lib/authErrors';
import { ArrowLeft, Mail, CheckCircle2 } from 'lucide-react';
import { ThemeToggle } from '@/shared/components/ThemeToggle';
import { LanguageToggle } from '@/shared/components/LanguageToggle';
import logoSegredo from '@/assets/logo-segredo-unlocker.png';

const ForgotPassword = () => {
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    const { error } = await resetPassword(email);
    if (error) {
      toast({ title: t('common.error'), description: translateAuthError(error.message, language), variant: 'destructive' });
    } else {
      setSent(true);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      <div className="flex items-center justify-between p-4" style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 1rem)' }}>
        <div className="flex items-center gap-3">
          <Link to="/login" className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-muted transition-colors" aria-label="Voltar">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <Link to="/" className="flex items-center gap-2">
            <img src={logoSegredo} alt="Segredo GSM Server" className="h-9 w-auto object-contain" />
            <span className="font-heading text-lg font-bold">SEGREDO <span className="text-xs font-normal opacity-60">GSM SERVER</span></span>
          </Link>
        </div>
        <div className="flex items-center gap-1">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-0 shadow-lg">
          <CardHeader className="text-center pb-2">
            <CardTitle className="font-heading text-2xl">
              {sent ? (language === 'pt-BR' ? 'Email enviado!' : 'Email sent!') : (language === 'pt-BR' ? 'Recuperar Senha' : 'Reset Password')}
            </CardTitle>
            <CardDescription>
              {sent
                ? (language === 'pt-BR' ? 'Verifique sua caixa de entrada e spam.' : 'Check your inbox and spam folder.')
                : (language === 'pt-BR' ? 'Informe seu email para receber o link de recuperação.' : 'Enter your email to receive a recovery link.')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {sent ? (
              <div className="text-center space-y-4">
                <div className="flex justify-center">
                  <div className="h-16 w-16 rounded-full bg-emerald-500/10 flex items-center justify-center">
                    <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  {language === 'pt-BR'
                    ? `Enviamos um link de recuperação para ${email}. Clique no link para definir uma nova senha.`
                    : `We sent a recovery link to ${email}. Click the link to set a new password.`}
                </p>
                <Button variant="outline" className="w-full" onClick={() => setSent(false)}>
                  <Mail className="h-4 w-4 mr-2" />
                  {language === 'pt-BR' ? 'Reenviar email' : 'Resend email'}
                </Button>
                <Link to="/login" className="block text-sm text-primary hover:underline">
                  <ArrowLeft className="h-3 w-3 inline mr-1" />
                  {language === 'pt-BR' ? 'Voltar ao login' : 'Back to login'}
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">{t('auth.email')}</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu@email.com"
                    required
                    autoFocus
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading || !email.trim()}>
                  {loading
                    ? t('common.loading')
                    : (language === 'pt-BR' ? 'Enviar link de recuperação' : 'Send recovery link')}
                </Button>
                <Link to="/login" className="block text-center text-sm text-primary hover:underline">
                  <ArrowLeft className="h-3 w-3 inline mr-1" />
                  {language === 'pt-BR' ? 'Voltar ao login' : 'Back to login'}
                </Link>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ForgotPassword;
