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

interface CachedService {
  id: string;
  service_type: string;
  external_id: string;
  name: string;
  credit: number | null;
  group_name: string | null;
  extra_data: any;
}

const Services = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  // Busca serviços do cache (merged de todas as APIs)
  const { data: cachedServices = [], isLoading, error } = useQuery({
    queryKey: ['cached_services'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('cached_services')
        .select('*')
        .order('name');
      if (error) throw error;
      return (data || []) as CachedService[];
    },
    enabled: !!user,
  });

  const imeiServices = cachedServices.filter(s => s.service_type === 'imei');
  const fileServices = cachedServices.filter(s => s.service_type === 'file');

  const filterServices = (services: CachedService[]) =>
    services.filter(s =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      (s.group_name || '').toLowerCase().includes(search.toLowerCase())
    );

  const handleOrder = (service: CachedService) => {
    if (!user) { navigate('/login'); return; }
    const params = new URLSearchParams({
      serviceId: service.external_id,
      serviceName: service.name,
      credit: String(service.credit || '0'),
      time: service.extra_data?.TIME || service.extra_data?.DELIVERYTIME || '',
      type: service.service_type,
    });
    navigate(`/place-order?${params.toString()}`);
  };

  const ServiceCard = ({ service }: { service: CachedService }) => (
    <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <Badge variant="secondary" className="text-xs">{service.group_name || 'Geral'}</Badge>
          <span className="font-heading text-lg font-bold text-primary">
            {service.credit ?? '?'} {t('services.credits')}
          </span>
        </div>
        <CardTitle className="text-base font-semibold">{service.name}</CardTitle>
        <CardDescription className="text-xs">
          {t('services.time')}: {service.extra_data?.TIME || service.extra_data?.DELIVERYTIME || 'N/A'}
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        <Button size="sm" className="w-full" onClick={() => handleOrder(service)}>
          {t('services.order')}
        </Button>
      </CardContent>
    </Card>
  );

  // Mock services for non-logged users
  const mockImei = [
    { id: '1', service_type: 'imei', external_id: '1', name: 'iPhone Factory Unlock - AT&T', credit: 25, group_name: 'Apple', extra_data: { TIME: '1-3 days' } },
    { id: '2', service_type: 'imei', external_id: '2', name: 'Samsung Unlock - T-Mobile', credit: 15, group_name: 'Samsung', extra_data: { TIME: '1-24 hours' } },
  ];
  const mockFile = [
    { id: '101', service_type: 'file', external_id: '101', name: 'Samsung FRP Remove', credit: 20, group_name: 'Samsung', extra_data: { TIME: '1-24 hours' } },
  ];

  const displayImei = user ? imeiServices : mockImei;
  const displayFile = user ? fileServices : mockFile;
  const showLoading = user && isLoading;

  const content = (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold md:text-3xl">{t('services.title')}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t('services.subtitle')}</p>
      </div>

      {error && (
        <Alert variant="destructive" className="border-destructive/30 bg-destructive/5">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Falha ao carregar serviços</AlertTitle>
          <AlertDescription>{(error as any)?.message || 'Erro desconhecido'}</AlertDescription>
        </Alert>
      )}

      {user && !isLoading && cachedServices.length === 0 && (
        <Alert className="border-primary/30 bg-primary/5">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Nenhum serviço sincronizado ainda. O administrador precisa sincronizar as conexões API no painel admin.
          </AlertDescription>
        </Alert>
      )}

      <div className="max-w-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder={t('services.search')} value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 bg-muted/50 border-0" />
        </div>
      </div>

      {showLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : (
        <Tabs defaultValue="imei">
          <TabsList>
            <TabsTrigger value="imei" className="gap-2"><Smartphone className="h-4 w-4" />{t('services.imei')} ({filterServices(displayImei).length})</TabsTrigger>
            <TabsTrigger value="file" className="gap-2"><FileText className="h-4 w-4" />{t('services.file')} ({filterServices(displayFile).length})</TabsTrigger>
          </TabsList>
          <TabsContent value="imei" className="mt-6">
            {filterServices(displayImei).length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filterServices(displayImei).map(s => <ServiceCard key={s.id} service={s} />)}
              </div>
            ) : (
              <p className="py-12 text-center text-muted-foreground">{t('services.noResults')}</p>
            )}
          </TabsContent>
          <TabsContent value="file" className="mt-6">
            {filterServices(displayFile).length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filterServices(displayFile).map(s => <ServiceCard key={s.id} service={s} />)}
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
