import { useState } from 'react';
import { InfoCard } from '@/components/ui/info-card';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RefreshCw, AlertTriangle, Server, Key, DollarSign, Globe, Loader2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { parseDhruFusionError } from '@/lib/dhrufusionErrors';

export const AdminAccount = () => {
  const [selectedConnectionId, setSelectedConnectionId] = useState<string>('');

  const { data: connections = [] } = useQuery({
    queryKey: ['api_connections_list'],
    queryFn: async () => {
      const { data, error } = await supabase.from('api_connections').select('id, name, is_active').eq('is_active', true).order('name');
      if (error) throw error;
      return data || [];
    },
  });

  const { data: accountInfo, error: accountError, isLoading: accountLoading, refetch } = useQuery({
    queryKey: ['admin', 'account', selectedConnectionId],
    queryFn: async () => {
      const body: any = {};
      if (selectedConnectionId) body.connectionId = selectedConnectionId;
      const { data, error } = await supabase.functions.invoke('dhrufusion-account', { body });
      if (error) {
        const parsed = await parseDhruFusionError(error);
        throw parsed;
      }
      return data;
    },
    enabled: !!selectedConnectionId,
    retry: false,
    refetchOnWindowFocus: false,
  });

  const dhruError = accountError as { message?: string; ipIssue?: boolean; suggestedIp?: string } | null;
  // Normalize: API returns SUCCESS[0].AccountInfo with lowercase keys
  const rawSuccess = accountInfo?.SUCCESS?.[0] || accountInfo?.SUCCESS || accountInfo;
  const accountData = rawSuccess?.AccountInfo || rawSuccess;
  // Map common DhruFusion keys to uppercase for display
  const success = accountData ? {
    BALANCE: accountData.creditraw || accountData.credit || accountData.BALANCE,
    CURRENCY: accountData.currency || accountData.CURRENCY || 'USD',
    EMAIL: accountData.mail || accountData.email || accountData.EMAIL,
    USERNAME: accountData.username || accountData.USERNAME,
    APIIP: accountData.apiip || accountData.APIIP,
    ...Object.fromEntries(
      Object.entries(accountData).filter(([k]) => 
        !['creditraw', 'credit', 'currency', 'mail', 'email', 'username', 'apiip'].includes(k.toLowerCase())
      )
    ),
  } : null;

  const renderAccountData = () => {
    if (!success || typeof success !== 'object') return null;
    const importantKeys = ['BALANCE', 'CURRENCY', 'EMAIL', 'USERNAME', 'APIIP', 'CREDITS'];
    const otherKeys = Object.keys(success).filter((k) => !importantKeys.includes(k) && typeof success[k] !== 'object');

    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {success.BALANCE !== undefined && (
            <Card className="border-0 bg-muted/50">
              <CardContent className="p-4 text-center">
                <DollarSign className="h-8 w-8 mx-auto mb-2 text-primary" />
                <p className="text-2xl font-heading font-bold">{success.CURRENCY || '$'} {success.BALANCE}</p>
                <p className="text-xs text-muted-foreground">Saldo</p>
              </CardContent>
            </Card>
          )}
          {success.EMAIL && (
            <Card className="border-0 bg-muted/50">
              <CardContent className="p-4 text-center">
                <Globe className="h-8 w-8 mx-auto mb-2 text-primary" />
                <p className="text-sm font-medium truncate">{success.EMAIL}</p>
                <p className="text-xs text-muted-foreground">Email da Conta</p>
              </CardContent>
            </Card>
          )}
          {success.USERNAME && (
            <Card className="border-0 bg-muted/50">
              <CardContent className="p-4 text-center">
                <Key className="h-8 w-8 mx-auto mb-2 text-primary" />
                <p className="text-sm font-medium">{success.USERNAME}</p>
                <p className="text-xs text-muted-foreground">Usuário API</p>
              </CardContent>
            </Card>
          )}
          {success.APIIP && (
            <Card className="border-0 bg-muted/50">
              <CardContent className="p-4 text-center">
                <Server className="h-8 w-8 mx-auto mb-2 text-primary" />
                <p className="text-xs font-mono font-medium break-all">{success.APIIP}</p>
                <p className="text-xs text-muted-foreground">IP Autorizado</p>
              </CardContent>
            </Card>
          )}
        </div>

        {otherKeys.length > 0 && (
          <Card className="border-0 shadow-sm">
            <CardContent className="p-5">
              <h4 className="font-heading text-sm font-semibold mb-3 text-muted-foreground">Dados completos da conta</h4>
              <div className="space-y-2">
                {otherKeys.map((key) => (
                  <div key={key} className="flex justify-between border-b border-border/50 pb-1 text-sm">
                    <span className="text-muted-foreground font-mono text-xs">{key}</span>
                    <span className="font-medium text-right max-w-[60%] break-all">{String(success[key])}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <InfoCard
        title="Conta DhruFusion"
        color="cyan"
        lines={[
          '🔗 <strong>Consulta:</strong> Selecione uma conexão ativa para ver saldo, email e dados da conta na API.',
          '💡 <strong>Dica:</strong> Se o IP não estiver liberado, a mensagem de erro mostrará o IP sugerido.',
        ]}
      />
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="font-heading text-lg font-semibold">Conta DhruFusion</h3>
          <p className="text-sm text-muted-foreground">Selecione uma conexão para consultar accountinfo</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={selectedConnectionId} onValueChange={setSelectedConnectionId}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Selecionar API..." />
            </SelectTrigger>
            <SelectContent>
              {connections.map((c: any) => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={() => refetch()} disabled={!selectedConnectionId || accountLoading}>
            {accountLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
            Consultar
          </Button>
        </div>
      </div>

      {!selectedConnectionId && (
        <p className="text-muted-foreground text-center py-12">Selecione uma conexão API acima para consultar.</p>
      )}

      {dhruError && (
        <Alert variant="destructive" className="border-destructive/30 bg-destructive/5">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {dhruError.ipIssue && dhruError.suggestedIp
              ? <>IP não autorizado: <strong className="font-mono">{dhruError.suggestedIp}</strong>. Vá em Perfil → API Access para autorizar.</>
              : dhruError.message
            }
          </AlertDescription>
        </Alert>
      )}

      {accountLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
        </div>
      ) : accountInfo ? (
        renderAccountData()
      ) : null}
    </div>
  );
};
