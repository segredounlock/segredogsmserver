import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '@/shared/i18n/LanguageContext';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Separator } from '@/shared/components/ui/separator';
import { useToast } from '@/shared/hooks/use-toast';
import { translateAuthError } from '@/features/auth/lib/authErrors';
import { lovable } from '@/integrations/lovable/index';
import { Eye, EyeOff, CheckCircle2, XCircle, UserPlus, ArrowLeft } from 'lucide-react';
import { ThemeToggle } from '@/shared/components/ThemeToggle';
import { LanguageToggle } from '@/shared/components/LanguageToggle';
import logoSegredo from '@/assets/logo-segredo-unlocker.png';

const passwordChecks = (pw: string, lang: string) => [
  { label: lang === 'pt-BR' ? 'Mínimo 8 caracteres' : 'At least 8 characters', ok: pw.length >= 8 },
  { label: lang === 'pt-BR' ? 'Letra maiúscula' : 'Uppercase letter', ok: /[A-Z]/.test(pw) },
  { label: lang === 'pt-BR' ? 'Letra minúscula' : 'Lowercase letter', ok: /[a-z]/.test(pw) },
  { label: lang === 'pt-BR' ? 'Número' : 'Number', ok: /\d/.test(pw) },
  { label: lang === 'pt-BR' ? 'Caractere especial' : 'Special character', ok: /[^A-Za-z0-9]/.test(pw) },
];

const Signup = () => {
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const checks = passwordChecks(password, language);
  const allPassed = checks.every((c) => c.ok);
  const passwordsMatch = password === confirmPassword && confirmPassword.length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (name.trim().length < 2) {
      toast({ title: t('common.error'), description: language === 'pt-BR' ? 'Nome deve ter pelo menos 2 caracteres.' : 'Name must be at least 2 characters.', variant: 'destructive' });
      return;
    }
    if (!allPassed) {
      toast({ title: t('common.error'), description: language === 'pt-BR' ? 'A senha não atende os requisitos mínimos.' : 'Password does not meet requirements.', variant: 'destructive' });
      return;
    }
    if (!passwordsMatch) {
      toast({ title: t('common.error'), description: language === 'pt-BR' ? 'As senhas não coincidem.' : 'Passwords do not match.', variant: 'destructive' });
      return;
    }

    setLoading(true);
    const { error } = await signUp(email, password, name);
    if (error) {
      toast({ title: t('common.error'), description: translateAuthError(error.message, language), variant: 'destructive' });
    } else {
      toast({
        title: language === 'pt-BR' ? 'Conta criada!' : 'Account created!',
        description: language === 'pt-BR' ? 'Verifique seu email para confirmar a conta.' : 'Check your email to confirm your account.',
      });
      navigate('/login');
    }
    setLoading(false);
  };

  const handleOAuth = async (provider: 'google' | 'apple') => {
    const { error } = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
    if (error) {
      toast({ title: t('common.error'), description: String(error), variant: 'destructive' });
    }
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
            <div className="flex justify-center mb-2">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <UserPlus className="h-6 w-6 text-primary" />
              </div>
            </div>
            <CardTitle className="font-heading text-2xl">{t('auth.signup.title')}</CardTitle>
            <CardDescription>{t('auth.signup.subtitle')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 mb-4">
              <Button variant="outline" className="w-full gap-2" onClick={() => handleOAuth('google')}>
                <svg className="h-4 w-4" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                Google
              </Button>
              <Button variant="outline" className="w-full gap-2" onClick={() => handleOAuth('apple')}>
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg>
                Apple
              </Button>
            </div>

            <div className="relative mb-4">
              <Separator />
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-2 text-xs text-muted-foreground">{t('auth.or')}</span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">{t('auth.name')}</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value.slice(0, 100))}
                  required
                  autoComplete="name"
                  maxLength={100}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">{t('auth.email')}</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  required
                  autoComplete="email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">{t('auth.password')}</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Password strength */}
              {password.length > 0 && (
                <div className="space-y-1.5 p-3 rounded-lg bg-muted/50">
                  {checks.map((c, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs">
                      {c.ok ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      )}
                      <span className={c.ok ? 'text-emerald-500' : 'text-muted-foreground'}>{c.label}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">{t('auth.confirmPassword')}</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  autoComplete="new-password"
                />
                {confirmPassword.length > 0 && !passwordsMatch && (
                  <p className="text-xs text-destructive">
                    {language === 'pt-BR' ? 'As senhas não coincidem.' : 'Passwords do not match.'}
                  </p>
                )}
              </div>

              <Button type="submit" className="w-full" disabled={loading || !allPassed || !passwordsMatch}>
                {loading ? t('common.loading') : t('auth.signup.button')}
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                <Link to="/login" className="text-primary hover:underline">{t('auth.login.link')}</Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Signup;
