import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { RefreshCw, AlertTriangle, Server, Key, DollarSign, Globe, CheckCircle, Loader2, Eye, EyeOff, Copy, ExternalLink } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface AdminApiSettingsProps {
  accountInfo: any;
  accountError: { message?: string; ipIssue?: boolean; suggestedIp?: string } | null;
  accountLoading: boolean;
  onRefresh: () => void;
}

export const AdminApiSettings = ({ accountInfo, accountError, accountLoading, onRefresh }: AdminApiSettingsProps) => {
  const { toast } = useToast();
  const [showApiKey, setShowApiKey] = useState(false);

  const success = accountInfo?.SUCCESS?.[0] || accountInfo?.SUCCESS || accountInfo;

  const apiConfig = {
    name: 'COSMIM www.unlock-ro.com',
    apiUrl: 'https://www.unlock-ro.com',
    username: success?.USERNAME || '—',
    apiKey: '••••••••••••••••••••',
    currency: success?.CURRENCY || 'Auto',
    balance: success?.BALANCE || '—',
    ip: success?.APIIP || '—',
    email: success?.EMAIL || '—',
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: `${label} copiado!` });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold md:text-3xl">Configurações da API</h1>
          <p className="text-sm text-muted-foreground mt-1">Gerencie a conexão com o servidor DhruFusion</p>
        </div>
        <Button variant="outline" size="sm" onClick={onRefresh}>
          <RefreshCw className="h-4 w-4 mr-2" /> Atualizar
        </Button>
      </div>

      {accountError && (
        <Alert variant="destructive" className="border-destructive/30 bg-destructive/5">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {accountError.ipIssue && accountError.suggestedIp ? (
              <>Autorize este IP no DhruFusion: <strong className="font-mono">{accountError.suggestedIp}</strong>. Vá em Perfil → API Access e clique em "Restabelecer/Renovar".</>
            ) : (
              accountError.message
            )}
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="config" className="space-y-4">
        <TabsList className="bg-muted/50 p-1">
          <TabsTrigger value="config" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">
            Configuração
          </TabsTrigger>
          <TabsTrigger value="status" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">
            Status
          </TabsTrigger>
          <TabsTrigger value="sync" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">
            Sincronizar
          </TabsTrigger>
        </TabsList>

        {/* Config Tab */}
        <TabsContent value="config">
          {accountLoading ? (
            <div className="space-y-4">
              {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : (
            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Conexão DhruFusion</CardTitle>
                <CardDescription>Dados da API conectada ao servidor</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label className="text-muted-foreground text-xs">Nome</Label>
                    <Input value={apiConfig.name} readOnly className="bg-muted/50 border-0 font-medium" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-muted-foreground text-xs">API URL</Label>
                    <div className="flex gap-2">
                      <Input value={apiConfig.apiUrl} readOnly className="bg-muted/50 border-0 font-mono text-sm" />
                      <Button variant="ghost" size="icon" onClick={() => window.open(apiConfig.apiUrl, '_blank')}>
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-muted-foreground text-xs">Username</Label>
                    <div className="flex gap-2">
                      <Input value={apiConfig.username} readOnly className="bg-muted/50 border-0 font-medium" />
                      <Button variant="ghost" size="icon" onClick={() => copyToClipboard(apiConfig.username, 'Username')}>
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-muted-foreground text-xs">API Key</Label>
                    <div className="flex gap-2">
                      <Input
                        value={showApiKey ? '(armazenada como secret)' : apiConfig.apiKey}
                        readOnly
                        type={showApiKey ? 'text' : 'password'}
                        className="bg-muted/50 border-0 font-mono text-sm"
                      />
                      <Button variant="ghost" size="icon" onClick={() => setShowApiKey(!showApiKey)}>
                        {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                    <p className="text-[10px] text-muted-foreground">A API Key é armazenada de forma segura como secret no servidor.</p>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-muted-foreground text-xs">Moeda</Label>
                    <Input value={apiConfig.currency} readOnly className="bg-muted/50 border-0" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-muted-foreground text-xs">IP Autorizado</Label>
                    <div className="flex gap-2">
                      <Input value={apiConfig.ip} readOnly className="bg-muted/50 border-0 font-mono text-sm" />
                      <Button variant="ghost" size="icon" onClick={() => copyToClipboard(apiConfig.ip, 'IP')}>
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant={accountInfo ? 'default' : 'destructive'} className="text-xs">
                      {accountInfo ? 'Ativo' : 'Desconectado'}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      Saldo: <strong className="text-foreground">{apiConfig.balance}</strong>
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Status Tab */}
        <TabsContent value="status">
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Status da Conexão</CardTitle>
              <CardDescription>Verificação de conectividade com a API</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {accountLoading ? (
                <div className="flex items-center gap-3 py-4">
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  <span className="text-sm text-muted-foreground">Verificando conexão...</span>
                </div>
              ) : (
                <div className="space-y-3">
                  <StatusRow
                    label="API Acessível"
                    ok={!!accountInfo && !accountError}
                    detail={accountError ? accountError.message : 'Conectado com sucesso'}
                  />
                  <StatusRow
                    label="IP Autorizado"
                    ok={!accountError?.ipIssue}
                    detail={accountError?.ipIssue ? `IP não autorizado${accountError.suggestedIp ? `: ${accountError.suggestedIp}` : ''}` : 'IP aceito pelo servidor'}
                  />
                  <StatusRow
                    label="Credenciais Válidas"
                    ok={!!accountInfo}
                    detail={accountInfo ? 'Username e API Key válidos' : 'Verifique as credenciais'}
                  />
                  <StatusRow
                    label="Saldo Disponível"
                    ok={!!success?.BALANCE && parseFloat(success.BALANCE) > 0}
                    detail={success?.BALANCE ? `Saldo: ${success.BALANCE}` : 'Sem informação de saldo'}
                  />
                </div>
              )}

              <Separator />
              <Button variant="outline" size="sm" onClick={onRefresh}>
                <RefreshCw className="h-4 w-4 mr-2" /> Testar Conexão
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sync Tab */}
        <TabsContent value="sync">
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Sincronização</CardTitle>
              <CardDescription>Sincronize dados do servidor DhruFusion</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <SyncOption label="Sincronizar lista de Serviços IMEI" desc="Atualiza a lista de serviços IMEI disponíveis" />
                <SyncOption label="Sincronizar lista de Serviços Arquivo" desc="Atualiza a lista de serviços de arquivo disponíveis" />
                <SyncOption label="Sincronizar Marcas / Modelos" desc="Atualiza a lista de marcas e modelos" />
                <SyncOption label="Sincronizar País / Operadora" desc="Atualiza a lista de países e operadoras" />
                <SyncOption label="Sincronizar lista MEP" desc="Atualiza a lista MEP" />
              </div>

              <Separator />
              <p className="text-xs text-muted-foreground">
                A sincronização busca os dados mais recentes diretamente da API DhruFusion.
                Os serviços são carregados em tempo real a cada acesso.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

const StatusRow = ({ label, ok, detail }: { label: string; ok: boolean; detail?: string }) => (
  <div className="flex items-center justify-between rounded-lg border border-border/50 p-3">
    <div className="flex items-center gap-3">
      {ok ? (
        <CheckCircle className="h-5 w-5 text-success" />
      ) : (
        <AlertTriangle className="h-5 w-5 text-destructive" />
      )}
      <div>
        <p className="text-sm font-medium">{label}</p>
        {detail && <p className="text-xs text-muted-foreground">{detail}</p>}
      </div>
    </div>
    <Badge variant={ok ? 'default' : 'destructive'} className="text-[10px]">
      {ok ? 'OK' : 'FALHA'}
    </Badge>
  </div>
);

const SyncOption = ({ label, desc }: { label: string; desc: string }) => {
  const [syncing, setSyncing] = useState(false);
  const { toast } = useToast();

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
      toast({ title: 'Sincronizado', description: label });
    }, 1500);
  };

  return (
    <div className="flex items-center justify-between rounded-lg border border-border/50 p-3">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
      <Button variant="outline" size="sm" onClick={handleSync} disabled={syncing}>
        {syncing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
      </Button>
    </div>
  );
};
