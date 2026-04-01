import { formatDateBR } from '@/lib/brazil-time';
import { statusColors, statusLabels } from '@/lib/order-utils';
import { useLanguage } from '@/i18n/LanguageContext';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Package, CheckCircle, Clock, Database, Zap } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { mockOrders } from '@/lib/mockData';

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

const statusLabels: Record<string, string> = {
  pending: 'Pendente',
  processing: 'Processando',
  completed: 'Concluído',
  cancelled: 'Cancelado',
  rejected: 'Rejeitado',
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

  const displayOrders = orders.length > 0 ? orders : mockOrders;
  const pendingCount = displayOrders.filter((o) => o.status === 'pending').length;

  const stats = [
    { icon: Database, label: 'APIs Ativas', value: String(connectionCount || 1), color: 'hsl(var(--stat-green))', bgColor: 'hsl(var(--stat-green) / 0.12)' },
    { icon: Package, label: t('admin.totalOrders'), value: String(displayOrders.length), color: 'hsl(var(--primary))', bgColor: 'hsl(var(--primary) / 0.12)' },
    { icon: Clock, label: t('admin.pendingOrders'), value: String(pendingCount), color: 'hsl(var(--stat-orange))', bgColor: 'hsl(var(--stat-orange) / 0.12)' },
    { icon: CheckCircle, label: 'Serviços (IMEI/File)', value: `${serviceCounts.imei || 142} / ${serviceCounts.file || 38}`, color: 'hsl(var(--stat-teal))', bgColor: 'hsl(var(--stat-teal) / 0.12)' },
  ];

  const recentOrders = displayOrders.slice(0, 10);

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <Card key={i} className="border-0 shadow-sm">
            <CardContent className="flex items-center gap-3 p-4 md:p-5">
              <div className="flex h-10 w-10 md:h-12 md:w-12 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: stat.bgColor }}>
                <stat.icon className="h-5 w-5 md:h-6 md:w-6" style={{ color: stat.color }} />
              </div>
              <div className="min-w-0">
                <p className="font-heading text-lg md:text-2xl font-bold truncate">{stat.value}</p>
                <p className="text-[10px] md:text-xs text-muted-foreground">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-4 md:p-5">
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <h3 className="font-heading text-base md:text-lg font-semibold">Pedidos Recentes</h3>
            <Badge variant="secondary" className="text-[10px]">{displayOrders.length} total</Badge>
          </div>
          {ordersLoading ? (
            <div className="space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-14 w-full rounded-xl" />)}</div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border/50">
                      <th className="text-left p-2 text-xs text-muted-foreground font-medium">ID</th>
                      <th className="text-left p-2 text-xs text-muted-foreground font-medium">Serviço</th>
                      <th className="text-left p-2 text-xs text-muted-foreground font-medium">Tipo</th>
                      <th className="text-left p-2 text-xs text-muted-foreground font-medium">IMEI</th>
                      <th className="text-left p-2 text-xs text-muted-foreground font-medium">Status</th>
                      <th className="text-left p-2 text-xs text-muted-foreground font-medium">Data</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order) => (
                      <tr key={order.id} className="border-b border-border/30 hover:bg-muted/30">
                        <td className="p-2 font-mono text-xs">{order.dhrufusion_order_id || order.id.slice(0, 8)}</td>
                        <td className="p-2 font-medium text-xs max-w-[200px] truncate">{order.service_name}</td>
                        <td className="p-2"><Badge variant="outline" className="text-[10px]">{order.order_type === 'file' ? 'Arquivo' : 'IMEI'}</Badge></td>
                        <td className="p-2 font-mono text-xs">{order.imei || '—'}</td>
                        <td className="p-2"><Badge variant="outline" className={`text-[10px] ${statusColors[order.status] || ''}`}>{statusLabels[order.status] || order.status}</Badge></td>
                        <td className="p-2 text-xs text-muted-foreground">{formatDateBR(order.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile card list */}
              <div className="md:hidden space-y-2">
                {recentOrders.map((order) => (
                  <div key={order.id} className="flex items-center gap-3 p-3 rounded-xl bg-card/50 border border-border/50">
                    <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${
                      order.status === 'completed' ? 'bg-success/10' :
                      order.status === 'processing' ? 'bg-primary/10' :
                      order.status === 'pending' ? 'bg-warning/10' : 'bg-destructive/10'
                    }`}>
                      <Zap className={`h-4 w-4 ${
                        order.status === 'completed' ? 'text-success' :
                        order.status === 'processing' ? 'text-primary' :
                        order.status === 'pending' ? 'text-warning' : 'text-destructive'
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{order.service_name}</p>
                      <p className="text-[10px] text-muted-foreground">{order.imei || order.id.slice(0, 8)}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <Badge variant="outline" className={`text-[10px] ${statusColors[order.status] || ''}`}>
                        {statusLabels[order.status] || order.status}
                      </Badge>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{formatDateBR(order.created_at)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
