import { useState } from 'react';
import { formatDateBR } from '@/shared/lib/brazil-time';
import { statusColors, statusLabels } from '@/features/orders/lib/order-utils';
import { mockOrders } from '@/shared/lib/mockData';
import { useLanguage } from '@/shared/i18n/LanguageContext';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { Search, Eye, RefreshCw, Loader2, Package, Clock, CheckCircle2, XCircle, AlertTriangle, Hash, Smartphone, FileText, Server, Wifi } from 'lucide-react';

const typeMeta: Record<string, { label: string; icon: typeof Smartphone; className: string }> = {
  imei:   { label: 'IMEI',     icon: Smartphone, className: 'bg-primary/10 text-primary border-primary/20' },
  file:   { label: 'Servidor', icon: Server,     className: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  remote: { label: 'Aluguel',  icon: Wifi,       className: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
};
const getTypeMeta = (type: string) => typeMeta[type] || typeMeta.imei;
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/shared/hooks/use-toast';

interface AdminOrdersProps {
  orders: any[];
  ordersLoading: boolean;
  onRefresh: () => void;
}

const statusIcons: Record<string, React.ReactNode> = {
  pending: <Clock className="h-4 w-4" />,
  processing: <Loader2 className="h-4 w-4 animate-spin" />,
  completed: <CheckCircle2 className="h-4 w-4" />,
  cancelled: <XCircle className="h-4 w-4" />,
  rejected: <AlertTriangle className="h-4 w-4" />,
};

export const AdminOrders = ({ orders, ordersLoading, onRefresh }: AdminOrdersProps) => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'imei' | 'file' | 'remote'>('all');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [dhruDetails, setDhruDetails] = useState<any>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const displayOrders = orders.length > 0 ? orders : mockOrders;

  const stats = {
    total: displayOrders.length,
    pending: displayOrders.filter(o => o.status === 'pending').length,
    processing: displayOrders.filter(o => o.status === 'processing').length,
    completed: displayOrders.filter(o => o.status === 'completed').length,
    cancelled: displayOrders.filter(o => o.status === 'cancelled' || o.status === 'rejected').length,
  };

  const filteredOrders = displayOrders.filter((o) => {
    const q = search.toLowerCase();
    const matchSearch = !search ||
      o.service_name?.toLowerCase().includes(q) ||
      o.imei?.includes(search) ||
      o.dhrufusion_order_id?.includes(search) ||
      o.id?.includes(search);
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    const matchType = typeFilter === 'all' || (o.order_type || 'imei') === typeFilter;
    return matchSearch && matchStatus && matchType;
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

  const statCards = [
    { label: 'Total', value: stats.total, icon: Package, color: 'text-primary', bg: 'bg-primary/10', filter: 'all' },
    { label: 'Pendentes', value: stats.pending, icon: Clock, color: 'text-warning', bg: 'bg-warning/10', filter: 'pending' },
    { label: 'Processando', value: stats.processing, icon: Loader2, color: 'text-blue-400', bg: 'bg-blue-500/10', filter: 'processing' },
    { label: 'Concluídos', value: stats.completed, icon: CheckCircle2, color: 'text-success', bg: 'bg-success/10', filter: 'completed' },
    { label: 'Cancelados', value: stats.cancelled, icon: XCircle, color: 'text-destructive', bg: 'bg-destructive/10', filter: 'cancelled' },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold font-heading">Pedidos</h2>
          <p className="text-xs text-muted-foreground">{filteredOrders.length} de {displayOrders.length} pedidos</p>
        </div>
        <Button variant="outline" size="sm" onClick={onRefresh} className="gap-2">
          <RefreshCw className="h-4 w-4" />
          Atualizar
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-5 gap-2">
        {statCards.map((s) => (
          <button
            key={s.filter}
            onClick={() => setStatusFilter(s.filter)}
            className={`flex flex-col items-center gap-1 p-2.5 rounded-xl transition-all ${
              statusFilter === s.filter ? 'ring-2 ring-primary bg-card' : 'bg-card/50 hover:bg-card'
            }`}
          >
            <div className={`h-8 w-8 rounded-lg ${s.bg} flex items-center justify-center`}>
              <s.icon className={`h-4 w-4 ${s.color}`} />
            </div>
            <span className="text-lg font-bold">{s.value}</span>
            <span className="text-[10px] text-muted-foreground leading-tight">{s.label}</span>
          </button>
        ))}
      </div>

      {/* Type filter tabs */}
      <div className="grid grid-cols-4 gap-1 p-1 bg-muted/40 rounded-lg">
        {([
          { v: 'all',    label: 'Todos',    Icon: Package },
          { v: 'imei',   label: 'IMEI',     Icon: Smartphone },
          { v: 'file',   label: 'Servidor', Icon: Server },
          { v: 'remote', label: 'Aluguel',  Icon: Wifi },
        ] as const).map(({ v, label, Icon }) => (
          <button
            key={v}
            onClick={() => setTypeFilter(v)}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-md text-xs font-medium transition-all ${
              typeFilter === v ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span className="truncate">{label}</span>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar por serviço, IMEI, ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 bg-card border-border/50"
        />
      </div>

      {/* Order Cards */}
      <div className="space-y-2">
        {ordersLoading ? (
          [...Array(5)].map((_, i) => (
            <Card key={i} className="border-border/30">
              <CardContent className="p-4 space-y-3">
                <Skeleton className="h-5 w-3/4" />
                <div className="flex gap-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-16" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : filteredOrders.length === 0 ? (
          <Card className="border-border/30">
            <CardContent className="p-12 text-center">
              <Package className="h-10 w-10 mx-auto text-muted-foreground/30 mb-3" />
              <p className="text-muted-foreground">Nenhum pedido encontrado.</p>
            </CardContent>
          </Card>
        ) : (
          filteredOrders.map((order) => (
            <Card
              key={order.id}
              className="border-border/30 hover:border-border/60 transition-colors cursor-pointer active:scale-[0.99]"
              onClick={() => handleViewDetails(order)}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    {/* Service name */}
                    <p className="font-medium text-sm truncate mb-1.5">{order.service_name}</p>

                    {/* Ref + Type row */}
                    <div className="flex items-center gap-2 mb-2">
                      <span className="flex items-center gap-1 text-xs text-muted-foreground font-mono">
                        <Hash className="h-3 w-3" />
                        {order.dhrufusion_order_id || order.id.slice(0, 8)}
                      </span>
                      <Badge variant="outline" className={`text-[10px] px-1.5 py-0 h-5 gap-1 ${getTypeMeta(order.order_type).className}`}>
                        {(() => { const TIcon = getTypeMeta(order.order_type).icon; return <TIcon className="h-3 w-3" />; })()}
                        {getTypeMeta(order.order_type).label}
                      </Badge>
                    </div>

                    {/* IMEI if exists */}
                    {order.imei && (
                      <p className="text-xs font-mono text-muted-foreground mb-2">
                        IMEI: {order.imei}
                      </p>
                    )}

                    {/* Status + Date row */}
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className={`text-[11px] gap-1 ${statusColors[order.status] || ''}`}>
                        {statusIcons[order.status]}
                        {statusLabels[order.status] || order.status}
                      </Badge>
                      <span className="text-[11px] text-muted-foreground">{formatDateBR(order.created_at)}</span>
                    </div>
                  </div>

                  <Button variant="ghost" size="icon" className="shrink-0 h-8 w-8 text-muted-foreground">
                    <Eye className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Order Details Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Package className="h-5 w-5 text-primary" />
              Detalhes do Pedido
            </DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              {/* Service header */}
              <div className="p-3 rounded-xl bg-muted/30 border border-border/30">
                <p className="font-medium text-sm mb-1">{selectedOrder.service_name}</p>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className={`text-xs gap-1 ${statusColors[selectedOrder.status] || ''}`}>
                    {statusIcons[selectedOrder.status]}
                    {statusLabels[selectedOrder.status] || selectedOrder.status}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {selectedOrder.order_type === 'file' ? 'Arquivo' : 'IMEI'}
                  </Badge>
                </div>
              </div>

              {/* Info grid */}
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="p-3 rounded-lg bg-muted/20">
                  <p className="text-muted-foreground text-[11px] mb-0.5">Ref DhruFusion</p>
                  <p className="font-mono text-xs font-medium">{selectedOrder.dhrufusion_order_id || '—'}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/20">
                  <p className="text-muted-foreground text-[11px] mb-0.5">IMEI</p>
                  <p className="font-mono text-xs font-medium">{selectedOrder.imei || '—'}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/20">
                  <p className="text-muted-foreground text-[11px] mb-0.5">Data</p>
                  <p className="text-xs font-medium">{new Date(selectedOrder.created_at).toLocaleString('pt-BR')}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/20">
                  <p className="text-muted-foreground text-[11px] mb-0.5">Tipo</p>
                  <p className="text-xs font-medium">{selectedOrder.order_type === 'file' ? 'Arquivo' : 'IMEI'}</p>
                </div>
              </div>

              {selectedOrder.result && (
                <div>
                  <p className="text-muted-foreground text-xs mb-1 font-medium">Resultado</p>
                  <pre className="bg-muted/30 border border-border/30 p-3 rounded-xl text-xs font-mono whitespace-pre-wrap break-all">{selectedOrder.result}</pre>
                </div>
              )}

              {selectedOrder.dhrufusion_order_id && (
                <div>
                  <p className="text-muted-foreground text-xs mb-2 font-medium flex items-center gap-2">
                    Dados DhruFusion
                    {loadingDetails && <Loader2 className="h-3 w-3 animate-spin" />}
                  </p>
                  <div className="bg-muted/20 rounded-xl p-3 border border-border/30">
                    {loadingDetails ? (
                      <div className="space-y-2">
                        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-6 w-full" />)}
                      </div>
                    ) : dhruDetails ? (
                      renderDhruDetails(dhruDetails)
                    ) : (
                      <p className="text-xs text-muted-foreground text-center py-2">Carregando dados...</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
