import { formatDateBR } from '@/lib/brazil-time';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Wallet, History, ArrowDownLeft, ArrowUpRight, RefreshCw, DollarSign } from 'lucide-react';
import { InfoCard } from '@/components/ui/info-card';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { mockTransactions } from '@/lib/mockData';

const typeConfig: Record<string, { label: string; icon: typeof ArrowDownLeft; color: string; bgColor: string }> = {
  credit: { label: 'Crédito', icon: ArrowDownLeft, color: 'text-emerald-400', bgColor: 'bg-emerald-500/20' },
  deposit: { label: 'Depósito', icon: ArrowDownLeft, color: 'text-emerald-400', bgColor: 'bg-emerald-500/20' },
  debit: { label: 'Débito', icon: ArrowUpRight, color: 'text-red-400', bgColor: 'bg-red-500/20' },
  purchase: { label: 'Compra', icon: ArrowUpRight, color: 'text-red-400', bgColor: 'bg-red-500/20' },
  refund: { label: 'Reembolso', icon: RefreshCw, color: 'text-blue-400', bgColor: 'bg-blue-500/20' },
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
      <div className="space-y-4 md:space-y-6">
        <div>
          <h1 className="font-heading text-xl font-bold md:text-3xl">Saldo</h1>
          <p className="text-xs md:text-sm text-muted-foreground mt-1">Seu saldo e movimentações</p>
        </div>
        <InfoCard
          title="Seu Saldo"
          color="emerald"
          lines={[
            '💰 <strong>Saldo:</strong> Adicione créditos para fazer pedidos de desbloqueio.',
            '📜 <strong>Histórico:</strong> Veja todas as entradas e saídas da sua conta abaixo.',
          ]}
        />

        <div className="grid gap-3 grid-cols-2">
          <Card className="border-0 shadow-sm">
            <CardContent className="flex items-center gap-3 p-4 md:p-6">
              <div className="flex h-10 w-10 md:h-14 md:w-14 shrink-0 items-center justify-center rounded-xl bg-success/12">
                <Wallet className="h-5 w-5 md:h-7 md:w-7 text-success" />
              </div>
              <div className="min-w-0">
                {balLoading ? (
                  <Skeleton className="h-7 w-24" />
                ) : (
                  <p className="font-heading text-lg md:text-3xl font-bold truncate">
                    R$ {Number(displayBalance).toFixed(2)}
                  </p>
                )}
                <p className="text-[10px] md:text-xs text-muted-foreground">Saldo disponível</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="flex items-center gap-3 p-4 md:p-6">
              <div className="flex h-10 w-10 md:h-14 md:w-14 shrink-0 items-center justify-center rounded-xl bg-primary/12">
                <History className="h-5 w-5 md:h-7 md:w-7 text-primary" />
              </div>
              <div>
                <p className="font-heading text-lg md:text-3xl font-bold">{displayTx.length}</p>
                <p className="text-[10px] md:text-xs text-muted-foreground">Transações</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 md:p-5">
            <h3 className="font-heading text-base md:text-lg font-semibold mb-3 md:mb-4">Histórico</h3>
            {txLoading ? (
              <div className="space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}</div>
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
                        <p className="text-[10px] text-muted-foreground mt-0.5">
                          {formatDateBR(tx.created_at)}
                        </p>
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
