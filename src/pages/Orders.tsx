import { useState } from 'react';
import { mockOrders } from '@/lib/mockData';
import { useLanguage } from '@/i18n/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Package, Eye, LogIn, Loader2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';

const statusColors: Record<string, string> = {
  pending: 'bg-warning/10 text-warning border-warning/20',
  processing: 'bg-primary/10 text-primary border-primary/20',
  completed: 'bg-success/10 text-success border-success/20',
  cancelled: 'bg-destructive/10 text-destructive border-destructive/20',
  rejected: 'bg-destructive/10 text-destructive border-destructive/20',
};

const Orders = () => {
  const { t } = useLanguage();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [dhruDetails, setDhruDetails] = useState<any>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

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

  const displayOrders = orders.length > 0 ? orders : mockOrders;

  const getStatusLabel = (status: string) => {
    const key = `orders.status.${status}` as any;
    return t(key);
  };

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
        toast({ title: 'Erro', description: err.message || 'Falha ao consultar DhruFusion', variant: 'destructive' });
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
              <span className="font-medium text-right max-w-[60%] break-all">{String(value)}</span>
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
          <p className="text-muted-foreground">Please sign in to view your orders.</p>
          <Button asChild><Link to="/login">{t('nav.login')}</Link></Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold md:text-3xl">{t('orders.title')}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t('orders.subtitle')}</p>
        </div>

        {isLoading ? (
          <p className="text-center text-muted-foreground py-12">{t('common.loading')}</p>
        ) : (orders.length > 0 ? orders : mockOrders).length > 0 ? (
          (() => { const displayOrders = orders.length > 0 ? orders : mockOrders; return (
          <Card className="border-0 shadow-sm">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('orders.id')}</TableHead>
                    <TableHead>{t('orders.service')}</TableHead>
                    <TableHead>{t('orders.imei')}</TableHead>
                    <TableHead>{t('orders.status')}</TableHead>
                    <TableHead>{t('orders.date')}</TableHead>
                    <TableHead className="text-right" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-mono text-sm">{order.dhrufusion_order_id || order.id.slice(0, 8)}</TableCell>
                      <TableCell className="font-medium">{order.service_name}</TableCell>
                      <TableCell className="font-mono text-sm">{order.imei || '-'}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={statusColors[order.status] || ''}>
                          {getStatusLabel(order.status)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Date(order.created_at).toLocaleDateString('pt-BR')}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" onClick={() => handleViewDetails(order)}>
                          <Eye className="h-4 w-4 mr-1" />
                          {t('orders.details')}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-0 shadow-sm">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Package className="h-12 w-12 text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">{t('orders.empty')}</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Order Details Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Detalhes do Pedido</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-muted-foreground text-xs">Serviço</p>
                  <p className="font-medium">{selectedOrder.service_name}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Tipo</p>
                  <p className="font-medium">{selectedOrder.order_type === 'file' ? 'Arquivo' : 'IMEI'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">IMEI</p>
                  <p className="font-mono">{selectedOrder.imei || '—'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Status</p>
                  <Badge variant="outline" className={statusColors[selectedOrder.status] || ''}>{selectedOrder.status}</Badge>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Ref DhruFusion</p>
                  <p className="font-mono text-xs">{selectedOrder.dhrufusion_order_id || '—'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Data</p>
                  <p>{new Date(selectedOrder.created_at).toLocaleString('pt-BR')}</p>
                </div>
              </div>

              {selectedOrder.result && (
                <div>
                  <p className="text-muted-foreground text-xs mb-1">Resultado</p>
                  <pre className="bg-muted p-3 rounded-lg text-xs font-mono whitespace-pre-wrap break-all">{selectedOrder.result}</pre>
                </div>
              )}

              {selectedOrder.dhrufusion_order_id && (
                <div>
                  <p className="text-muted-foreground text-xs mb-2 flex items-center gap-2">
                    Dados DhruFusion
                    {loadingDetails && <Loader2 className="h-3 w-3 animate-spin" />}
                  </p>
                  {loadingDetails ? (
                    <div className="space-y-2">
                      {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-6 w-full" />)}
                    </div>
                  ) : dhruDetails ? (
                    renderDhruDetails(dhruDetails)
                  ) : (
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
