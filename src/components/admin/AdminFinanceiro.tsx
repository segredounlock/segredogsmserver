import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Wallet, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { mockTransactions } from '@/lib/mockData';

const typeLabels: Record<string, { label: string; color: string }> = {
  credit: { label: 'Crédito', color: 'bg-success/10 text-success border-success/20' },
  debit: { label: 'Débito', color: 'bg-destructive/10 text-destructive border-destructive/20' },
  deposit: { label: 'Depósito', color: 'bg-primary/10 text-primary border-primary/20' },
  purchase: { label: 'Compra', color: 'bg-warning/10 text-warning border-warning/20' },
  refund: { label: 'Reembolso', color: 'bg-accent/10 text-accent border-accent/20' },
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
    { icon: Wallet, label: 'Saldo Total (Clientes)', value: `R$ ${totalBalance.toFixed(2)}`, color: 'hsl(var(--stat-green))', bgColor: 'hsl(var(--stat-green) / 0.12)' },
    { icon: TrendingUp, label: 'Entradas', value: `R$ ${totalDeposits.toFixed(2)}`, color: 'hsl(var(--primary))', bgColor: 'hsl(var(--primary) / 0.12)' },
    { icon: TrendingDown, label: 'Saídas', value: `R$ ${totalDebits.toFixed(2)}`, color: 'hsl(var(--stat-orange))', bgColor: 'hsl(var(--stat-orange) / 0.12)' },
    { icon: DollarSign, label: 'Transações', value: String(transactions.length), color: 'hsl(var(--stat-teal))', bgColor: 'hsl(var(--stat-teal) / 0.12)' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold md:text-3xl">Financeiro</h1>
        <p className="text-sm text-muted-foreground mt-1">Transações, saldos e movimentações</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <Card key={i} className="border-0 shadow-sm">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: stat.bgColor }}>
                <stat.icon className="h-6 w-6" style={{ color: stat.color }} />
              </div>
              <div>
                <p className="font-heading text-xl font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading text-lg font-semibold">Transações Recentes</h3>
            <Badge variant="secondary">{transactions.length} registros</Badge>
          </div>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : transactions.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">Nenhuma transação registrada.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Valor</TableHead>
                  <TableHead>Saldo Antes</TableHead>
                  <TableHead>Saldo Depois</TableHead>
                  <TableHead>Descrição</TableHead>
                  <TableHead>Data</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((tx) => {
                  const meta = typeLabels[tx.type] || { label: tx.type, color: '' };
                  return (
                    <TableRow key={tx.id}>
                      <TableCell>
                        <Badge variant="outline" className={`text-xs ${meta.color}`}>{meta.label}</Badge>
                      </TableCell>
                      <TableCell className={`font-mono font-medium ${Number(tx.amount) >= 0 ? 'text-success' : 'text-destructive'}`}>
                        {Number(tx.amount) >= 0 ? '+' : ''}{Number(tx.amount).toFixed(2)}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">{Number(tx.balance_before).toFixed(2)}</TableCell>
                      <TableCell className="font-mono text-xs">{Number(tx.balance_after).toFixed(2)}</TableCell>
                      <TableCell className="max-w-[200px] truncate text-sm">{tx.description || '—'}</TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {new Date(tx.created_at).toLocaleDateString('pt-BR')}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
