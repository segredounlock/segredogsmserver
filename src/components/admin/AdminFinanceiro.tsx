import { formatDateBR } from '@/lib/brazil-time';
import { InfoCard } from '@/components/ui/info-card';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Wallet, TrendingUp, TrendingDown, DollarSign, ArrowDownLeft, ArrowUpRight, RefreshCw } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { mockTransactions } from '@/lib/mockData';

const typeConfig: Record<string, { label: string; icon: typeof ArrowDownLeft; color: string; bgColor: string }> = {
  credit: { label: 'Crédito', icon: ArrowDownLeft, color: 'text-emerald-400', bgColor: 'bg-emerald-500/20' },
  deposit: { label: 'Depósito', icon: ArrowDownLeft, color: 'text-emerald-400', bgColor: 'bg-emerald-500/20' },
  debit: { label: 'Débito', icon: ArrowUpRight, color: 'text-red-400', bgColor: 'bg-red-500/20' },
  purchase: { label: 'Compra', icon: ArrowUpRight, color: 'text-red-400', bgColor: 'bg-red-500/20' },
  refund: { label: 'Reembolso', icon: RefreshCw, color: 'text-blue-400', bgColor: 'bg-blue-500/20' },
};

export const AdminFinanceiro = () => {
  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ['admin', 'transactions'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('balance_transactions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      return data;
    },
  });

  const { data: balances = [] } = useQuery({
    queryKey: ['admin', 'balances'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_balances')
        .select('*')
        .order('balance', { ascending: false })
        .limit(20);
      if (error) throw error;
      return data;
    },
  });

  const displayTx = transactions.length > 0 ? transactions : mockTransactions;
  const totalBalance = balances.length > 0 ? balances.reduce((acc, b) => acc + Number(b.balance || 0), 0) : 125.50;
  const totalDeposits = displayTx.filter(t => t.type === 'deposit' || t.type === 'credit').reduce((acc, t) => acc + Math.abs(Number(t.amount || 0)), 0);
  const totalDebits = displayTx.filter(t => t.type === 'debit' || t.type === 'purchase').reduce((acc, t) => acc + Math.abs(Number(t.amount || 0)), 0);

  const stats = [
    { icon: Wallet, label: 'Saldo Total', value: `R$ ${totalBalance.toFixed(2)}`, color: 'hsl(var(--stat-green))', bgColor: 'hsl(var(--stat-green) / 0.12)' },
    { icon: TrendingUp, label: 'Entradas', value: `R$ ${totalDeposits.toFixed(2)}`, color: 'hsl(var(--primary))', bgColor: 'hsl(var(--primary) / 0.12)' },
    { icon: TrendingDown, label: 'Saídas', value: `R$ ${totalDebits.toFixed(2)}`, color: 'hsl(var(--stat-orange))', bgColor: 'hsl(var(--stat-orange) / 0.12)' },
    { icon: DollarSign, label: 'Transações', value: String(displayTx.length), color: 'hsl(var(--stat-teal))', bgColor: 'hsl(var(--stat-teal) / 0.12)' },
  ];

  return (
    <div className="space-y-4 md:space-y-6">
      <div>
        <h1 className="font-heading text-xl font-bold md:text-3xl">Financeiro</h1>
        <p className="text-xs md:text-sm text-muted-foreground mt-1">Transações, saldos e movimentações</p>
      </div>
      <InfoCard
        title="Gestão Financeira"
        color="emerald"
        lines={[
          '💰 <strong>Resumo:</strong> Saldo total dos clientes, entradas (depósitos) e saídas (compras).',
          '📈 <strong>Transações:</strong> Histórico completo com tipo, valor e data de cada movimentação.',
        ]}
      />

      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <Card key={i} className="border-0 shadow-sm">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: stat.bgColor }}>
                <stat.icon className="h-5 w-5" style={{ color: stat.color }} />
              </div>
              <div className="min-w-0">
                <p className="font-heading text-sm md:text-xl font-bold truncate">{stat.value}</p>
                <p className="text-[10px] text-muted-foreground">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-4 md:p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-heading text-base md:text-lg font-semibold">Transações Recentes</h3>
            <Badge variant="secondary" className="text-[10px]">{displayTx.length} registros</Badge>
          </div>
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
                        <span className="text-xs md:text-sm font-medium truncate">{config.label}</span>
                        <span className={`font-mono text-xs md:text-sm font-bold shrink-0 ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                          {isPositive ? '+' : ''}R$ {Math.abs(Number(tx.amount)).toFixed(2)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-0.5">
                        <span className="text-[10px] text-muted-foreground truncate">{tx.description || '—'}</span>
                        <span className="text-[10px] text-muted-foreground shrink-0 ml-2">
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
  );
};
