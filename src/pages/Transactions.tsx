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
      <div className="space-y-4 md:space-y-6">
        <div>
          <h1 className="font-heading text-xl font-bold md:text-3xl">Histórico de Transações</h1>
          <p className="text-xs md:text-sm text-muted-foreground mt-1">Todas as suas movimentações financeiras</p>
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
          <CardContent className="p-4 md:p-5">
            {isLoading ? (
              <div className="space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}</div>
            ) : (
              <div className="space-y-2">
                {displayTx.map((tx) => {
                  const config = typeConfig[tx.type] || { label: tx.type, icon: DollarSign, color: 'text-muted-foreground', bgColor: 'bg-muted' };
                  const IconComp = config.icon;
                  const isPositive = tx.type === 'deposit' || tx.type === 'credit' || tx.type === 'refund';
                  return (
                    <div key={tx.id} className="flex items-center gap-3 p-3 rounded-xl bg-card/50 border border-border/50">
                      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${config.bgColor}`}>
                        <IconComp className={`h-4 w-4 ${config.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <Badge variant="outline" className={`text-[10px] shrink-0 px-1.5 py-0 ${config.color} border-current/20`}>{config.label}</Badge>
                            <span className="text-xs md:text-sm truncate">{tx.description || '—'}</span>
                          </div>
                          <span className={`font-mono text-xs md:text-sm font-bold shrink-0 ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                            {isPositive ? '+' : ''}R$ {Math.abs(Number(tx.amount)).toFixed(2)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] text-muted-foreground">
                            Saldo: R$ {Number(tx.balance_after).toFixed(2)}
                          </span>
                          <span className="text-[10px] text-muted-foreground/50">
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
