import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Save, Settings, Send, Mail, Wrench, Shield, X, Lock, LockOpen } from 'lucide-react';
import { toast } from 'sonner';
import { AdminBanners } from './AdminBanners';
import { InfoCard } from '@/components/ui/info-card';

export const AdminSettings = () => {
  const [storeName, setStoreName] = useState('GSM Server');
  const [supportUser, setSupportUser] = useState('@suporte');
  const [twoFaMode, setTwoFaMode] = useState<'off' | 'optional' | 'required'>('off');
  const [chatBanner, setChatBanner] = useState(true);

  const handleSaveGeneral = () => {
    toast.success('Configurações salvas!');
  };

  const handleSave2FA = () => {
    toast.success('Configuração 2FA salva!');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold md:text-3xl flex items-center gap-2">
          ⚙️ Configurações
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Gerencie as configurações do sistema</p>
      </div>
      <InfoCard
        title="Configurações do Sistema"
        color="purple"
        lines={[
          '⚙️ <strong>Geral:</strong> Nome da loja, 2FA, telegram, email e permissões.',
          '🚩 <strong>Banners:</strong> Configure banners promocionais na aba dedicada.',
        ]}
      />

      <Tabs defaultValue="geral" className="w-full">
        <TabsList className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="geral" className="gap-1.5 text-xs">
            <Settings className="h-3.5 w-3.5" /> Geral
          </TabsTrigger>
          <TabsTrigger value="telegram" className="gap-1.5 text-xs">
            <Send className="h-3.5 w-3.5" /> Telegram
          </TabsTrigger>
          <TabsTrigger value="email" className="gap-1.5 text-xs">
            <Mail className="h-3.5 w-3.5" /> Email
          </TabsTrigger>
          <TabsTrigger value="ferramentas" className="gap-1.5 text-xs">
            <Wrench className="h-3.5 w-3.5" /> Ferramentas
          </TabsTrigger>
          <TabsTrigger value="permissoes" className="gap-1.5 text-xs">
            <Shield className="h-3.5 w-3.5" /> Permissões
          </TabsTrigger>
        </TabsList>

        <TabsContent value="geral" className="space-y-6 mt-4">
          {/* Store config */}
          <Card className="border-0 shadow-sm">
            <CardContent className="p-5 space-y-4">
              <h3 className="font-heading text-lg font-semibold flex items-center gap-2">
                ⚙️ Configurações da Loja
              </h3>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Nome da Loja</Label>
                  <Input value={storeName} onChange={e => setStoreName(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Usuário de Suporte</Label>
                  <Input value={supportUser} onChange={e => setSupportUser(e.target.value)} />
                </div>
                <Button size="sm" onClick={handleSaveGeneral} className="gap-2 bg-destructive hover:bg-destructive/90">
                  <Save className="h-4 w-4" /> Salvar
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* 2FA */}
          <Card className="border-0 shadow-sm">
            <CardContent className="p-5 space-y-4">
              <h3 className="font-heading text-lg font-semibold flex items-center gap-2">
                🔐 Autenticação de 2 Fatores (2FA)
              </h3>
              <p className="text-xs text-muted-foreground">Controle global da verificação por código OTP enviado por email no login</p>
              <div className="grid grid-cols-3 gap-3">
                {([
                  { mode: 'off' as const, icon: X, label: 'Desativado', desc: 'Nenhum usuário usa 2FA', color: 'border-destructive/50 bg-destructive/10' },
                  { mode: 'optional' as const, icon: LockOpen, label: 'Opcional', desc: 'Usuário escolhe ativar no perfil', color: 'border-yellow-500/50 bg-yellow-500/10' },
                  { mode: 'required' as const, icon: Lock, label: 'Obrigatório', desc: 'Todos precisam verificar', color: 'border-emerald-500/50 bg-emerald-500/10' },
                ] as const).map(opt => (
                  <button
                    key={opt.mode}
                    onClick={() => setTwoFaMode(opt.mode)}
                    className={`rounded-xl border p-3 text-left transition-all ${twoFaMode === opt.mode ? opt.color + ' ring-1 ring-offset-1 ring-offset-background' : 'border-border/50'}`}
                  >
                    <opt.icon className={`h-5 w-5 mb-1 ${twoFaMode === opt.mode ? '' : 'text-muted-foreground'}`} />
                    <p className="text-xs font-semibold">{opt.label}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{opt.desc}</p>
                  </button>
                ))}
              </div>
              <Button size="sm" onClick={handleSave2FA} className="gap-2 bg-destructive hover:bg-destructive/90">
                <Save className="h-4 w-4" /> Salvar 2FA
              </Button>
            </CardContent>
          </Card>

          {/* Chat banner */}
          <Card className="border-0 shadow-sm">
            <CardContent className="p-5 space-y-3">
              <h3 className="font-heading text-lg font-semibold flex items-center gap-2">
                💬 Banner do Bate-papo
              </h3>
              <p className="text-xs text-muted-foreground">Banner flutuante que convida os clientes a entrar no bate-papo da comunidade</p>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Exibir banner</p>
                  <p className="text-[10px] text-muted-foreground">Aparece para clientes logados fora do chat</p>
                </div>
                <Switch checked={chatBanner} onCheckedChange={setChatBanner} />
              </div>
            </CardContent>
          </Card>

          {/* Banners de boas-vindas */}
          <Card className="border-0 shadow-sm">
            <CardContent className="p-5">
              <AdminBanners />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="telegram" className="mt-4">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-5 text-center text-muted-foreground py-10">
              <Send className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Configurações do Telegram Bot</p>
              <p className="text-xs mt-1">Configure o token do bot e webhook</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="email" className="mt-4">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-5 text-center text-muted-foreground py-10">
              <Mail className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Configurações de Email</p>
              <p className="text-xs mt-1">SMTP, templates e notificações por email</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ferramentas" className="mt-4">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-5 text-center text-muted-foreground py-10">
              <Wrench className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Ferramentas do Sistema</p>
              <p className="text-xs mt-1">Cache, manutenção e utilitários</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="permissoes" className="mt-4">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-5 text-center text-muted-foreground py-10">
              <Shield className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Permissões e Papéis</p>
              <p className="text-xs mt-1">Gerencie roles e permissões de acesso</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
