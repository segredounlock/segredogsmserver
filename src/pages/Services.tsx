import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/i18n/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Search, Smartphone, FileText, Loader2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface DhruService {
  SERVICE_ID: string;
  SERVICE_NAME: string;
  CREDIT: string;
  TIME: string;
  GROUP_NAME?: string;
}

const Services = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const { data: imeiServices = [], isLoading: loadingImei } = useQuery({
    queryKey: ['services', 'imei'],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('dhrufusion-services', {
        body: null,
        method: 'GET',
      });
      if (error) throw error;
      // DhruFusion returns services as an array or object
      const list = Array.isArray(data) ? data : data?.LIST || data?.list || [];
      return list as DhruService[];
    },
    enabled: !!user,
  });

  const { data: fileServices = [], isLoading: loadingFile } = useQuery({
    queryKey: ['services', 'file'],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('dhrufusion-services?action=getfileservicelist', {
        body: null,
        method: 'GET',
      });
      if (error) throw error;
      const list = Array.isArray(data) ? data : data?.LIST || data?.list || [];
      return list as DhruService[];
    },
    enabled: !!user,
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
    <Card className="hover:shadow-md transition-shadow">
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

  // Fallback mock data for non-authenticated view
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

  const displayImei = user ? imeiServices : mockImeiServices;
  const displayFile = user ? fileServices : mockFileServices;
  const isLoading = user ? (loadingImei || loadingFile) : false;

  return (
    <Layout>
      <div className="container py-12">
        <div className="mb-8 text-center">
          <h1 className="font-heading text-3xl font-bold md:text-4xl">{t('services.title')}</h1>
          <p className="mt-2 text-muted-foreground">{t('services.subtitle')}</p>
        </div>

        <div className="mx-auto mb-8 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={t('services.search')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <Tabs defaultValue="imei" className="mx-auto max-w-4xl">
            <TabsList className="grid w-full grid-cols-2">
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
    </Layout>
  );
};

export default Services;
