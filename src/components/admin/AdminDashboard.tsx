import { formatDateBR } from '@/lib/brazil-time';
import { statusColors, statusLabels } from '@/lib/order-utils';
import { useLanguage } from '@/i18n/LanguageContext';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Zap } from 'lucide-react';
import { InfoCard } from '@/components/ui/info-card';
import { AnimatedPackage, AnimatedShoppingBag, AnimatedWallet } from '@/components/animated/AnimatedIcons';
import { AnimatedGear, AnimatedUsers } from '@/components/animated/AnimatedAdminIcons';
import { Skeleton } from '@/components/ui/skeleton';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { mockOrders } from '@/lib/mockData';

interface AdminDashboardProps {
  orders: any[];
  ordersLoading: boolean;
}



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
    { animatedIcon: <AnimatedGear size={28} />, label: 'APIs Ativas', value: String(connectionCount || 1), bgColor: 'hsl(var(--stat-green) / 0.12)' },
    { animatedIcon: <AnimatedPackage size={28} />, label: t('admin.totalOrders'), value: String(displayOrders.length), bgColor: 'hsl(var(--primary) / 0.12)' },
    { animatedIcon: <AnimatedShoppingBag size={28} />, label: t('admin.pendingOrders'), value: String(pendingCount), bgColor: 'hsl(var(--stat-orange) / 0.12)' },
    { animatedIcon: <AnimatedUsers size={28} />, label: 'Serviços (IMEI/File)', value: `${serviceCounts.imei || 142} / ${serviceCounts.file || 38}`, bgColor: 'hsl(var(--stat-teal) / 0.12)' },
  ];

  const recentOrders = displayOrders.slice(0, 10);

  return (
    <div className="space-y-5 md:space-y-8">
      <InfoCard
        title="Painel Administrativo"
        color="red"
        lines={[
          '📊 <strong>Visão geral:</strong> Resumo de APIs ativas, pedidos e serviços sincronizados.',
          '⚡ <strong>Dica:</strong> Pedidos pendentes aparecem em destaque para ação rápida.',
        ]}
      />
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <Card key={i} className="border-0 shadow-sm">
            <CardContent className="flex items-center gap-4 p-5 md:p-6">
              <div className="flex h-12 w-12 md:h-14 md:w-14 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: stat.bgColor }}>
                {stat.animatedIcon}
              </div>
              <div className="min-w-0">
                <p className="font-heading text-xl md:text-3xl font-bold truncate">{stat.value}</p>
                <p className="text-xs md:text-sm text-muted-foreground">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-5 md:p-7">
          <div className="flex items-center justify-between mb-4 md:mb-5">
            <h3 className="font-heading text-lg md:text-xl font-semibold">Pedidos Recentes</h3>
            <Badge variant="secondary" className="text-xs">{displayOrders.length} total</Badge>
          </div>
          {ordersLoading ? (
            <div className="space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}</div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border/50">
                      <th className="text-left p-3 text-sm text-muted-foreground font-medium">ID</th>
                      <th className="text-left p-3 text-sm text-muted-foreground font-medium">Serviço</th>
                      <th className="text-left p-3 text-sm text-muted-foreground font-medium">Tipo</th>
                      <th className="text-left p-3 text-sm text-muted-foreground font-medium">IMEI</th>
                      <th className="text-left p-3 text-sm text-muted-foreground font-medium">Status</th>
                      <th className="text-left p-3 text-sm text-muted-foreground font-medium">Data</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order) => (
                      <tr key={order.id} className="border-b border-border/30 hover:bg-muted/30">
                        <td className="p-3 font-mono text-sm">{order.dhrufusion_order_id || order.id.slice(0, 8)}</td>
                        <td className="p-3 font-medium text-sm max-w-[250px] truncate">{order.service_name}</td>
                        <td className="p-3"><Badge variant="outline" className="text-xs">{order.order_type === 'file' ? 'Arquivo' : 'IMEI'}</Badge></td>
                        <td className="p-3 font-mono text-sm">{order.imei || '—'}</td>
                        <td className="p-3"><Badge variant="outline" className={`text-xs ${statusColors[order.status] || ''}`}>{statusLabels[order.status] || order.status}</Badge></td>
                        <td className="p-3 text-sm text-muted-foreground">{formatDateBR(order.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile card list */}
              <div className="md:hidden space-y-3">
                {recentOrders.map((order) => (
                  <div key={order.id} className="flex items-center gap-4 p-4 rounded-xl bg-card/50 border border-border/50">
                    <div className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${
                      order.status === 'completed' ? 'bg-success/10' :
                      order.status === 'processing' ? 'bg-primary/10' :
                      order.status === 'pending' ? 'bg-warning/10' : 'bg-destructive/10'
                    }`}>
                      <Zap className={`h-5 w-5 ${
                        order.status === 'completed' ? 'text-success' :
                        order.status === 'processing' ? 'text-primary' :
                        order.status === 'pending' ? 'text-warning' : 'text-destructive'
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{order.service_name}</p>
                      <p className="text-xs text-muted-foreground">{order.imei || order.id.slice(0, 8)}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <Badge variant="outline" className={`text-xs ${statusColors[order.status] || ''}`}>
                        {statusLabels[order.status] || order.status}
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-0.5">{formatDateBR(order.created_at)}</p>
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
