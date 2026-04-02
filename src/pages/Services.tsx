import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/i18n/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Search, Smartphone, Server, Upload, Loader2, AlertTriangle, ChevronDown, ChevronRight, Tag } from 'lucide-react';
import { InfoCard } from '@/components/ui/info-card';
import { CategoryCarousel } from '@/components/CategoryCarousel';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { extractBrand, extractBrandsFromServices } from '@/lib/service-categories';

interface CachedService {
  id: string;
  service_type: string;
  external_id: string;
  name: string;
  credit: number | null;
  group_name: string | null;
  category: string | null;
  extra_data: any;
}

type FilterMode = 'group' | 'brand';

const Services = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [filterMode, setFilterMode] = useState<FilterMode>('group');
  const [openGroups, setOpenGroups] = useState<Set<string>>(new Set());

  const { data: cachedServices = [], isLoading, error } = useQuery({
    queryKey: ['cached_services'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('cached_services')
        .select('*')
        .in('service_type', ['imei', 'file'])
        .order('group_name')
        .order('name');
      if (error) throw error;
      return (data || []) as CachedService[];
    },
    enabled: !!user,
  });

  const imeiServices = cachedServices.filter(s => s.service_type === 'imei');
  const fileServices = cachedServices.filter(s => s.service_type === 'file');

  // Group names for carousel
  const groupsWithCounts = useMemo(() => {
    const map = new Map<string, number>();
    cachedServices.forEach(s => {
      if (s.group_name) map.set(s.group_name, (map.get(s.group_name) || 0) + 1);
    });
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
  }, [cachedServices]);

  // Brands extracted from names
  const brandsWithCounts = useMemo(() => {
    return extractBrandsFromServices(cachedServices);
  }, [cachedServices]);

  const filterServices = (services: CachedService[]) =>
    services.filter(s => {
      const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
        (s.group_name || '').toLowerCase().includes(search.toLowerCase());
      const matchGroup = !selectedGroup || s.group_name === selectedGroup;
      const matchBrand = !selectedBrand || extractBrand(s.name) === selectedBrand;
      return matchSearch && matchGroup && matchBrand;
    });

  const groupByName = (services: CachedService[]) => {
    const groups: Record<string, CachedService[]> = {};
    for (const s of services) {
      let key: string;
      if (filterMode === 'brand') {
        key = extractBrand(s.name) || 'Outros';
      } else {
        key = s.group_name || 'Outros';
      }
      if (!groups[key]) groups[key] = [];
      groups[key].push(s);
    }
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  };

  const toggleGroup = (key: string) => {
    setOpenGroups(prev => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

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

  const ServiceRow = ({ service }: { service: CachedService }) => {
    const brand = extractBrand(service.name);
    return (
      <div className="flex items-center justify-between py-2.5 px-3 rounded-md hover:bg-muted/50 transition-colors">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium truncate">{service.name}</p>
          <div className="flex items-center gap-2 mt-0.5">
          <p className="text-xs text-muted-foreground">
              {service.extra_data?.TIME || service.extra_data?.DELIVERYTIME || 'N/A'}
            </p>
            {brand && filterMode === 'group' && (
              <Badge variant="outline" className="text-[10px] px-1.5 py-0">{brand}</Badge>
            )}
            {service.service_type === 'file' && (
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 gap-0.5 text-orange-500 border-orange-500/30">
                <Upload className="h-2.5 w-2.5" />Upload
              </Badge>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0 ml-3">
          <span className="text-sm font-bold text-primary whitespace-nowrap">
            {service.credit ?? '?'} {t('services.credits')}
          </span>
          <Button size="sm" variant="outline" onClick={() => handleOrder(service)}>
            {t('services.order')}
          </Button>
        </div>
      </div>
    );
  };

  const GroupedServiceList = ({ services }: { services: CachedService[] }) => {
    const filtered = filterServices(services);
    const groups = groupByName(filtered);

    if (filtered.length === 0) {
      return <p className="py-12 text-center text-muted-foreground">{t('services.noResults')}</p>;
    }

    return (
      <div className="space-y-2">
        {groups.map(([groupName, items]) => {
          const key = groupName;
          const isOpen = openGroups.has(key) || search.length > 0;
          return (
            <Card key={key} className="border-0 shadow-sm">
              <button
                onClick={() => toggleGroup(key)}
                className="flex items-center justify-between w-full px-4 py-3 text-left hover:bg-muted/30 rounded-t-lg transition-colors"
              >
                <div className="flex items-center gap-2">
                  {isOpen ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                  <span className="font-semibold text-sm">{groupName}</span>
                  <Badge variant="secondary" className="text-xs">{items.length}</Badge>
                </div>
              </button>
              {isOpen && (
                <CardContent className="pt-0 pb-2 px-2">
                  <div className="divide-y divide-border/50">
                    {items.map(s => <ServiceRow key={s.id} service={s} />)}
                  </div>
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>
    );
  };

  // Mock for non-logged users
  const mockImei = [
    { id: '1', service_type: 'imei', external_id: '1', name: 'iPhone Factory Unlock - AT&T', credit: 25, group_name: 'Apple', category: null, extra_data: { TIME: '1-3 days' } },
    { id: '2', service_type: 'imei', external_id: '2', name: 'Samsung Unlock - T-Mobile', credit: 15, group_name: 'Samsung', category: null, extra_data: { TIME: '1-24 hours' } },
  ];
  const mockFile = [
    { id: '101', service_type: 'file', external_id: '101', name: 'Samsung FRP Remove', credit: 20, group_name: 'Samsung', category: null, extra_data: { TIME: '1-24 hours' } },
  ];
  const mockRemote: CachedService[] = [];
  const mockRental: CachedService[] = [];

  const displayImei = user ? imeiServices : mockImei;
  const displayFile = user ? fileServices : mockFile;
  const displayRemote = user ? remoteServices : mockRemote;
  const displayRental = user ? rentalServices : mockRental;
  const showLoading = user && isLoading;

  const handleFilterModeChange = (mode: FilterMode) => {
    setFilterMode(mode);
    setSelectedGroup('');
    setSelectedBrand('');
  };

  const content = (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold md:text-3xl">{t('services.title')}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t('services.subtitle')}</p>
      </div>
      <InfoCard
        title="Serviços Disponíveis"
        color="emerald"
        lines={[
          '📱 <strong>IMEI/Servidor/Remoto:</strong> Navegue pelas categorias para encontrar o serviço desejado.',
          '🛒 <strong>Comprar:</strong> Clique em "Pedir" para iniciar um novo pedido de desbloqueio.',
        ]}
      />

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

      {/* Filter mode toggle */}
      {!showLoading && (groupsWithCounts.length > 0 || brandsWithCounts.length > 0) && (
        <div className="space-y-3">
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={filterMode === 'group' ? 'default' : 'outline'}
              onClick={() => handleFilterModeChange('group')}
              className="text-xs gap-1.5"
            >
              <Tag className="h-3.5 w-3.5" />
              Por Categoria
            </Button>
            <Button
              size="sm"
              variant={filterMode === 'brand' ? 'default' : 'outline'}
              onClick={() => handleFilterModeChange('brand')}
              className="text-xs gap-1.5"
            >
              <Smartphone className="h-3.5 w-3.5" />
              Por Marca
            </Button>
          </div>

          {filterMode === 'group' && groupsWithCounts.length > 0 && (
            <CategoryCarousel
              categories={groupsWithCounts}
              selected={selectedGroup}
              onSelect={setSelectedGroup}
            />
          )}

          {filterMode === 'brand' && brandsWithCounts.length > 0 && (
            <CategoryCarousel
              categories={brandsWithCounts.map(b => ({ name: b.brand, count: b.count }))}
              selected={selectedBrand}
              onSelect={setSelectedBrand}
            />
          )}
        </div>
      )}

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder={t('services.search')} value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 bg-muted/50 border-0 w-full" />
        </div>
      </div>

      {showLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : (
        <Tabs defaultValue="imei">
          <TabsList className="w-full grid grid-cols-4">
            <TabsTrigger value="imei" className="gap-1.5 text-xs md:text-sm">
              <Smartphone className="h-4 w-4" />IMEI ({filterServices(displayImei).length})
            </TabsTrigger>
            <TabsTrigger value="file" className="gap-1.5 text-xs md:text-sm">
              <Server className="h-4 w-4" />Servidor ({filterServices(displayFile).length})
            </TabsTrigger>
            <TabsTrigger value="remote" className="gap-1.5 text-xs md:text-sm">
              <Wifi className="h-4 w-4" />Remoto ({filterServices(displayRemote).length})
            </TabsTrigger>
            <TabsTrigger value="rental" className="gap-1.5 text-xs md:text-sm">
              <Wrench className="h-4 w-4" />Aluguel ({filterServices(displayRental).length})
            </TabsTrigger>
          </TabsList>
          <TabsContent value="imei" className="mt-4">
            <GroupedServiceList services={displayImei} />
          </TabsContent>
          <TabsContent value="file" className="mt-4">
            <GroupedServiceList services={displayFile} />
          </TabsContent>
          <TabsContent value="remote" className="mt-4">
            <GroupedServiceList services={displayRemote} />
          </TabsContent>
          <TabsContent value="rental" className="mt-4">
            <GroupedServiceList services={displayRental} />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );

  return user ? <DashboardLayout>{content}</DashboardLayout> : <Layout><div className="container py-12">{content}</div></Layout>;
};

export default Services;
