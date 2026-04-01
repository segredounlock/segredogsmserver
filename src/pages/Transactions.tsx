import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

const typeLabels: Record<string, { label: string; color: string }> = {
  credit: { label: 'Crédito', color: 'bg-success/10 text-success border-success/20' },
  debit: { label: 'Débito', color: 'bg-destructive/10 text-destructive border-destructive/20' },
  deposit: { label: 'Depósito', color: 'bg-primary/10 text-primary border-primary/20' },
  purchase: { label: 'Compra', color: 'bg-warning/10 text-warning border-warning/20' },
  refund: { label: 'Reembolso', color: 'bg-accent/10 text-accent border-accent/20' },
};

const Transactions = () => {
  const { user } = useAuth();

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ['user-transactions-full', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('balance_transactions')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold md:text-3xl">Histórico de Transações</h1>
          <p className="text-sm text-muted-foreground mt-1">Todas as suas movimentações financeiras</p>
        </div>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            {isLoading ? (
              <div className="space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
            ) : transactions.length === 0 ? (
              <p className="text-muted-foreground text-center py-12">Nenhuma transação encontrada.</p>
            ) : (
              <div className="space-y-2">
                {transactions.map((tx) => {
                  const meta = typeLabels[tx.type] || { label: tx.type, color: '' };
                  return (
                    <div key={tx.id} className="flex items-center justify-between border-b border-border/50 pb-3 last:border-0">
                      <div className="flex items-center gap-3 min-w-0">
                        <Badge variant="outline" className={`text-xs shrink-0 ${meta.color}`}>{meta.label}</Badge>
                        <div className="min-w-0">
                          <p className="text-sm truncate">{tx.description || '—'}</p>
                          <p className="text-xs text-muted-foreground">{new Date(tx.created_at).toLocaleString('pt-BR')}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0 ml-4">
                        <p className={`font-mono text-sm font-bold ${Number(tx.amount) >= 0 ? 'text-success' : 'text-destructive'}`}>
                          {Number(tx.amount) >= 0 ? '+' : ''}R$ {Math.abs(Number(tx.amount)).toFixed(2)}
                        </p>
                        <p className="text-xs text-muted-foreground">Saldo: R$ {Number(tx.balance_after).toFixed(2)}</p>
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

export default Transactions;
