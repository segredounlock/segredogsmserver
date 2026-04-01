import { useState } from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Search, Smartphone, FileText } from 'lucide-react';

// Placeholder data — will be replaced by API calls
const mockImeiServices = [
  { id: '1', name: 'iPhone Factory Unlock - AT&T', price: 25, time: '1-3 days', category: 'Apple' },
  { id: '2', name: 'Samsung Unlock - T-Mobile', price: 15, time: '1-24 hours', category: 'Samsung' },
  { id: '3', name: 'iPhone Factory Unlock - Verizon', price: 30, time: '1-5 days', category: 'Apple' },
  { id: '4', name: 'Motorola Unlock - All Carriers', price: 12, time: '1-12 hours', category: 'Motorola' },
  { id: '5', name: 'LG Unlock - Sprint', price: 18, time: '1-3 days', category: 'LG' },
  { id: '6', name: 'Huawei Unlock - All Networks', price: 10, time: '1-6 hours', category: 'Huawei' },
];

const mockFileServices = [
  { id: '101', name: 'Samsung FRP Remove', price: 20, time: '1-24 hours', category: 'Samsung' },
  { id: '102', name: 'iPhone iCloud Remove', price: 50, time: '3-7 days', category: 'Apple' },
];

const Services = () => {
  const { t } = useLanguage();
  const [search, setSearch] = useState('');

  const filterServices = (services: typeof mockImeiServices) =>
    services.filter((s) => s.name.toLowerCase().includes(search.toLowerCase()));

  const ServiceCard = ({ service }: { service: typeof mockImeiServices[0] }) => (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <Badge variant="secondary" className="text-xs">{service.category}</Badge>
          <span className="font-heading text-lg font-bold text-primary">${service.price}</span>
        </div>
        <CardTitle className="text-base font-semibold">{service.name}</CardTitle>
        <CardDescription className="text-xs">{t('services.time')}: {service.time}</CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        <Button size="sm" className="w-full">{t('services.order')}</Button>
      </CardContent>
    </Card>
  );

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
            {filterServices(mockImeiServices).length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filterServices(mockImeiServices).map((s) => <ServiceCard key={s.id} service={s} />)}
              </div>
            ) : (
              <p className="py-12 text-center text-muted-foreground">{t('services.noResults')}</p>
            )}
          </TabsContent>
          <TabsContent value="file" className="mt-6">
            {filterServices(mockFileServices).length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filterServices(mockFileServices).map((s) => <ServiceCard key={s.id} service={s} />)}
              </div>
            ) : (
              <p className="py-12 text-center text-muted-foreground">{t('services.noResults')}</p>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

export default Services;
