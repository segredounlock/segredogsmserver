import { useLanguage } from '@/i18n/LanguageContext';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Package, CheckCircle, Clock, TrendingUp, Database } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface AdminDashboardProps {
  orders: any[];
  ordersLoading: boolean;
}

const statusColors: Record<string, string> = {
  pending: 'bg-warning/10 text-warning border-warning/20',
  processing: 'bg-primary/10 text-primary border-primary/20',
  completed: 'bg-success/10 text-success border-success/20',
  cancelled: 'bg-destructive/10 text-destructive border-destructive/20',
  rejected: 'bg-destructive/10 text-destructive border-destructive/20',
};

export const AdminDashboard = ({ orders, ordersLoading }: AdminDashboardProps) => {
  const { t } = useLanguage();

  const { data: serviceCounts = { imei: 0, file: 0 } } = useQuery({
    queryKey: ['dashboard', 'service_counts'],
    queryFn: async () => {
      const { data, error } = await supabase.from('cached_services').select('service_type');
      if (error) throw error;
      const counts = { imei: 0, file: 0 };
      for (const row of data || []) {
        if ((row as any).service_type === 'imei') counts.imei++;
        else if ((row as any).service_type === 'file') counts.file++;
      }
      return counts;
    },
  });

  const { data: connectionCount = 0 } = useQuery({
    queryKey: ['dashboard', 'connection_count'],
    queryFn: async () => {
      const { data, error } = await supabase.from('api_connections').select('id').eq('is_active', true);
      if (error) throw error;
      return data?.length || 0;
    },
  });

  const pendingCount = orders.filter((o) => o.status === 'pending').length;
  const completedCount = orders.filter((o) => o.status === 'completed').length;

  const stats = [
    { icon: Database, label: 'APIs Ativas', value: String(connectionCount), color: 'hsl(var(--stat-green))', bgColor: 'hsl(var(--stat-green) / 0.12)' },
    { icon: Package, label: t('admin.totalOrders'), value: String(orders.length), color: 'hsl(var(--primary))', bgColor: 'hsl(var(--primary) / 0.12)' },
    { icon: Clock, label: t('admin.pendingOrders'), value: String(pendingCount), color: 'hsl(var(--stat-orange))', bgColor: 'hsl(var(--stat-orange) / 0.12)' },
    { icon: CheckCircle, label: `Serviços (IMEI/File)`, value: `${serviceCounts.imei} / ${serviceCounts.file}`, color: 'hsl(var(--stat-teal))', bgColor: 'hsl(var(--stat-teal) / 0.12)' },
  ];

  const recentOrders = orders.slice(0, 10);

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <Card key={i} className="border-0 shadow-sm">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: stat.bgColor }}>
                <stat.icon className="h-6 w-6" style={{ color: stat.color }} />
              </div>
              <div>
                <p className="font-heading text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Orders */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading text-lg font-semibold">Pedidos Recentes</h3>
            <Badge variant="secondary">{orders.length} total</Badge>
          </div>
          {ordersLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : recentOrders.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">Nenhum pedido ainda.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>{t('orders.service')}</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>IMEI</TableHead>
                  <TableHead>{t('orders.status')}</TableHead>
                  <TableHead>{t('orders.date')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono text-xs">{order.dhrufusion_order_id || order.id.slice(0, 8)}</TableCell>
                    <TableCell className="font-medium max-w-[200px] truncate">{order.service_name}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">{order.order_type === 'file' ? 'Arquivo' : 'IMEI'}</Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{order.imei || '—'}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={statusColors[order.status] || ''}>{order.status}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {new Date(order.created_at).toLocaleDateString('pt-BR')}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
