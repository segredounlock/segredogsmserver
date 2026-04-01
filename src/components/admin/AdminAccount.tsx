import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { RefreshCw, AlertTriangle, Server, Key, DollarSign, Globe } from 'lucide-react';

interface AdminAccountProps {
  accountInfo: any;
  accountError: { message?: string; ipIssue?: boolean; suggestedIp?: string } | null;
  accountLoading: boolean;
  onRefresh: () => void;
}

export const AdminAccount = ({ accountInfo, accountError, accountLoading, onRefresh }: AdminAccountProps) => {
  const success = accountInfo?.SUCCESS?.[0] || accountInfo?.SUCCESS || accountInfo;

  const renderAccountData = () => {
    if (!success || typeof success !== 'object') return null;

    const importantKeys = ['BALANCE', 'CURRENCY', 'EMAIL', 'USERNAME', 'APIIP', 'CREDITS'];
    const otherKeys = Object.keys(success).filter(
      (k) => !importantKeys.includes(k) && typeof success[k] !== 'object'
    );

    return (
      <div className="space-y-6">
        {/* Key metrics */}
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

        {/* All other data */}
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
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-heading text-lg font-semibold">Conta DhruFusion</h3>
          <p className="text-sm text-muted-foreground">Informações da conta via API (accountinfo)</p>
        </div>
        <Button variant="outline" size="sm" onClick={onRefresh}>
          <RefreshCw className="h-4 w-4 mr-2" /> Atualizar
        </Button>
      </div>

      {accountError && (
        <Alert variant="destructive" className="border-destructive/30 bg-destructive/5">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {accountError.ipIssue && accountError.suggestedIp
              ? <>IP não autorizado: <strong className="font-mono">{accountError.suggestedIp}</strong>. Vá em Perfil → API Access para autorizar.</>
              : accountError.message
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
      ) : !accountError ? (
        <p className="text-muted-foreground text-center py-12">Nenhum dado disponível.</p>
      ) : null}
    </div>
  );
};
