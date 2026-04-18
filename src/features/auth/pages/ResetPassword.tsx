import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '@/shared/i18n/LanguageContext';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { useToast } from '@/shared/hooks/use-toast';
import { Smartphone, Eye, EyeOff, CheckCircle2, XCircle, Shield } from 'lucide-react';
import { ThemeToggle } from '@/shared/components/ThemeToggle';
import { LanguageToggle } from '@/shared/components/LanguageToggle';

const passwordChecks = (pw: string, lang: string) => [
  { label: lang === 'pt-BR' ? 'Mínimo 8 caracteres' : 'At least 8 characters', ok: pw.length >= 8 },
  { label: lang === 'pt-BR' ? 'Letra maiúscula' : 'Uppercase letter', ok: /[A-Z]/.test(pw) },
  { label: lang === 'pt-BR' ? 'Letra minúscula' : 'Lowercase letter', ok: /[a-z]/.test(pw) },
  { label: lang === 'pt-BR' ? 'Número' : 'Number', ok: /\d/.test(pw) },
  { label: lang === 'pt-BR' ? 'Caractere especial' : 'Special character', ok: /[^A-Za-z0-9]/.test(pw) },
];

const ResetPassword = () => {
  const { language } = useLanguage();
  const { toast } = useToast();
  const { updatePassword, session } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isRecovery, setIsRecovery] = useState(false);

  useEffect(() => {
    // Check URL hash for recovery token
    const hash = window.location.hash;
    if (hash.includes('type=recovery')) {
      setIsRecovery(true);
    }
  }, []);

  const checks = passwordChecks(password, language);
  const allPassed = checks.every((c) => c.ok);
  const passwordsMatch = password === confirmPassword && confirmPassword.length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allPassed || !passwordsMatch) return;

    setLoading(true);
    const { error } = await updatePassword(password);
    if (error) {
      toast({
        title: language === 'pt-BR' ? 'Erro' : 'Error',
        description: error.message,
        variant: 'destructive',
      });
    } else {
      toast({
        title: language === 'pt-BR' ? 'Senha alterada!' : 'Password changed!',
        description: language === 'pt-BR' ? 'Sua nova senha foi salva com sucesso.' : 'Your new password has been saved.',
      });
      navigate('/');
    }
    setLoading(false);
  };

  if (!isRecovery && !session) {
    return (
      <div className="min-h-screen flex flex-col bg-muted/30">
        <div className="flex items-center justify-between p-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Smartphone className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-heading text-lg font-bold">SEGREDO <span className="text-xs font-normal opacity-60">GSM SERVER</span></span>
          </Link>
        </div>
        <div className="flex-1 flex items-center justify-center p-4">
          <Card className="w-full max-w-md border-0 shadow-lg">
            <CardContent className="p-8 text-center space-y-4">
              <Shield className="h-12 w-12 mx-auto text-destructive" />
              <p className="text-muted-foreground">
                {language === 'pt-BR'
                  ? 'Link inválido ou expirado. Solicite um novo link de recuperação.'
                  : 'Invalid or expired link. Please request a new recovery link.'}
              </p>
              <Link to="/forgot-password">
                <Button className="w-full">
                  {language === 'pt-BR' ? 'Solicitar novo link' : 'Request new link'}
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      <div className="flex items-center justify-between p-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
            <Smartphone className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="font-heading text-lg font-bold">SEGREDO <span className="text-xs font-normal opacity-60">GSM SERVER</span></span>
        </Link>
        <div className="flex items-center gap-1">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-0 shadow-lg">
          <CardHeader className="text-center pb-2">
            <CardTitle className="font-heading text-2xl">
              {language === 'pt-BR' ? 'Nova Senha' : 'New Password'}
            </CardTitle>
            <CardDescription>
              {language === 'pt-BR' ? 'Defina sua nova senha segura.' : 'Set your new secure password.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="password">{language === 'pt-BR' ? 'Nova senha' : 'New password'}</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Password strength checks */}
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
                <Label htmlFor="confirmPassword">{language === 'pt-BR' ? 'Confirmar senha' : 'Confirm password'}</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
                {confirmPassword.length > 0 && !passwordsMatch && (
                  <p className="text-xs text-destructive">
                    {language === 'pt-BR' ? 'As senhas não coincidem.' : 'Passwords do not match.'}
                  </p>
                )}
              </div>

              <Button type="submit" className="w-full" disabled={loading || !allPassed || !passwordsMatch}>
                {loading
                  ? (language === 'pt-BR' ? 'Salvando...' : 'Saving...')
                  : (language === 'pt-BR' ? 'Salvar nova senha' : 'Save new password')}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ResetPassword;
