import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Wallet, History } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { mockTransactions } from '@/lib/mockData';

const typeLabels: Record<string, { label: string; color: string }> = {
  credit: { label: 'Crédito', color: 'bg-success/10 text-success border-success/20' },
  debit: { label: 'Débito', color: 'bg-destructive/10 text-destructive border-destructive/20' },
  deposit: { label: 'Depósito', color: 'bg-primary/10 text-primary border-primary/20' },
  purchase: { label: 'Compra', color: 'bg-warning/10 text-warning border-warning/20' },
  refund: { label: 'Reembolso', color: 'bg-accent/10 text-accent border-accent/20' },
};

const Balance = () => {
  const { user } = useAuth();

  const { data: balance, isLoading: balLoading } = useQuery({
    queryKey: ['user-balance', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_balances')
        .select('*')
        .eq('user_id', user!.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const { data: transactions = [], isLoading: txLoading } = useQuery({
    queryKey: ['user-transactions', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('balance_transactions')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false })
        .limit(20);
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const displayBalance = balance?.balance ?? 125.50;
  const displayTx = transactions.length > 0 ? transactions : mockTransactions;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold md:text-3xl">Saldo</h1>
          <p className="text-sm text-muted-foreground mt-1">Seu saldo e movimentações</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="border-0 shadow-sm">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-success/12">
                <Wallet className="h-7 w-7 text-success" />
              </div>
              <div>
                {balLoading ? (
                  <Skeleton className="h-8 w-32" />
                ) : (
                  <p className="font-heading text-3xl font-bold">
                    R$ {Number(displayBalance).toFixed(2)}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">Saldo disponível</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary/12">
                <History className="h-7 w-7 text-primary" />
              </div>
              <div>
                <p className="font-heading text-3xl font-bold">{displayTx.length}</p>
                <p className="text-xs text-muted-foreground">Transações recentes</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <h3 className="font-heading text-lg font-semibold mb-4">Histórico</h3>
            {txLoading ? (
              <div className="space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
            ) : (
              <div className="space-y-2">
                {displayTx.map((tx) => {
                  const meta = typeLabels[tx.type] || { label: tx.type, color: '' };
                  return (
                    <div key={tx.id} className="flex items-center justify-between border-b border-border/50 pb-2 last:border-0">
                      <div className="flex items-center gap-3">
                        <Badge variant="outline" className={`text-xs ${meta.color}`}>{meta.label}</Badge>
                        <span className="text-sm truncate max-w-[200px]">{tx.description || '—'}</span>
                      </div>
                      <div className="text-right">
                        <p className={`font-mono text-sm font-medium ${Number(tx.amount) >= 0 ? 'text-success' : 'text-destructive'}`}>
                          {Number(tx.amount) >= 0 ? '+' : ''}R$ {Math.abs(Number(tx.amount)).toFixed(2)}
                        </p>
                        <p className="text-xs text-muted-foreground">{new Date(tx.created_at).toLocaleDateString('pt-BR')}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Balance;
