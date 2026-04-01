import { useState } from 'react';
import { Layout } from '@/components/Layout';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { getUserInitials, getDisplayName } from '@/lib/user-utils';
import { toast } from 'sonner';
import {
  DollarSign,
  Zap,
  UserRound,
  Share2,
  Sparkles,
  Copy,
  Clock,
  Users,
  Star,
  ShoppingCart,
  Calendar,
  Send,
  Check,
} from 'lucide-react';
import { motion } from 'framer-motion';

const Profile = () => {
  const { user } = useAuth();
  const initials = getUserInitials(user);
  const displayName = getDisplayName(user);
  const email = user?.email || '';
  const createdAt = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })
    : '—';

  const [formName, setFormName] = useState(user?.user_metadata?.full_name || displayName);
  const [formUsername, setFormUsername] = useState(displayName);
  const [copied, setCopied] = useState<string | null>(null);

  const referralCode = `SEG${(user?.id || 'XXXXX').slice(0, 5).toUpperCase()}`;
  const referralLink = `https://segredogsm.com/?ref=${referralCode}`;

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    toast.success('Copiado!');
    setTimeout(() => setCopied(null), 2000);
  };

  const handleSave = () => {
    toast.success('Alterações salvas com sucesso!');
  };

  return (
    <Layout>
      <div className="space-y-8 max-w-5xl mx-auto">
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Card className="border-0 bg-gradient-to-r from-card to-card/80 shadow-card overflow-hidden">
            <CardContent className="p-8">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                <Avatar className="h-20 w-20 ring-2 ring-red-500/30 shrink-0">
                  <AvatarFallback className="bg-gradient-to-br from-destructive to-destructive/70 text-white text-2xl font-bold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h2 className="text-2xl font-bold text-foreground truncate">{displayName}</h2>
                    <span className="text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      Iniciante
                    </span>
                  </div>
                  <p className="text-base text-muted-foreground truncate mt-1">{email}</p>
                </div>
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-muted/50">
                    <ShoppingCart className="h-5 w-5 text-blue-400" />
                    <span className="text-lg font-bold text-foreground">6</span>
                    <span className="text-xs text-muted-foreground uppercase">Compras</span>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-muted/50">
                    <Star className="h-5 w-5 text-amber-400" />
                    <span className="text-lg font-bold text-foreground">10</span>
                    <span className="text-xs text-muted-foreground uppercase">Pontos</span>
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

        {/* Balance Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="border border-emerald-500/20 bg-emerald-500/5">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2.5 rounded-xl bg-emerald-500/20">
                    <DollarSign className="h-6 w-6 text-emerald-400" />
                  </div>
                  <span className="text-base text-muted-foreground">Saldo Disponível</span>
                </div>
                <p className="text-4xl font-bold text-emerald-400 font-mono">
                  R$ 34<span className="text-xl">,32</span>
                </p>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <Card className="border border-emerald-500/20 bg-emerald-500/5">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2.5 rounded-xl bg-emerald-500/20">
                    <Zap className="h-6 w-6 text-emerald-400" />
                  </div>
                  <span className="text-base text-muted-foreground">Comissão</span>
                </div>
                <p className="text-4xl font-bold text-emerald-400 font-mono">
                  R$ 5<span className="text-xl">,96</span>
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Personal Info */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="border-0 shadow-card">
              <CardContent className="p-8 space-y-5">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-muted">
                    <UserRound className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-foreground">Informações Pessoais</h3>
                    <p className="text-sm text-muted-foreground">Atualize seus dados</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground mb-2 block">E-mail</label>
                    <Input value={email} disabled className="bg-muted/50 border-border/50 h-11 text-base" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground mb-2 block">Usuário</label>
                      <Input value={formUsername} onChange={(e) => setFormUsername(e.target.value)} className="bg-muted/50 border-border/50 h-11 text-base" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground mb-2 block">Nome completo</label>
                      <Input value={formName} onChange={(e) => setFormName(e.target.value)} className="bg-muted/50 border-border/50 h-11 text-base" />
                    </div>
                  </div>
                  <Button onClick={handleSave} className="w-full h-11 text-base bg-destructive hover:bg-destructive/90 text-white gap-2">
                    <Check className="h-5 w-5" />
                    Salvar Alterações
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Account Details */}
            <Card className="border-0 shadow-card mt-8">
              <CardContent className="p-8 space-y-5">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-muted">
                    <Sparkles className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-bold text-foreground">Detalhes da Conta</h3>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5 block">ID do Usuário</label>
                    <div className="flex items-center gap-2 bg-muted/50 rounded-lg px-4 py-3">
                      <span className="text-sm font-mono text-foreground truncate flex-1">
                        {user?.id || 'd2372a7e-8ac3-4378-8773-428bf2ede...'}
                      </span>
                      <button onClick={() => handleCopy(user?.id || '', 'id')} className="shrink-0 p-1.5 hover:bg-muted rounded transition-colors">
                        {copied === 'id' ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4 text-muted-foreground" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5 block">Telegram</label>
                    <div className="flex items-center gap-3 bg-muted/50 rounded-lg px-4 py-3">
                      <Send className="h-5 w-5 text-blue-400" />
                      <span className="text-sm text-emerald-400 font-medium">Vinculado</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Referral Program */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
            <Card className="border-0 shadow-card">
              <CardContent className="p-8 space-y-5">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-red-500/10">
                    <Share2 className="h-6 w-6 text-red-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-foreground">Programa de Indicação</h3>
                    <p className="text-sm text-muted-foreground">Ganhe comissão nas compras dos indicados</p>
                  </div>
                </div>

                {/* Referral Code */}
                <div className="text-center space-y-2">
                  <span className="text-xs uppercase tracking-widest text-muted-foreground">Seu Código Exclusivo</span>
                  <p className="text-3xl font-bold font-mono tracking-[0.3em] text-red-400">
                    {referralCode}
                  </p>
                </div>

                {/* Referral Link */}
                <div className="flex items-center gap-3">
                  <div className="flex-1 bg-muted/50 rounded-lg px-4 py-3">
                    <span className="text-sm font-mono text-foreground truncate block">{referralLink}</span>
                  </div>
                  <Button
                    size="default"
                    variant="outline"
                    onClick={() => handleCopy(referralLink, 'link')}
                    className="gap-2 shrink-0 h-11"
                  >
                    {copied === 'link' ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                    Copiar
                  </Button>
                </div>

                {/* Referral Stats */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 rounded-xl bg-muted/50 border border-border/50">
                    <div className="flex justify-center mb-2">
                      <div className="p-2 rounded-full bg-amber-500/20">
                        <Clock className="h-5 w-5 text-amber-400" />
                      </div>
                    </div>
                    <p className="text-2xl font-bold text-amber-400">188</p>
                    <span className="text-xs uppercase tracking-wider text-muted-foreground">Pendentes</span>
                  </div>
                  <div className="text-center p-4 rounded-xl bg-muted/50 border border-border/50">
                    <div className="flex justify-center mb-2">
                      <div className="p-2 rounded-full bg-emerald-500/20">
                        <Users className="h-5 w-5 text-emerald-400" />
                      </div>
                    </div>
                    <p className="text-2xl font-bold text-emerald-400">91</p>
                    <span className="text-xs uppercase tracking-wider text-muted-foreground">Ativos</span>
                  </div>
                  <div className="text-center p-4 rounded-xl bg-muted/50 border border-border/50">
                    <div className="flex justify-center mb-2">
                      <div className="p-2 rounded-full bg-red-500/20">
                        <DollarSign className="h-5 w-5 text-red-400" />
                      </div>
                    </div>
                    <p className="text-2xl font-bold text-red-400">R$</p>
                    <p className="text-2xl font-bold text-red-400 -mt-1">17,38</p>
                    <span className="text-xs uppercase tracking-wider text-muted-foreground">Total Ganho</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-lg bg-amber-500/5 border border-amber-500/10">
                  <span className="text-lg">💡</span>
                  <p className="text-sm text-muted-foreground">
                    Indicados <span className="font-semibold text-foreground">pendentes</span> ainda não fizeram compras. A comissão é contabilizada após a primeira compra.
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
};

export default Profile;
