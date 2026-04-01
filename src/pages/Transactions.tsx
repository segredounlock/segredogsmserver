import { formatDateBR } from '@/lib/brazil-time';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { mockTransactions } from '@/lib/mockData';
import { ArrowDownLeft, ArrowUpRight, RefreshCw, DollarSign } from 'lucide-react';
import { InfoCard } from '@/components/ui/info-card';

const typeConfig: Record<string, { label: string; icon: typeof ArrowDownLeft; color: string; bgColor: string }> = {
  credit: { label: 'Crédito', icon: ArrowDownLeft, color: 'text-emerald-400', bgColor: 'bg-emerald-500/20' },
  deposit: { label: 'Depósito', icon: ArrowDownLeft, color: 'text-emerald-400', bgColor: 'bg-emerald-500/20' },
  debit: { label: 'Débito', icon: ArrowUpRight, color: 'text-red-400', bgColor: 'bg-red-500/20' },
  purchase: { label: 'Compra', icon: ArrowUpRight, color: 'text-red-400', bgColor: 'bg-red-500/20' },
  refund: { label: 'Reembolso', icon: RefreshCw, color: 'text-blue-400', bgColor: 'bg-blue-500/20' },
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

  const displayTx = transactions.length > 0 ? transactions : mockTransactions;

  return (
    <DashboardLayout>
      <div className="space-y-5 md:space-y-8">
        <div>
          <h1 className="font-heading text-2xl font-bold md:text-3xl">Histórico de Transações</h1>
          <p className="text-sm md:text-base text-muted-foreground mt-1">Todas as suas movimentações financeiras</p>
        </div>
        <InfoCard
          title="Transações"
          color="blue"
          lines={[
            '💸 <strong>Movimentações:</strong> Depósitos, compras e reembolsos aparecem automaticamente aqui.',
            '📊 <strong>Organização:</strong> Transações ordenadas da mais recente para a mais antiga.',
          ]}
        />

        <Card className="border-0 shadow-sm">
          <CardContent className="p-5 md:p-7">
            {isLoading ? (
              <div className="space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}</div>
            ) : (
              <div className="space-y-3">
                {displayTx.map((tx) => {
                  const config = typeConfig[tx.type] || { label: tx.type, icon: DollarSign, color: 'text-muted-foreground', bgColor: 'bg-muted' };
                  const IconComp = config.icon;
                  const isPositive = tx.type === 'deposit' || tx.type === 'credit' || tx.type === 'refund';
                  return (
                    <div key={tx.id} className="flex items-center gap-4 p-4 rounded-xl bg-card/50 border border-border/50">
                      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${config.bgColor}`}>
                        <IconComp className={`h-5 w-5 ${config.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <Badge variant="outline" className={`text-xs shrink-0 px-2 py-0.5 ${config.color} border-current/20`}>{config.label}</Badge>
                            <span className="text-sm md:text-base truncate">{tx.description || '—'}</span>
                          </div>
                          <span className={`font-mono text-sm md:text-base font-bold shrink-0 ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                            {isPositive ? '+' : ''}R$ {Math.abs(Number(tx.amount)).toFixed(2)}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-xs text-muted-foreground">
                            Saldo: R$ {Number(tx.balance_after).toFixed(2)}
                          </span>
                          <span className="text-xs text-muted-foreground/50">
                            {formatDateBR(tx.created_at)}
                          </span>
                        </div>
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
