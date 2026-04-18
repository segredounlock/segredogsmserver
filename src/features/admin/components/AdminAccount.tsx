import { InfoCard } from '@/shared/components/ui/info-card';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { Alert, AlertDescription } from '@/shared/components/ui/alert';
import { RefreshCw, AlertTriangle, Server, Key, DollarSign, Globe, Loader2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { parseDhruFusionError } from '@/features/orders/lib/dhrufusionErrors';

interface ConnectionAccount {
  connectionId: string;
  connectionName: string;
  data: any | null;
  error: string | null;
}

const normalizeAccountData = (raw: any) => {
  if (!raw) return null;
  const rawSuccess = raw?.SUCCESS?.[0] || raw?.SUCCESS || raw;
  const acc = rawSuccess?.AccountInfo || rawSuccess;
  if (!acc || typeof acc !== 'object') return null;
  return {
    BALANCE: acc.creditraw || acc.credit || acc.BALANCE,
    CURRENCY: acc.currency || acc.CURRENCY || 'USD',
    EMAIL: acc.mail || acc.email || acc.EMAIL,
    USERNAME: acc.username || acc.USERNAME,
    APIIP: acc.apiip || acc.APIIP,
    ...Object.fromEntries(
      Object.entries(acc).filter(([k]) =>
        !['creditraw', 'credit', 'currency', 'mail', 'email', 'username', 'apiip'].includes(k.toLowerCase())
      )
    ),
  };
};

const AccountCards = ({ data }: { data: Record<string, any> }) => {
  const importantKeys = ['BALANCE', 'CURRENCY', 'EMAIL', 'USERNAME', 'APIIP', 'CREDITS'];
  const otherKeys = Object.keys(data).filter((k) => !importantKeys.includes(k) && typeof data[k] !== 'object');

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {data.BALANCE !== undefined && (
          <Card className="border-0 bg-muted/50">
            <CardContent className="p-4 text-center">
              <DollarSign className="h-7 w-7 mx-auto mb-2 text-primary" />
              <p className="text-xl font-heading font-bold">{data.CURRENCY || '$'} {data.BALANCE}</p>
              <p className="text-xs text-muted-foreground">Saldo</p>
            </CardContent>
          </Card>
        )}
        {data.EMAIL && (
          <Card className="border-0 bg-muted/50">
            <CardContent className="p-4 text-center">
              <Globe className="h-7 w-7 mx-auto mb-2 text-primary" />
              <p className="text-sm font-medium truncate">{data.EMAIL}</p>
              <p className="text-xs text-muted-foreground">Email</p>
            </CardContent>
          </Card>
        )}
        {data.USERNAME && (
          <Card className="border-0 bg-muted/50">
            <CardContent className="p-4 text-center">
              <Key className="h-7 w-7 mx-auto mb-2 text-primary" />
              <p className="text-sm font-medium">{data.USERNAME}</p>
              <p className="text-xs text-muted-foreground">Usuário API</p>
            </CardContent>
          </Card>
        )}
        {data.APIIP && (
          <Card className="border-0 bg-muted/50">
            <CardContent className="p-4 text-center">
              <Server className="h-7 w-7 mx-auto mb-2 text-primary" />
              <p className="text-xs font-mono font-medium break-all">{data.APIIP}</p>
              <p className="text-xs text-muted-foreground">IP Autorizado</p>
            </CardContent>
          </Card>
        )}
      </div>
      {otherKeys.length > 0 && (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <h4 className="font-heading text-sm font-semibold mb-2 text-muted-foreground">Dados completos</h4>
            <div className="space-y-1.5">
              {otherKeys.map((key) => (
                <div key={key} className="flex justify-between border-b border-border/50 pb-1 text-sm">
                  <span className="text-muted-foreground font-mono text-xs">{key}</span>
                  <span className="font-medium text-right max-w-[60%] break-all">{String(data[key])}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export const AdminAccount = () => {
  const { data: connections = [] } = useQuery({
    queryKey: ['api_connections_list'],
    queryFn: async () => {
      const { data, error } = await supabase.from('api_connections').select('id, name, is_active').eq('is_active', true).order('name');
      if (error) throw error;
      return data || [];
    },
  });

  const { data: accounts, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['admin', 'all_accounts', connections.map((c: any) => c.id).join(',')],
    queryFn: async (): Promise<ConnectionAccount[]> => {
      const results = await Promise.allSettled(
        connections.map(async (conn: any) => {
          const { data, error } = await supabase.functions.invoke('dhrufusion-account', {
            body: { connectionId: conn.id },
          });
          if (error) {
            const parsed = await parseDhruFusionError(error);
            return { connectionId: conn.id, connectionName: conn.name, data: null, error: parsed.message } as ConnectionAccount;
          }
          return { connectionId: conn.id, connectionName: conn.name, data, error: null } as ConnectionAccount;
        })
      );
      return results.map((r, i) =>
        r.status === 'fulfilled'
          ? r.value
          : { connectionId: connections[i].id, connectionName: connections[i].name, data: null, error: 'Erro desconhecido' }
      );
    },
    enabled: connections.length > 0,
    retry: false,
    refetchOnWindowFocus: false,
  });

  return (
    <div className="space-y-4">
      <InfoCard
        title="Contas DhruFusion"
        color="cyan"
        lines={[
          '🔗 <strong>Automático:</strong> Todas as conexões ativas são consultadas automaticamente.',
          '💡 <strong>Dica:</strong> Se o IP não estiver liberado, a mensagem de erro mostrará o IP sugerido.',
        ]}
      />
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="font-heading text-lg font-semibold">Contas DhruFusion</h3>
          <p className="text-sm text-muted-foreground">{connections.length} conexão(ões) ativa(s)</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isLoading || isFetching}>
          {isFetching ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
          Atualizar Todas
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-6">
          {[...Array(connections.length || 1)].map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="h-6 w-48" />
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[...Array(4)].map((_, j) => <Skeleton key={j} className="h-28 w-full rounded-xl" />)}
              </div>
            </div>
          ))}
        </div>
      ) : accounts && accounts.length > 0 ? (
        <div className="space-y-6">
          {accounts.map((acc) => {
            const normalized = normalizeAccountData(acc.data);
            return (
              <div key={acc.connectionId} className="space-y-3">
                <h4 className="font-heading text-base font-semibold flex items-center gap-2">
                  <Server className="h-4 w-4 text-primary" />
                  {acc.connectionName}
                </h4>
                {acc.error ? (
                  <Alert variant="destructive" className="border-destructive/30 bg-destructive/5">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>{acc.error}</AlertDescription>
                  </Alert>
                ) : normalized ? (
                  <AccountCards data={normalized} />
                ) : (
                  <p className="text-sm text-muted-foreground">Sem dados retornados.</p>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-muted-foreground text-center py-12">Nenhuma conexão API ativa encontrada.</p>
      )}
    </div>
  );
};
