import { useState } from 'react';
import { InfoCard } from '@/shared/components/ui/info-card';
import { formatDateTimeBR } from '@/shared/lib/brazil-time';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { Input } from '@/shared/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { mockTransactions } from '@/shared/lib/mockData';
import { TrendingUp, TrendingDown, RefreshCw, DollarSign, Search, ArrowDownLeft, ArrowUpRight } from 'lucide-react';

const typeConfig: Record<string, { label: string; icon: typeof TrendingUp; color: string; bgColor: string }> = {
  deposit: { label: 'Depósito', icon: ArrowDownLeft, color: 'text-emerald-400', bgColor: 'bg-emerald-500/20' },
  credit: { label: 'Crédito', icon: TrendingUp, color: 'text-emerald-400', bgColor: 'bg-emerald-500/20' },
  debit: { label: 'Débito', icon: ArrowUpRight, color: 'text-red-400', bgColor: 'bg-red-500/20' },
  purchase: { label: 'Compra', icon: ArrowUpRight, color: 'text-red-400', bgColor: 'bg-red-500/20' },
  refund: { label: 'Reembolso', icon: RefreshCw, color: 'text-blue-400', bgColor: 'bg-blue-500/20' },
};

export const AdminTransacoes = () => {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ['admin', 'all-transactions'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('balance_transactions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1000);
      if (error) throw error;
      return data;
    },
  });

  const displayTx = transactions.length > 0 ? transactions : mockTransactions;

  const filtered = displayTx.filter(tx => {
    const matchSearch = !search || 
      tx.id?.toLowerCase().includes(search.toLowerCase()) ||
      tx.description?.toLowerCase().includes(search.toLowerCase()) ||
      (tx as any).user_id?.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === 'all' || tx.type === filterType;
    return matchSearch && matchType;
  });

  const totals = {
    deposits: displayTx.filter(t => t.type === 'deposit' || t.type === 'credit').reduce((a, t) => a + Math.abs(Number(t.amount || 0)), 0),
    purchases: displayTx.filter(t => t.type === 'purchase' || t.type === 'debit').reduce((a, t) => a + Math.abs(Number(t.amount || 0)), 0),
    refunds: displayTx.filter(t => t.type === 'refund').reduce((a, t) => a + Math.abs(Number(t.amount || 0)), 0),
    commissions: 102.40,
  };

  const summaryCards = [
    { label: 'Depósitos', value: totals.deposits, icon: TrendingUp, color: 'text-emerald-400' },
    { label: 'Compras', value: totals.purchases, icon: TrendingDown, color: 'text-red-400' },
    { label: 'Reembolsos', value: totals.refunds, icon: RefreshCw, color: 'text-blue-400' },
    { label: 'Comissões', value: totals.commissions, icon: DollarSign, color: 'text-yellow-400' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold md:text-3xl">💸 Transações</h1>
        <p className="text-sm text-muted-foreground mt-1">{filtered.length} de {displayTx.length} transações</p>
      </div>
      <InfoCard
        title="Todas as Transações"
        color="amber"
        lines={[
          '💸 <strong>Movimentações:</strong> Depósitos, compras, reembolsos e comissões de todos os usuários.',
          '🔍 <strong>Filtros:</strong> Busque por ID, usuário ou descrição e filtre por tipo de transação.',
        ]}
      />

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar por ID, usuário, descrição..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      <Select value={filterType} onValueChange={setFilterType}>
        <SelectTrigger>
          <SelectValue placeholder="Todas" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todas</SelectItem>
          <SelectItem value="deposit">Depósitos</SelectItem>
          <SelectItem value="credit">Créditos</SelectItem>
          <SelectItem value="purchase">Compras</SelectItem>
          <SelectItem value="debit">Débitos</SelectItem>
          <SelectItem value="refund">Reembolsos</SelectItem>
        </SelectContent>
      </Select>

      <div className="grid grid-cols-2 gap-4">
        {summaryCards.map((card, i) => (
          <Card key={i} className="border-0 shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-2">
                <card.icon className={`h-5 w-5 ${card.color}`} />
                <span className="text-sm text-muted-foreground">{card.label}</span>
              </div>
              <p className={`font-heading text-xl md:text-2xl font-bold ${card.color}`}>
                R$ {card.value.toFixed(2)}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <h3 className="font-heading text-lg font-semibold mb-4 flex items-center gap-2">
            📋 Histórico
          </h3>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map(tx => {
                const config = typeConfig[tx.type] || { label: tx.type, icon: DollarSign, color: 'text-muted-foreground', bgColor: 'bg-muted' };
                const IconComp = config.icon;
                const isPositive = tx.type === 'deposit' || tx.type === 'credit' || tx.type === 'refund';
                return (
                  <div key={tx.id} className="flex items-start gap-4 p-4 rounded-xl bg-card/50 border border-border/50">
                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${config.bgColor}`}>
                      <IconComp className={`h-5 w-5 ${config.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-sm md:text-base">{config.label}</p>
                        <p className={`font-mono font-bold text-sm md:text-base ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                          {isPositive ? '+' : ''}R$ {Math.abs(Number(tx.amount)).toFixed(2)}
                        </p>
                      </div>
                      <p className="text-xs md:text-sm text-muted-foreground truncate">{tx.description || '—'}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs font-mono text-muted-foreground/70">#{tx.id?.slice(0, 8)}</span>
                        <span className="text-xs text-muted-foreground">
                          Saldo: R$ {Number(tx.balance_after).toFixed(2)}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground/50 mt-0.5">
                        {formatDateTimeBR(tx.created_at)}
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
  );
};
