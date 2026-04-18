import { formatDateBR } from '@/shared/lib/brazil-time';
import { InfoCard } from '@/shared/components/ui/info-card';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { Wallet, TrendingUp, TrendingDown, DollarSign, ArrowDownLeft, ArrowUpRight, RefreshCw } from 'lucide-react';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { mockTransactions } from '@/shared/lib/mockData';
import { useLanguage } from '@/shared/i18n/LanguageContext';

const typeConfig: Record<string, { label: string; icon: typeof ArrowDownLeft; color: string; bgColor: string }> = {
  credit: { label: 'Crédito', icon: ArrowDownLeft, color: 'text-emerald-400', bgColor: 'bg-emerald-500/20' },
  deposit: { label: 'Depósito', icon: ArrowDownLeft, color: 'text-emerald-400', bgColor: 'bg-emerald-500/20' },
  debit: { label: 'Débito', icon: ArrowUpRight, color: 'text-red-400', bgColor: 'bg-red-500/20' },
  purchase: { label: 'Compra', icon: ArrowUpRight, color: 'text-red-400', bgColor: 'bg-red-500/20' },
  refund: { label: 'Reembolso', icon: RefreshCw, color: 'text-blue-400', bgColor: 'bg-blue-500/20' },
};

export const AdminFinanceiro = () => {
  const { t } = useLanguage();

  const typeConfig: Record<string, { label: string; icon: typeof ArrowDownLeft; color: string; bgColor: string }> = {
    credit: { label: t('balance.credit'), icon: ArrowDownLeft, color: 'text-emerald-400', bgColor: 'bg-emerald-500/20' },
    deposit: { label: t('balance.deposit'), icon: ArrowDownLeft, color: 'text-emerald-400', bgColor: 'bg-emerald-500/20' },
    debit: { label: t('balance.debit'), icon: ArrowUpRight, color: 'text-red-400', bgColor: 'bg-red-500/20' },
    purchase: { label: t('balance.purchase'), icon: ArrowUpRight, color: 'text-red-400', bgColor: 'bg-red-500/20' },
    refund: { label: t('balance.refund'), icon: RefreshCw, color: 'text-blue-400', bgColor: 'bg-blue-500/20' },
  };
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
    { icon: Wallet, label: t('adminFin.totalBalance'), value: `R$ ${totalBalance.toFixed(2)}`, color: 'hsl(var(--stat-green))', bgColor: 'hsl(var(--stat-green) / 0.12)' },
    { icon: TrendingUp, label: t('adminFin.deposits'), value: `R$ ${totalDeposits.toFixed(2)}`, color: 'hsl(var(--primary))', bgColor: 'hsl(var(--primary) / 0.12)' },
    { icon: TrendingDown, label: t('adminFin.withdrawals'), value: `R$ ${totalDebits.toFixed(2)}`, color: 'hsl(var(--stat-orange))', bgColor: 'hsl(var(--stat-orange) / 0.12)' },
    { icon: DollarSign, label: t('balance.transactions'), value: String(displayTx.length), color: 'hsl(var(--stat-teal))', bgColor: 'hsl(var(--stat-teal) / 0.12)' },
  ];

  return (
    <div className="space-y-5 md:space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold md:text-3xl">{t('adminFin.title')}</h1>
        <p className="text-sm md:text-base text-muted-foreground mt-1">{t('adminFin.subtitle')}</p>
      </div>
      <InfoCard
        title={t('adminFin.infoTitle')}
        color="emerald"
        lines={[
          '💰 <strong>' + t('adminFin.totalBalance') + ':</strong> ' + t('adminFin.subtitle'),
          '📈 <strong>' + t('balance.transactions') + ':</strong> ' + t('transactions.infoLine1'),
        ]}
      />

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <Card key={i} className="border-0 shadow-sm">
            <CardContent className="flex items-center gap-4 p-5 md:p-6">
              <div className="flex h-12 w-12 md:h-14 md:w-14 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: stat.bgColor }}>
                <stat.icon className="h-6 w-6 md:h-7 md:w-7" style={{ color: stat.color }} />
              </div>
              <div className="min-w-0">
                <p className="font-heading text-lg md:text-2xl font-bold truncate">{stat.value}</p>
                <p className="text-xs md:text-sm text-muted-foreground">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-5 md:p-7">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading text-lg md:text-xl font-semibold">{t('adminFin.recentTransactions')}</h3>
            <Badge variant="secondary" className="text-xs">{displayTx.length} {t('adminFin.records')}</Badge>
          </div>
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
                        <span className="text-sm md:text-base font-medium truncate">{config.label}</span>
                        <span className={`font-mono text-sm md:text-base font-bold shrink-0 ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                          {isPositive ? '+' : ''}R$ {Math.abs(Number(tx.amount)).toFixed(2)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-xs text-muted-foreground truncate">{tx.description || '—'}</span>
                        <span className="text-xs text-muted-foreground shrink-0 ml-2">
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
