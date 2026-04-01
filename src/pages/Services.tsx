import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/i18n/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Search, Smartphone, FileText, Loader2, AlertTriangle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { parseDhruFusionError } from '@/lib/dhrufusionErrors';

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
            if (normalized.SERVICE_ID && normalized.SERVICE_NAME) {
              services.push(normalized);
            }
          }
        }
      }
    }
  }

  if (services.length > 0) return services;

  const source =
    (payload as any)?.LIST ??
    (payload as any)?.list ??
    payload;

  if (Array.isArray(source)) {
    return source
      .map((item: any) => normalizeService(item))
      .filter((item) => item.SERVICE_ID && item.SERVICE_NAME);
  }

  return [];
};

const Services = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const { data: imeiServices = [], isLoading: loadingImei, error: imeiError } = useQuery({
    queryKey: ['services', 'imei'],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('dhrufusion-services', {
        body: { action: 'imeiservicelist' },
      });
      if (error) {
        const parsed = await parseDhruFusionError(error);
        throw parsed;
      }
      return extractServiceList(data);
    },
    enabled: !!user,
    retry: false,
    refetchOnWindowFocus: false,
  });

  const { data: fileServices = [], isLoading: loadingFile, error: fileError } = useQuery({
    queryKey: ['services', 'file'],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('dhrufusion-services', {
        body: { action: 'fileservicelist' },
      });
      if (error) {
        const parsed = await parseDhruFusionError(error);
        throw parsed;
      }
      return extractServiceList(data);
    },
    enabled: !!user,
    retry: false,
    refetchOnWindowFocus: false,
  });

  const filterServices = (services: DhruService[]) =>
    services.filter((s) => s.SERVICE_NAME?.toLowerCase().includes(search.toLowerCase()));

  const handleOrder = (service: DhruService, type: 'imei' | 'file') => {
    if (!user) {
      navigate('/login');
      return;
    }
    const params = new URLSearchParams({
      serviceId: service.SERVICE_ID,
      serviceName: service.SERVICE_NAME,
      credit: service.CREDIT,
      time: service.TIME || '',
      type,
    });
    navigate(`/place-order?${params.toString()}`);
  };

  const ServiceCard = ({ service, type }: { service: DhruService; type: 'imei' | 'file' }) => (
    <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <Badge variant="secondary" className="text-xs">{service.GROUP_NAME || 'General'}</Badge>
          <span className="font-heading text-lg font-bold text-primary">
            {service.CREDIT} {t('services.credits')}
          </span>
        </div>
        <CardTitle className="text-base font-semibold">{service.SERVICE_NAME}</CardTitle>
        <CardDescription className="text-xs">{t('services.time')}: {service.TIME || 'N/A'}</CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        <Button size="sm" className="w-full" onClick={() => handleOrder(service, type)}>
          {t('services.order')}
        </Button>
      </CardContent>
    </Card>
  );

  const mockImeiServices: DhruService[] = [
    { SERVICE_ID: '1', SERVICE_NAME: 'iPhone Factory Unlock - AT&T', CREDIT: '25', TIME: '1-3 days', GROUP_NAME: 'Apple' },
    { SERVICE_ID: '2', SERVICE_NAME: 'Samsung Unlock - T-Mobile', CREDIT: '15', TIME: '1-24 hours', GROUP_NAME: 'Samsung' },
    { SERVICE_ID: '3', SERVICE_NAME: 'iPhone Factory Unlock - Verizon', CREDIT: '30', TIME: '1-5 days', GROUP_NAME: 'Apple' },
    { SERVICE_ID: '4', SERVICE_NAME: 'Motorola Unlock - All Carriers', CREDIT: '12', TIME: '1-12 hours', GROUP_NAME: 'Motorola' },
  ];
  const mockFileServices: DhruService[] = [
    { SERVICE_ID: '101', SERVICE_NAME: 'Samsung FRP Remove', CREDIT: '20', TIME: '1-24 hours', GROUP_NAME: 'Samsung' },
    { SERVICE_ID: '102', SERVICE_NAME: 'iPhone iCloud Remove', CREDIT: '50', TIME: '3-7 days', GROUP_NAME: 'Apple' },
  ];

  const servicesError = (imeiError || fileError) as { message?: string; ipIssue?: boolean } | null;
  const displayImei = user ? imeiServices : mockImeiServices;
  const displayFile = user ? fileServices : mockFileServices;
  const isLoading = user ? (loadingImei || loadingFile) : false;

  const content = (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold md:text-3xl">{t('services.title')}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t('services.subtitle')}</p>
      </div>

      {servicesError && (
        <Alert variant="destructive" className="border-destructive/30 bg-destructive/5">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>{servicesError.ipIssue ? 'DhruFusion — IP não autorizado' : 'Falha ao carregar serviços'}</AlertTitle>
          <AlertDescription>
            {servicesError.ipIssue
              ? 'O backend ainda não está autorizado no DhruFusion. Vá em Perfil → API Access, clique em “Restabelecer/Renovar” e recarregue a página.'
              : servicesError.message}
          </AlertDescription>
        </Alert>
      )}

      <div className="max-w-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={t('services.search')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 bg-muted/50 border-0"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <Tabs defaultValue="imei">
          <TabsList>
            <TabsTrigger value="imei" className="gap-2">
              <Smartphone className="h-4 w-4" />
              {t('services.imei')}
            </TabsTrigger>
            <TabsTrigger value="file" className="gap-2">
              <FileText className="h-4 w-4" />
              {t('services.file')}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="imei" className="mt-6">
            {filterServices(displayImei).length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filterServices(displayImei).map((s) => <ServiceCard key={s.SERVICE_ID} service={s} type="imei" />)}
              </div>
            ) : (
              <p className="py-12 text-center text-muted-foreground">{t('services.noResults')}</p>
            )}
          </TabsContent>
          <TabsContent value="file" className="mt-6">
            {filterServices(displayFile).length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filterServices(displayFile).map((s) => <ServiceCard key={s.SERVICE_ID} service={s} type="file" />)}
              </div>
            ) : (
              <p className="py-12 text-center text-muted-foreground">{t('services.noResults')}</p>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );

  return user ? <DashboardLayout>{content}</DashboardLayout> : <Layout><div className="container py-12">{content}</div></Layout>;
};

export default Services;