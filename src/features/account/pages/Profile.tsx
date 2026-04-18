import { useState, useEffect } from 'react';
import { ReauthDialog } from '@/features/auth/components/ReauthDialog';
import { Layout } from '@/layout/Layout';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useLanguage } from '@/shared/i18n/LanguageContext';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Input } from '@/shared/components/ui/input';
import { Button } from '@/shared/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/components/ui/avatar';
import { ProfileAvatar } from '@/shared/components/ProfileAvatar';
import { getUserInitials, getDisplayName } from '@/shared/lib/user-utils';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  DollarSign, Zap, UserRound, Share2, Sparkles, Copy, Clock, Users, Star, ShoppingCart, Calendar, Send, Check, Camera, Lock, Eye, EyeOff,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { VerificationBadge, BadgeType } from '@/shared/components/VerificationBadge';

const Profile = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const initials = getUserInitials(user);
  const displayName = getDisplayName(user);
  const email = user?.email || '';
  const createdAt = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })
    : '—';

  // Fetch profile from DB
  const { data: profile } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const { data, error } = await supabase.from('profiles').select('*').eq('user_id', user.id).single();
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  // Fetch balance
  const { data: balance } = useQuery({
    queryKey: ['balance', user?.id],
    queryFn: async () => {
      if (!user?.id) return 0;
      const { data, error } = await supabase.from('user_balances').select('balance').eq('user_id', user.id).single();
      if (error) return 0;
      return Number(data?.balance || 0);
    },
    enabled: !!user?.id,
  });

  // Fetch order count
  const { data: orderCount = 0 } = useQuery({
    queryKey: ['order-count', user?.id],
    queryFn: async () => {
      if (!user?.id) return 0;
      const { count, error } = await supabase.from('orders').select('*', { count: 'exact', head: true }).eq('user_id', user.id);
      if (error) return 0;
      return count || 0;
    },
    enabled: !!user?.id,
  });

  const [formName, setFormName] = useState('');
  const [formUsername, setFormUsername] = useState('');
  const [copied, setCopied] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (profile) {
      setFormName(profile.display_name || displayName);
      setFormUsername(profile.display_name || displayName);
    }
  }, [profile, displayName]);

  const referralCode = `SEG${(user?.id || 'XXXXX').slice(0, 5).toUpperCase()}`;
  const referralLink = `https://segredogsmserver.lovable.app/?ref=${referralCode}`;

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    toast.success(t('profile.copied'));
    setTimeout(() => setCopied(null), 2000);
  };

  // Save profile mutation
  const saveProfileMutation = useMutation({
    mutationFn: async () => {
      if (!user?.id) throw new Error('Not authenticated');
      const { error: profileError } = await supabase.from('profiles')
        .update({ display_name: formName } as any)
        .eq('user_id', user.id);
      if (profileError) throw profileError;
      // Also update auth metadata
      const { error: authError } = await supabase.auth.updateUser({
        data: { full_name: formName },
      });
      if (authError) throw authError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', user?.id] });
      toast.success(t('profile.changesSaved'));
    },
    onError: (err: any) => toast.error('Erro: ' + err.message),
  });

  // Reauth state for password change
  const [showReauth, setShowReauth] = useState(false);

  // Change password mutation — requires reauth first
  const changePasswordMutation = useMutation({
    mutationFn: async () => {
      if (newPassword.length < 8) throw new Error('A senha deve ter pelo menos 8 caracteres');
      if (!/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/\d/.test(newPassword)) {
        throw new Error('A senha deve conter maiúscula, minúscula e número');
      }
      if (newPassword !== confirmPassword) throw new Error('As senhas não coincidem');
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
    },
    onSuccess: () => {
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Senha alterada com sucesso!');
    },
    onError: (err: any) => toast.error(err.message),
  });

  // Trigger reauth before password change
  const handlePasswordChange = () => {
    if (!newPassword || !confirmPassword) return;
    setShowReauth(true);
  };

  // Upload avatar mutation
  const uploadAvatarMutation = useMutation({
    mutationFn: async (file: File) => {
      if (!user?.id) throw new Error('Not authenticated');
      const ext = file.name.split('.').pop();
      const path = `${user.id}/avatar.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(path, file, { upsert: true });
      if (uploadError) throw uploadError;
      const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(path);
      const avatarUrl = `${urlData.publicUrl}?t=${Date.now()}`;
      const { error: updateError } = await supabase.from('profiles')
        .update({ avatar_url: avatarUrl } as any)
        .eq('user_id', user.id);
      if (updateError) throw updateError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', user?.id] });
      toast.success('Foto de perfil atualizada!');
    },
    onError: (err: any) => toast.error('Erro ao enviar foto: ' + err.message),
  });

  const handleAvatarClick = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*,video/mp4,image/gif';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) uploadAvatarMutation.mutate(file);
    };
    input.click();
  };

  const balanceWhole = Math.floor(balance || 0);
  const balanceCents = ((balance || 0) - balanceWhole).toFixed(2).slice(1);

  return (
    <Layout>
      <div className="space-y-8 max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <Card className="border-0 bg-gradient-to-r from-card to-card/80 shadow-card overflow-hidden">
            <CardContent className="p-8">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                <div className="relative group cursor-pointer" onClick={handleAvatarClick}>
                  <ProfileAvatar
                    src={(profile as any)?.avatar_url}
                    fallback={initials}
                    className="h-20 w-20 ring-2 ring-red-500/30 shrink-0"
                    fallbackClassName="bg-gradient-to-br from-destructive to-destructive/70 text-white text-2xl font-bold"
                  />
                  {/* No photo: permanent camera icon */}
                  {!(profile as any)?.avatar_url && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full">
                      <Camera className="h-7 w-7 text-white" />
                    </div>
                  )}
                  {/* Has photo: camera on hover */}
                  {(profile as any)?.avatar_url && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                      <Camera className="h-6 w-6 text-white" />
                    </div>
                  )}
                  {uploadAvatarMutation.isPending && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-full">
                      <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h2 className="text-2xl font-bold text-foreground truncate">{profile?.display_name || displayName}</h2>
                    <VerificationBadge badge={(profile as any)?.badge as BadgeType} size="md" />
                    <span className="text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      {t('profile.beginner')}
                    </span>
                  </div>
                  <p className="text-base text-muted-foreground truncate mt-1">{email}</p>
                </div>
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-muted/50">
                    <ShoppingCart className="h-5 w-5 text-blue-400" />
                    <span className="text-lg font-bold text-foreground">{orderCount}</span>
                    <span className="text-xs text-muted-foreground uppercase">{t('profile.purchases')}</span>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-muted/50">
                    <Star className="h-5 w-5 text-amber-400" />
                    <span className="text-lg font-bold text-foreground">10</span>
                    <span className="text-xs text-muted-foreground uppercase">{t('profile.points')}</span>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-muted/50">
                    <Calendar className="h-5 w-5 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">{createdAt}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="border border-emerald-500/20 bg-emerald-500/5">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2.5 rounded-xl bg-emerald-500/20"><DollarSign className="h-6 w-6 text-emerald-400" /></div>
                  <span className="text-base text-muted-foreground">{t('profile.availableBalance')}</span>
                </div>
                <p className="text-4xl font-bold text-emerald-400 font-mono">R$ {balanceWhole}<span className="text-xl">{balanceCents}</span></p>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <Card className="border border-emerald-500/20 bg-emerald-500/5">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2.5 rounded-xl bg-emerald-500/20"><Zap className="h-6 w-6 text-emerald-400" /></div>
                  <span className="text-base text-muted-foreground">{t('profile.commission')}</span>
                </div>
                <p className="text-4xl font-bold text-emerald-400 font-mono">R$ 0<span className="text-xl">,00</span></p>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            {/* Personal Info */}
            <Card className="border-0 shadow-card">
              <CardContent className="p-8 space-y-5">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-muted"><UserRound className="h-6 w-6 text-muted-foreground" /></div>
                  <div>
                    <h3 className="text-lg font-bold text-foreground">{t('profile.personalInfo')}</h3>
                    <p className="text-sm text-muted-foreground">{t('profile.updateData')}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground mb-2 block">{t('profile.email')}</label>
                    <Input value={email} disabled className="bg-muted/50 border-border/50 h-11 text-base" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground mb-2 block">{t('profile.username')}</label>
                      <Input value={formUsername} onChange={(e) => setFormUsername(e.target.value)} className="bg-muted/50 border-border/50 h-11 text-base" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground mb-2 block">{t('profile.fullName')}</label>
                      <Input value={formName} onChange={(e) => setFormName(e.target.value)} className="bg-muted/50 border-border/50 h-11 text-base" />
                    </div>
                  </div>
                  <Button
                    onClick={() => saveProfileMutation.mutate()}
                    disabled={saveProfileMutation.isPending}
                    className="w-full h-11 text-base bg-destructive hover:bg-destructive/90 text-white gap-2"
                  >
                    <Check className="h-5 w-5" />
                    {saveProfileMutation.isPending ? 'Salvando...' : t('profile.saveChanges')}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Change Password */}
            <Card className="border-0 shadow-card mt-8">
              <CardContent className="p-8 space-y-5">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-muted"><Lock className="h-6 w-6 text-muted-foreground" /></div>
                  <div>
                    <h3 className="text-lg font-bold text-foreground">Alterar Senha</h3>
                    <p className="text-sm text-muted-foreground">Defina uma nova senha para sua conta</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="relative">
                    <label className="text-sm font-medium text-muted-foreground mb-2 block">Nova Senha</label>
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Mínimo 6 caracteres"
                      className="bg-muted/50 border-border/50 h-11 text-base pr-10"
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-[38px] text-muted-foreground hover:text-foreground transition-colors"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground mb-2 block">Confirmar Senha</label>
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repita a nova senha"
                      className="bg-muted/50 border-border/50 h-11 text-base"
                    />
                  </div>
                  <Button
                    onClick={handlePasswordChange}
                    disabled={changePasswordMutation.isPending || !newPassword || !confirmPassword}
                    variant="outline"
                    className="w-full h-11 text-base gap-2"
                  >
                    <Lock className="h-5 w-5" />
                    {changePasswordMutation.isPending ? 'Alterando...' : 'Alterar Senha'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Account Details */}
            <Card className="border-0 shadow-card mt-8">
              <CardContent className="p-8 space-y-5">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-muted"><Sparkles className="h-6 w-6 text-muted-foreground" /></div>
                  <h3 className="text-lg font-bold text-foreground">{t('profile.accountDetails')}</h3>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5 block">{t('profile.userId')}</label>
                    <div className="flex items-center gap-2 bg-muted/50 rounded-lg px-4 py-3">
                      <span className="text-sm font-mono text-foreground truncate flex-1">{user?.id || '—'}</span>
                      <button onClick={() => handleCopy(user?.id || '', 'id')} className="shrink-0 p-1.5 hover:bg-muted rounded transition-colors">
                        {copied === 'id' ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4 text-muted-foreground" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5 block">{t('profile.telegram')}</label>
                    <div className="flex items-center gap-3 bg-muted/50 rounded-lg px-4 py-3">
                      <Send className="h-5 w-5 text-blue-400" />
                      <span className="text-sm text-emerald-400 font-medium">{t('profile.linked')}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
            <Card className="border-0 shadow-card">
              <CardContent className="p-8 space-y-5">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-red-500/10"><Share2 className="h-6 w-6 text-red-400" /></div>
                  <div>
                    <h3 className="text-lg font-bold text-foreground">{t('profile.referralProgram')}</h3>
                    <p className="text-sm text-muted-foreground">{t('profile.referralDesc')}</p>
                  </div>
                </div>

                <div className="text-center space-y-2">
                  <span className="text-xs uppercase tracking-widest text-muted-foreground">{t('profile.exclusiveCode')}</span>
                  <p className="text-3xl font-bold font-mono tracking-[0.3em] text-red-400">{referralCode}</p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex-1 bg-muted/50 rounded-lg px-4 py-3">
                    <span className="text-sm font-mono text-foreground truncate block">{referralLink}</span>
                  </div>
                  <Button size="default" variant="outline" onClick={() => handleCopy(referralLink, 'link')} className="gap-2 shrink-0 h-11">
                    {copied === 'link' ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                    {t('profile.copy')}
                  </Button>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="text-center p-3 rounded-xl bg-muted/50 border border-border/50">
                    <div className="flex justify-center mb-1.5"><div className="p-2 rounded-full bg-amber-500/20"><Clock className="h-4 w-4 text-amber-400" /></div></div>
                    <p className="text-xl font-bold text-amber-400">0</p>
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground block mt-0.5">{t('profile.pending')}</span>
                  </div>
                  <div className="text-center p-3 rounded-xl bg-muted/50 border border-border/50">
                    <div className="flex justify-center mb-1.5"><div className="p-2 rounded-full bg-emerald-500/20"><Users className="h-4 w-4 text-emerald-400" /></div></div>
                    <p className="text-xl font-bold text-emerald-400">0</p>
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground block mt-0.5">{t('profile.active')}</span>
                  </div>
                  <div className="text-center p-3 rounded-xl bg-muted/50 border border-border/50">
                    <div className="flex justify-center mb-1.5"><div className="p-2 rounded-full bg-red-500/20"><DollarSign className="h-4 w-4 text-red-400" /></div></div>
                    <p className="text-lg font-bold text-red-400 leading-tight">R$ 0,00</p>
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground block mt-0.5">{t('profile.totalEarned')}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-lg bg-amber-500/5 border border-amber-500/10">
                  <span className="text-lg">💡</span>
                  <p className="text-sm text-muted-foreground">
                    Indicados <span className="font-semibold text-foreground">{t('profile.pending').toLowerCase()}</span> {t('profile.referralTip')}
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
      {/* Reauth dialog for password change */}
      <ReauthDialog
        open={showReauth}
        onOpenChange={setShowReauth}
        onSuccess={() => changePasswordMutation.mutate()}
      />
    </Layout>
  );
};

export default Profile;
