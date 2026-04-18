import { useState } from 'react';
import { InfoCard } from '@/components/ui/info-card';
import { useLanguage } from '@/i18n/LanguageContext';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Search, Smartphone, FileText, Loader2, AlertTriangle, RefreshCw, Server, Wrench } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface CachedService {
  id: string;
  connection_id: string;
  service_type: string;
  external_id: string;
  name: string;
  credit: number | null;
  group_name: string | null;
  extra_data: any;
  synced_at: string;
}

export const AdminServices = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');

  const { data: services = [], isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'cached_services'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('cached_services')
        .select('*')
        .order('name');
      if (error) throw error;
      return (data || []) as CachedService[];
    },
  });

  // Fetch connections for name reference
  const { data: connections = [] } = useQuery({
    queryKey: ['api_connections'],
    queryFn: async () => {
      const { data, error } = await supabase.from('api_connections').select('id, name').order('name');
      if (error) throw error;
      return data || [];
    },
  });

  const connMap = Object.fromEntries(connections.map(c => [c.id, c.name]));

  // Mesma classificação por group_name usada na landing
  const IMEI_GROUPS = [
    'Apple iPhone Unlock', 'Apple Info & Check', 'Samsung Unlock', 'Samsung FRP',
    'Xiaomi Services', 'Huawei / Honor', 'LG & Google', 'Motorola Unlock',
    'Desbloqueio Internacional', 'Consultas IMEI',
  ];
  const SERVER_GROUPS = ['iCloud Remove', 'Bypass iOS'];
  const RENTAL_GROUPS = ['Aluguel de Ferramentas', 'Ferramentas & Ativações'];

  const imeiServices = services.filter(s => s.service_type === 'imei' && IMEI_GROUPS.includes(s.group_name || ''));
  const serverServices = services.filter(s => s.service_type === 'file' || SERVER_GROUPS.includes(s.group_name || ''));
  const rentalServices = services.filter(s => RENTAL_GROUPS.includes(s.group_name || ''));
  const fileServices = services.filter(s => s.service_type === 'file');

  const filterServices = (list: CachedService[]) =>
    list.filter(s =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      (s.group_name || '').toLowerCase().includes(search.toLowerCase()) ||
      s.external_id.includes(search)
    );

  const ServiceTable = ({ services }: { services: CachedService[] }) => {
    const filtered = filterServices(services);
    return filtered.length === 0 ? (
      <p className="text-muted-foreground text-center py-12">Nenhum serviço encontrado. Sincronize as conexões em Config. API.</p>
    ) : (
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="whitespace-nowrap">ID</TableHead>
              <TableHead className="whitespace-nowrap">Grupo</TableHead>
              <TableHead className="whitespace-nowrap">Serviço</TableHead>
              <TableHead className="whitespace-nowrap">Créditos</TableHead>
              <TableHead className="whitespace-nowrap">API</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map(s => (
              <TableRow key={s.id}>
                <TableCell className="font-mono text-xs whitespace-nowrap">{s.external_id}</TableCell>
                <TableCell><Badge variant="secondary" className="text-xs whitespace-nowrap">{s.group_name || 'Geral'}</Badge></TableCell>
                <TableCell className="font-medium max-w-[200px] truncate">{s.name}</TableCell>
                <TableCell className="font-semibold text-primary">{s.credit ?? '?'}</TableCell>
                <TableCell className="text-xs text-muted-foreground whitespace-nowrap">{connMap[s.connection_id] || '—'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <InfoCard
        title="Serviços Sincronizados"
        color="emerald"
        lines={[
          '📡 <strong>Sincronização:</strong> Serviços IMEI e File são importados automaticamente das suas conexões API.',
          '🔄 <strong>Atualizar:</strong> Configure novas conexões em "Config. API" e sincronize para ver novos serviços.',
        ]}
      />
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl md:text-3xl font-bold">Serviços Sincronizados</h1>
          <p className="text-sm md:text-base text-muted-foreground mt-1">Serviços de todas as conexões API</p>
        </div>
        <Button variant="outline" size="icon" className="shrink-0" onClick={() => refetch()}>
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>

      {error && (
        <Alert variant="destructive"><AlertTriangle className="h-4 w-4" /><AlertDescription>{(error as any)?.message}</AlertDescription></Alert>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Buscar serviço..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10 bg-muted/50 border-0" />
        </div>
      </div>

      <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
        <span>IMEI: <strong className="text-foreground">{imeiServices.length}</strong></span>
        <span>Servidor: <strong className="text-foreground">{serverServices.length}</strong></span>
        <span>Aluguel: <strong className="text-foreground">{rentalServices.length}</strong></span>
        <span>Total: <strong className="text-foreground">{services.length}</strong></span>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[...Array(6)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
      ) : (
        <Tabs defaultValue="imei">
          <TabsList className="w-full grid grid-cols-3">
            <TabsTrigger value="imei" className="gap-1.5 text-xs md:text-sm"><Smartphone className="h-4 w-4" />IMEI ({imeiServices.length})</TabsTrigger>
            <TabsTrigger value="server" className="gap-1.5 text-xs md:text-sm"><Server className="h-4 w-4" />Servidor ({serverServices.length})</TabsTrigger>
            <TabsTrigger value="rental" className="gap-1.5 text-xs md:text-sm"><Wrench className="h-4 w-4" />Aluguel ({rentalServices.length})</TabsTrigger>
          </TabsList>
          <TabsContent value="imei" className="mt-4">
            <Card className="border-0 shadow-sm"><CardContent className="p-0"><ServiceTable services={imeiServices} /></CardContent></Card>
          </TabsContent>
          <TabsContent value="server" className="mt-4">
            <Card className="border-0 shadow-sm"><CardContent className="p-0"><ServiceTable services={serverServices} /></CardContent></Card>
          </TabsContent>
          <TabsContent value="rental" className="mt-4">
            <Card className="border-0 shadow-sm"><CardContent className="p-0"><ServiceTable services={rentalServices} /></CardContent></Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
};
