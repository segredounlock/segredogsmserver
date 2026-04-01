import { useState } from 'react';
import { formatDateBR } from '@/lib/brazil-time';
import { statusColors, statusLabels } from '@/lib/order-utils';
import { mockOrders } from '@/lib/mockData';
import { useLanguage } from '@/i18n/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Package, Eye, LogIn, Loader2, Clock, Zap, Smartphone, Server, Wifi, History } from 'lucide-react';
import { InfoCard } from '@/components/ui/info-card';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';



const Orders = () => {
  const { t } = useLanguage();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [dhruDetails, setDhruDetails] = useState<any>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [activeTab, setActiveTab] = useState('all');

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['orders', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const allOrders = orders.length > 0 ? orders : mockOrders;

  const displayOrders = activeTab === 'all'
    ? allOrders
    : activeTab === 'imei'
    ? allOrders.filter((o) => o.order_type === 'imei')
    : activeTab === 'server'
    ? allOrders.filter((o) => o.order_type === 'file')
    : activeTab === 'remote'
    ? allOrders.filter((o) => o.order_type === 'remote')
    : allOrders;

  const handleViewDetails = async (order: any) => {
    setSelectedOrder(order);
    setDhruDetails(null);
    if (order.dhrufusion_order_id) {
      setLoadingDetails(true);
      try {
        const action = order.order_type === 'file' ? 'getfileorder' : 'getimeiorder';
        const { data, error } = await supabase.functions.invoke('dhrufusion-orders', {
          body: { action, orderId: order.dhrufusion_order_id },
        });
        if (error) throw error;
        setDhruDetails(data);
      } catch (err: any) {
        toast({ title: 'Erro', description: err.message || 'Falha ao consultar', variant: 'destructive' });
      } finally {
        setLoadingDetails(false);
      }
    }
  };

  const renderDhruDetails = (data: any) => {
    if (!data) return null;
    const success = data?.SUCCESS?.[0] || data?.SUCCESS || data;
    if (!success || typeof success !== 'object') return <p className="text-muted-foreground text-sm">Sem dados disponíveis.</p>;
    return (
      <div className="space-y-2 text-sm">
        {Object.entries(success).map(([key, value]) => {
          if (typeof value === 'object' && value !== null) return null;
          return (
            <div key={key} className="flex justify-between border-b border-border/50 pb-1">
              <span className="text-muted-foreground font-mono text-xs">{key}</span>
              <span className="font-medium text-right max-w-[60%] break-all text-xs">{String(value)}</span>
            </div>
          );
        })}
      </div>
    );
  };

  if (!authLoading && !user) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <LogIn className="h-12 w-12 text-muted-foreground/50" />
          <p className="text-muted-foreground">Faça login para ver seus pedidos.</p>
          <Button asChild><Link to="/login">{t('nav.login')}</Link></Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-4 md:space-y-6">
        <div>
          <h1 className="font-heading text-xl font-bold md:text-3xl">{t('orders.title')}</h1>
          <p className="text-xs md:text-sm text-muted-foreground mt-1">{t('orders.subtitle')}</p>
        </div>
        <InfoCard
          title="Meus Pedidos"
          color="blue"
          lines={[
            '📦 <strong>Acompanhe:</strong> Veja o status dos seus pedidos IMEI, Servidor e Remoto em tempo real.',
            '👁️ <strong>Detalhes:</strong> Clique em um pedido para ver resultado e informações completas.',
          ]}
        />

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="bg-muted/50 h-9">
            <TabsTrigger value="all" className="text-xs gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Package className="h-3.5 w-3.5" />
              Todos
            </TabsTrigger>
            <TabsTrigger value="imei" className="text-xs gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Smartphone className="h-3.5 w-3.5" />
              Pedidos IMEI
            </TabsTrigger>
            <TabsTrigger value="server" className="text-xs gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Server className="h-3.5 w-3.5" />
              Pedidos Servidor
            </TabsTrigger>
            <TabsTrigger value="remote" className="text-xs gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Wifi className="h-3.5 w-3.5" />
              Pedidos Remotos
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {isLoading ? (
          <div className="space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}</div>
        ) : (
          <>
            {/* Desktop table */}
            <Card className="border-0 shadow-sm hidden md:block">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border/50">
                        <th className="text-left p-3 text-xs text-muted-foreground font-medium">ID</th>
                        <th className="text-left p-3 text-xs text-muted-foreground font-medium">Serviço</th>
                        <th className="text-left p-3 text-xs text-muted-foreground font-medium">IMEI</th>
                        <th className="text-left p-3 text-xs text-muted-foreground font-medium">Status</th>
                        <th className="text-left p-3 text-xs text-muted-foreground font-medium">Data</th>
                        <th className="p-3" />
                      </tr>
                    </thead>
                    <tbody>
                      {displayOrders.map((order) => (
                        <tr key={order.id} className="border-b border-border/30 hover:bg-muted/30">
                          <td className="p-3 font-mono text-xs">{order.dhrufusion_order_id || order.id.slice(0, 8)}</td>
                          <td className="p-3 font-medium max-w-[200px] truncate">{order.service_name}</td>
                          <td className="p-3 font-mono text-xs">{order.imei || '—'}</td>
                          <td className="p-3">
                            <Badge variant="outline" className={`text-[10px] ${statusColors[order.status] || ''}`}>
                              {statusLabels[order.status] || order.status}
                            </Badge>
                          </td>
                          <td className="p-3 text-xs text-muted-foreground">{formatDateBR(order.created_at)}</td>
                          <td className="p-3 text-right">
                            <Button variant="ghost" size="sm" onClick={() => handleViewDetails(order)} className="text-xs gap-1">
                              <Eye className="h-3.5 w-3.5" /> Detalhes
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Mobile card list */}
            <div className="md:hidden space-y-2">
              {displayOrders.map((order) => (
                <Card key={order.id} className="border-0 shadow-sm" onClick={() => handleViewDetails(order)}>
                  <CardContent className="p-3">
                    <div className="flex items-center gap-3">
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
                        <p className="text-sm font-medium truncate">{order.service_name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] font-mono text-muted-foreground">{order.imei || order.id.slice(0, 8)}</span>
                          <span className="text-[10px] text-muted-foreground">{formatDateBR(order.created_at)}</span>
                        </div>
                      </div>
                      <Badge variant="outline" className={`text-[10px] shrink-0 ${statusColors[order.status] || ''}`}>
                        {statusLabels[order.status] || order.status}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>

      <Dialog open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base">Detalhes do Pedido</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-muted-foreground text-[10px]">Serviço</p>
                  <p className="font-medium text-xs">{selectedOrder.service_name}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-[10px]">Tipo</p>
                  <p className="font-medium text-xs">{selectedOrder.order_type === 'file' ? 'Arquivo' : 'IMEI'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-[10px]">IMEI</p>
                  <p className="font-mono text-xs">{selectedOrder.imei || '—'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-[10px]">Status</p>
                  <Badge variant="outline" className={`text-[10px] ${statusColors[selectedOrder.status] || ''}`}>{selectedOrder.status}</Badge>
                </div>
                <div>
                  <p className="text-muted-foreground text-[10px]">Ref</p>
                  <p className="font-mono text-[10px]">{selectedOrder.dhrufusion_order_id || '—'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-[10px]">Data</p>
                  <p className="text-xs">{new Date(selectedOrder.created_at).toLocaleString('pt-BR')}</p>
                </div>
              </div>
              {selectedOrder.result && (
                <div>
                  <p className="text-muted-foreground text-[10px] mb-1">Resultado</p>
                  <pre className="bg-muted p-3 rounded-lg text-[10px] font-mono whitespace-pre-wrap break-all">{selectedOrder.result}</pre>
                </div>
              )}
              {selectedOrder.dhrufusion_order_id && (
                <div>
                  <p className="text-muted-foreground text-[10px] mb-2 flex items-center gap-2">
                    Dados DhruFusion {loadingDetails && <Loader2 className="h-3 w-3 animate-spin" />}
                  </p>
                  {loadingDetails ? (
                    <div className="space-y-2">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-6 w-full" />)}</div>
                  ) : dhruDetails ? renderDhruDetails(dhruDetails) : (
                    <p className="text-xs text-muted-foreground">Nenhum dado retornado.</p>
                  )}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default Orders;
