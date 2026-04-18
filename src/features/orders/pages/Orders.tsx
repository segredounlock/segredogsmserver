import { useState } from 'react';
import { formatDateBR } from '@/shared/lib/brazil-time';
import { statusColors, statusLabels } from '@/features/orders/lib/order-utils';
import { mockOrders } from '@/shared/lib/mockData';
import { useLanguage } from '@/shared/i18n/LanguageContext';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { DashboardLayout } from '@/layout/DashboardLayout';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Package, Eye, LogIn, Loader2, Clock, Zap, Smartphone, Server, Wifi, History } from 'lucide-react';

const typeMeta: Record<string, { label: string; icon: typeof Smartphone; className: string }> = {
  imei:   { label: 'IMEI',     icon: Smartphone, className: 'bg-primary/10 text-primary border-primary/20' },
  file:   { label: 'Servidor', icon: Server,     className: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  remote: { label: 'Aluguel',  icon: Wifi,       className: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
};

const getTypeMeta = (type: string) => typeMeta[type] || typeMeta.imei;
import { InfoCard } from '@/shared/components/ui/info-card';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';
import { useToast } from '@/shared/hooks/use-toast';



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
      <div className="space-y-5 md:space-y-8">
        <div>
          <h1 className="font-heading text-2xl font-bold md:text-3xl">{t('orders.title')}</h1>
          <p className="text-sm md:text-base text-muted-foreground mt-1">{t('orders.subtitle')}</p>
        </div>
        <InfoCard
          title="Meus Pedidos"
          color="blue"
          lines={[
            '📦 <strong>Acompanhe:</strong> Veja o status dos seus pedidos IMEI, Servidor e Aluguel em tempo real.',
            '👁️ <strong>Detalhes:</strong> Clique em um pedido para ver resultado e informações completas.',
          ]}
        />

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="bg-muted/50 h-auto p-1 w-full grid grid-cols-4">
            <TabsTrigger value="all" className="text-[11px] md:text-sm gap-1 px-1 py-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Package className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Todos</span>
            </TabsTrigger>
            <TabsTrigger value="imei" className="text-[11px] md:text-sm gap-1 px-1 py-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Smartphone className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">IMEI</span>
            </TabsTrigger>
            <TabsTrigger value="server" className="text-[11px] md:text-sm gap-1 px-1 py-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Server className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Servidor</span>
            </TabsTrigger>
            <TabsTrigger value="remote" className="text-[11px] md:text-sm gap-1 px-1 py-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Wifi className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Aluguel</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {isLoading ? (
          <div className="space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}</div>
        ) : (
          <>
            {/* Desktop table */}
            <Card className="border-0 shadow-sm hidden md:block">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border/50">
                        <th className="text-left p-4 text-sm text-muted-foreground font-medium">ID</th>
                        <th className="text-left p-4 text-sm text-muted-foreground font-medium">Serviço</th>
                        <th className="text-left p-4 text-sm text-muted-foreground font-medium">Tipo</th>
                        <th className="text-left p-4 text-sm text-muted-foreground font-medium">IMEI</th>
                        <th className="text-left p-4 text-sm text-muted-foreground font-medium">Status</th>
                        <th className="text-left p-4 text-sm text-muted-foreground font-medium">Data</th>
                        <th className="p-4" />
                      </tr>
                    </thead>
                    <tbody>
                      {displayOrders.map((order) => {
                        const tm = getTypeMeta(order.order_type);
                        const TIcon = tm.icon;
                        return (
                        <tr key={order.id} className={`border-b border-border/30 hover:bg-muted/30 ${
                          order.status === 'completed' ? 'bg-success/5' :
                          order.status === 'processing' ? 'bg-warning/5' :
                          order.status === 'pending' ? 'bg-blue-500/5' :
                          order.status === 'cancelled' || order.status === 'rejected' ? 'bg-destructive/5' : ''
                        }`}>
                          <td className="p-4 font-mono text-sm">{order.dhrufusion_order_id || order.id.slice(0, 8)}</td>
                          <td className="p-4 font-medium text-sm max-w-[250px] truncate">{order.service_name}</td>
                          <td className="p-4">
                            <Badge variant="outline" className={`text-[11px] gap-1 ${tm.className}`}>
                              <TIcon className="h-3 w-3" />
                              {tm.label}
                            </Badge>
                          </td>
                          <td className="p-4 font-mono text-sm">{order.imei || '—'}</td>
                          <td className="p-4">
                            <Badge variant="outline" className={`text-xs ${statusColors[order.status] || ''}`}>
                              {statusLabels[order.status] || order.status}
                            </Badge>
                          </td>
                          <td className="p-4 text-sm text-muted-foreground">{new Date(order.created_at).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
                          <td className="p-4 text-right">
                            <Button variant="ghost" size="sm" onClick={() => handleViewDetails(order)} className="text-sm gap-2">
                              <Eye className="h-4 w-4" /> Detalhes
                            </Button>
                          </td>
                        </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Mobile card list */}
            <div className="md:hidden space-y-2">
              {displayOrders.map((order) => {
                const tm = getTypeMeta(order.order_type);
                const TIcon = tm.icon;
                return (
                <Card key={order.id} className={`border-0 shadow-sm ${
                  order.status === 'completed' ? 'bg-success/5 border-l-2 border-l-success/40' :
                  order.status === 'processing' ? 'bg-warning/5 border-l-2 border-l-warning/40' :
                  order.status === 'pending' ? 'bg-blue-500/5 border-l-2 border-l-blue-500/40' :
                  'bg-destructive/5 border-l-2 border-l-destructive/40'
                }`} onClick={() => handleViewDetails(order)}>
                  <CardContent className="p-3">
                    <div className="flex items-center gap-2.5">
                      <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${
                        order.status === 'completed' ? 'bg-success/10' :
                        order.status === 'processing' ? 'bg-primary/10' :
                        order.status === 'pending' ? 'bg-blue-500/10' : 'bg-destructive/10'
                      }`}>
                        <Zap className={`h-4 w-4 ${
                          order.status === 'completed' ? 'text-success' :
                          order.status === 'processing' ? 'text-primary' :
                          order.status === 'pending' ? 'text-blue-400' : 'text-destructive'
                        }`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium truncate">{order.service_name}</p>
                        <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                          <Badge variant="outline" className={`text-[10px] px-1.5 py-0 h-5 gap-0.5 shrink-0 ${tm.className}`}>
                            <TIcon className="h-2.5 w-2.5" />
                            {tm.label}
                          </Badge>
                          <Badge variant="outline" className={`text-[10px] px-1.5 py-0 h-5 shrink-0 ${statusColors[order.status] || ''}`}>
                            {statusLabels[order.status] || order.status}
                          </Badge>
                          <span className="text-[10px] text-muted-foreground ml-auto">{new Date(order.created_at).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                );
              })}
            </div>
          </>
        )}
      </div>

      <Dialog open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
        <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto p-0">
          <div className="p-5 pb-0">
            <DialogHeader>
              <DialogTitle className="text-lg font-heading font-bold">Detalhes do Pedido</DialogTitle>
            </DialogHeader>
          </div>
          {selectedOrder && (
            <div className="space-y-0">
              {/* Service & Type */}
              <div className="grid grid-cols-2 gap-x-4 gap-y-0 px-5 py-3 border-b border-border/40">
                <div>
                  <p className="text-[11px] text-muted-foreground mb-0.5">Serviço</p>
                  <p className="text-sm font-medium leading-snug">{selectedOrder.service_name}</p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground mb-0.5">Tipo</p>
                  <p className="text-sm font-medium">{selectedOrder.order_type === 'file' ? 'Arquivo' : 'IMEI'}</p>
                </div>
              </div>

              {/* IMEI & Status */}
              <div className="grid grid-cols-2 gap-x-4 px-5 py-3 border-b border-border/40">
                <div>
                  <p className="text-[11px] text-muted-foreground mb-0.5">IMEI</p>
                  <p className="text-sm font-mono">{selectedOrder.imei || '—'}</p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground mb-0.5">Status</p>
                  <Badge variant="outline" className={`text-xs mt-0.5 ${statusColors[selectedOrder.status] || ''}`}>
                    {statusLabels[selectedOrder.status] || selectedOrder.status}
                  </Badge>
                </div>
              </div>

              {/* Ref & Date */}
              <div className="grid grid-cols-2 gap-x-4 px-5 py-3 border-b border-border/40">
                <div>
                  <p className="text-[11px] text-muted-foreground mb-0.5">Ref</p>
                  <p className="text-sm font-mono">{selectedOrder.dhrufusion_order_id || '—'}</p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground mb-0.5">Data</p>
                  <p className="text-sm">{new Date(selectedOrder.created_at).toLocaleString('pt-BR')}</p>
                </div>
              </div>

              {/* Result */}
              {selectedOrder.result && (
                <div className="px-5 py-3 border-b border-border/40">
                  <p className="text-[11px] text-muted-foreground mb-1.5">Resultado</p>
                  <pre className="bg-muted/60 border border-border/50 p-3 rounded-lg text-xs font-mono whitespace-pre-wrap break-all leading-relaxed">{selectedOrder.result}</pre>
                </div>
              )}

              {/* DhruFusion Details */}
              {selectedOrder.dhrufusion_order_id && (
                <div className="px-5 py-4">
                  <p className="text-[11px] text-muted-foreground mb-2 flex items-center gap-2">
                    Dados DhruFusion {loadingDetails && <Loader2 className="h-3 w-3 animate-spin" />}
                  </p>
                  {loadingDetails ? (
                    <div className="space-y-2">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-6 w-full rounded-md" />)}</div>
                  ) : dhruDetails ? renderDhruDetails(dhruDetails) : (
                    <p className="text-sm text-muted-foreground">Nenhum dado retornado.</p>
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
