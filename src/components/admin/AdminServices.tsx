import { useState } from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Search, Smartphone, FileText, Eye, Loader2, AlertTriangle, RefreshCw } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { parseDhruFusionError } from '@/lib/dhrufusionErrors';
import { useToast } from '@/hooks/use-toast';

interface DhruService {
  SERVICE_ID: string;
  SERVICE_NAME: string;
  CREDIT: string;
  TIME: string;
  GROUP_NAME?: string;
}

const normalizeService = (service: Record<string, unknown>): DhruService => ({
  SERVICE_ID: String(service.SERVICEID ?? service.SERVICE_ID ?? service.ID ?? ''),
  SERVICE_NAME: String(service.SERVICENAME ?? service.SERVICE_NAME ?? service.NAME ?? ''),
  CREDIT: String(service.CREDIT ?? service.CREDITS ?? service.PRICE ?? ''),
  TIME: String(service.TIME ?? service.DELIVERYTIME ?? service.TAT ?? ''),
  GROUP_NAME: String(service.GROUPNAME ?? service.GROUP_NAME ?? service.GROUP ?? ''),
});

const extractServiceList = (payload: unknown): DhruService[] => {
  const services: DhruService[] = [];
  const successArr = (payload as any)?.SUCCESS;
  if (Array.isArray(successArr) && successArr.length > 0) {
    const list = successArr[0]?.LIST;
    if (list && typeof list === 'object') {
      for (const group of Object.values(list) as any[]) {
        const groupName = group?.GROUPNAME || '';
        const svcMap = group?.SERVICES;
        if (svcMap && typeof svcMap === 'object') {
          for (const svc of Object.values(svcMap) as any[]) {
            const normalized = normalizeService({ ...svc, GROUPNAME: groupName });
            if (normalized.SERVICE_ID && normalized.SERVICE_NAME) services.push(normalized);
          }
        }
      }
    }
  }
  if (services.length > 0) return services;

  const source = (payload as any)?.LIST ?? (payload as any)?.list ?? payload;
  if (Array.isArray(source)) {
    return source.map((item: any) => normalizeService(item)).filter((item) => item.SERVICE_ID && item.SERVICE_NAME);
  }
  return [];
};

export const AdminServices = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [selectedService, setSelectedService] = useState<DhruService | null>(null);
  const [serviceDetails, setServiceDetails] = useState<any>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const { data: imeiServices = [], isLoading: loadingImei, error: imeiError, refetch: refetchImei } = useQuery({
    queryKey: ['admin', 'services', 'imei'],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('dhrufusion-services', {
        body: { action: 'imeiservicelist' },
      });
      if (error) { const parsed = await parseDhruFusionError(error); throw parsed; }
      return extractServiceList(data);
    },
    retry: false,
    refetchOnWindowFocus: false,
  });

  const { data: fileServices = [], isLoading: loadingFile, error: fileError, refetch: refetchFile } = useQuery({
    queryKey: ['admin', 'services', 'file'],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('dhrufusion-services', {
        body: { action: 'fileservicelist' },
      });
      if (error) { const parsed = await parseDhruFusionError(error); throw parsed; }
      return extractServiceList(data);
    },
    retry: false,
    refetchOnWindowFocus: false,
  });

  const apiError = (imeiError || fileError) as { message?: string; ipIssue?: boolean } | null;

  const filterServices = (services: DhruService[]) =>
    services.filter((s) => s.SERVICE_NAME?.toLowerCase().includes(search.toLowerCase()) || s.GROUP_NAME?.toLowerCase().includes(search.toLowerCase()));

  const handleViewDetails = async (service: DhruService) => {
    setSelectedService(service);
    setServiceDetails(null);
    setLoadingDetails(true);
    try {
      const { data, error } = await supabase.functions.invoke('dhrufusion-services', {
        body: { action: 'getimeiservicedetails', serviceId: service.SERVICE_ID },
      });
      if (error) throw error;
      setServiceDetails(data);
    } catch (err: any) {
      toast({ title: 'Erro', description: err.message || 'Falha ao carregar detalhes', variant: 'destructive' });
    } finally {
      setLoadingDetails(false);
    }
  };

  const renderServiceDetails = (data: any) => {
    if (!data) return null;
    const success = data?.SUCCESS?.[0] || data?.SUCCESS || data;
    if (!success || typeof success !== 'object') return <p className="text-muted-foreground">Sem dados.</p>;

    return (
      <div className="space-y-2 text-sm max-h-[400px] overflow-y-auto">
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

  const ServiceTable = ({ services, type }: { services: DhruService[]; type: 'imei' | 'file' }) => {
    const filtered = filterServices(services);
    return filtered.length === 0 ? (
      <p className="text-muted-foreground text-center py-12">Nenhum serviço encontrado.</p>
    ) : (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Grupo</TableHead>
            <TableHead>Serviço</TableHead>
            <TableHead>Créditos</TableHead>
            <TableHead>Tempo</TableHead>
            {type === 'imei' && <TableHead className="text-right">Ações</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {filtered.map((s) => (
            <TableRow key={s.SERVICE_ID}>
              <TableCell className="font-mono text-xs">{s.SERVICE_ID}</TableCell>
              <TableCell><Badge variant="secondary" className="text-xs">{s.GROUP_NAME || 'Geral'}</Badge></TableCell>
              <TableCell className="font-medium max-w-[250px] truncate">{s.SERVICE_NAME}</TableCell>
              <TableCell className="font-semibold text-primary">{s.CREDIT}</TableCell>
              <TableCell className="text-muted-foreground text-sm">{s.TIME || '—'}</TableCell>
              {type === 'imei' && (
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => handleViewDetails(s)}>
                    <Eye className="h-4 w-4 mr-1" /> Detalhes
                  </Button>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  };

  const isLoading = loadingImei || loadingFile;

  return (
    <div className="space-y-4">
      {apiError && (
        <Alert variant="destructive" className="border-destructive/30 bg-destructive/5">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{apiError.message}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Buscar serviço..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 bg-muted/50 border-0" />
        </div>
        <Button variant="outline" size="icon" onClick={() => { refetchImei(); refetchFile(); }}>
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex gap-3 text-sm text-muted-foreground">
        <span>IMEI: <strong className="text-foreground">{imeiServices.length}</strong> serviços</span>
        <span>Arquivo: <strong className="text-foreground">{fileServices.length}</strong> serviços</span>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
        </div>
      ) : (
        <Tabs defaultValue="imei">
          <TabsList>
            <TabsTrigger value="imei" className="gap-2">
              <Smartphone className="h-4 w-4" /> IMEI ({imeiServices.length})
            </TabsTrigger>
            <TabsTrigger value="file" className="gap-2">
              <FileText className="h-4 w-4" /> Arquivo ({fileServices.length})
            </TabsTrigger>
          </TabsList>
          <TabsContent value="imei" className="mt-4">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-0">
                <ServiceTable services={imeiServices} type="imei" />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="file" className="mt-4">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-0">
                <ServiceTable services={fileServices} type="file" />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      {/* Service Details Dialog */}
      <Dialog open={!!selectedService} onOpenChange={(open) => !open && setSelectedService(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-base">{selectedService?.SERVICE_NAME}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-3">
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <p className="text-xs text-muted-foreground">ID</p>
                <p className="font-mono font-bold">{selectedService?.SERVICE_ID}</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <p className="text-xs text-muted-foreground">Créditos</p>
                <p className="font-bold text-primary">{selectedService?.CREDIT}</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <p className="text-xs text-muted-foreground">Tempo</p>
                <p className="font-bold">{selectedService?.TIME || '—'}</p>
              </div>
            </div>

            {loadingDetails ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : serviceDetails ? (
              <>
                <p className="text-xs text-muted-foreground font-medium">Detalhes da API (getimeiservicedetails)</p>
                {renderServiceDetails(serviceDetails)}
              </>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
