import { useState } from 'react';
import { InfoCard } from '@/components/ui/info-card';
import { formatDateBR } from '@/lib/brazil-time';
import { statusColors } from '@/lib/order-utils';
import { mockOrders } from '@/lib/mockData';
import { useLanguage } from '@/i18n/LanguageContext';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, Eye, RefreshCw, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface AdminOrdersProps {
  orders: any[];
  ordersLoading: boolean;
  onRefresh: () => void;
}




export const AdminOrders = ({ orders, ordersLoading, onRefresh }: AdminOrdersProps) => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [dhruDetails, setDhruDetails] = useState<any>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const displayOrders = orders.length > 0 ? orders : mockOrders;

  const filteredOrders = displayOrders.filter((o) => {
    const matchSearch = !search || 
      o.service_name?.toLowerCase().includes(search.toLowerCase()) ||
      o.imei?.includes(search) ||
      o.dhrufusion_order_id?.includes(search) ||
      o.id?.includes(search);
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    return matchSearch && matchStatus;
  });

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
    if (!success || typeof success !== 'object') return <p className="text-muted-foreground">Sem dados disponíveis.</p>;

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

  return (
    <div className="space-y-4">
      <InfoCard
        title="Pedidos do Sistema"
        color="amber"
        lines={[
          '📦 <strong>Gestão:</strong> Visualize todos os pedidos IMEI/File, filtre por status e consulte detalhes na DhruFusion.',
          '🔄 <strong>Atualizar:</strong> Use o botão de refresh para buscar status atualizado diretamente da API.',
        ]}
      />
      {/* Filters */}
      <div className="flex flex-col gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Buscar por serviço, IMEI, ID..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 bg-muted/50 border-0 w-full" />
        </div>
        <div className="flex gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="flex-1 sm:w-[160px] sm:flex-none bg-muted/50 border-0">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="pending">Pendente</SelectItem>
              <SelectItem value="processing">Processando</SelectItem>
              <SelectItem value="completed">Concluído</SelectItem>
              <SelectItem value="cancelled">Cancelado</SelectItem>
              <SelectItem value="rejected">Rejeitado</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" className="shrink-0" onClick={onRefresh}>
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Table */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-0">
          {ordersLoading ? (
            <div className="p-4 space-y-3">
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : filteredOrders.length === 0 ? (
            <p className="text-muted-foreground text-center py-12">Nenhum pedido encontrado.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="whitespace-nowrap">Ref DhruFusion</TableHead>
                    <TableHead className="whitespace-nowrap">{t('orders.service')}</TableHead>
                    <TableHead className="whitespace-nowrap">Tipo</TableHead>
                    <TableHead className="whitespace-nowrap">IMEI</TableHead>
                    <TableHead className="whitespace-nowrap">{t('orders.status')}</TableHead>
                    <TableHead className="whitespace-nowrap">{t('orders.date')}</TableHead>
                    <TableHead className="text-right whitespace-nowrap">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-mono text-xs whitespace-nowrap">{order.dhrufusion_order_id || order.id.slice(0, 8)}</TableCell>
                      <TableCell className="font-medium max-w-[200px] truncate">{order.service_name}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">{order.order_type === 'file' ? 'Arquivo' : 'IMEI'}</Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs whitespace-nowrap">{order.imei || '—'}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={statusColors[order.status] || ''}>{order.status}</Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm whitespace-nowrap">{formatDateBR(order.created_at)}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" onClick={() => handleViewDetails(order)}>
                          <Eye className="h-4 w-4 mr-1" /> Detalhes
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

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
                    <p className="text-xs text-muted-foreground">Clique para carregar os dados do DhruFusion.</p>
                  )}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
