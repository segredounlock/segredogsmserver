import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/shared/i18n/LanguageContext';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { DashboardLayout } from '@/layout/DashboardLayout';
import { Layout } from '@/layout/Layout';
import { Button } from '@/shared/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/shared/components/ui/alert';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Input } from '@/shared/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Badge } from '@/shared/components/ui/badge';
import { Search, Smartphone, Server, Upload, Loader2, AlertTriangle, ChevronDown, ChevronRight, Tag, Package, Wifi, Heart } from 'lucide-react';
import { InfoCard } from '@/shared/components/ui/info-card';
import { HelpTooltip } from '@/shared/components/HelpTooltip';
import { CategoryCarousel } from '@/features/services/components/CategoryCarousel';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { extractBrand, extractBrandsFromServices } from '@/features/services/lib/service-categories';
import { useFavorites } from '@/features/services/hooks/useFavorites';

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
  const { isFavorite, toggleFavorite } = useFavorites();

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

  const USD_TO_BRL = 5.0; // Taxa de câmbio fixa

  const formatPrice = (credit: number | null) => {
    const usd = credit ?? 0;
    const brl = usd * USD_TO_BRL;
    return { usd: usd.toFixed(2), brl: brl.toFixed(2) };
  };

  const ServiceRow = ({ service }: { service: CachedService }) => {
    const brand = extractBrand(service.name);
    const price = formatPrice(service.credit);
    const deliveryTime = service.extra_data?.TIME || service.extra_data?.DELIVERYTIME || 'N/A';
    return (
      <div className="py-3 px-3 rounded-lg hover:bg-muted/50 transition-colors space-y-2">
        {/* Row 1: Name + heart + badges */}
        <div className="flex items-start gap-2">
          <button
            onClick={() => toggleFavorite({ external_id: service.external_id, name: service.name, service_type: service.service_type, credit: service.credit, extra_data: service.extra_data })}
            className="mt-0.5 shrink-0 transition-transform active:scale-90"
          >
            <Heart className={`h-4 w-4 ${isFavorite(service.external_id) ? 'text-pink-500 fill-pink-500' : 'text-muted-foreground'}`} />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium leading-snug break-words">{service.name}</p>
            <div className="flex items-center gap-1.5 mt-1 flex-wrap">
              <span className="text-[11px] text-muted-foreground">{deliveryTime}</span>
              {brand && filterMode === 'group' && (
                <Badge variant="outline" className="text-[10px] px-1.5 py-0 shrink-0">{brand}</Badge>
              )}
              {service.service_type === 'file' && (
                <Badge variant="outline" className="text-[10px] px-1.5 py-0 gap-0.5 text-orange-500 border-orange-500/30 shrink-0">
                  <Upload className="h-2.5 w-2.5" />Upload
                </Badge>
              )}
            </div>
          </div>
        </div>
        {/* Row 2: Price + order button */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-sm font-bold text-primary whitespace-nowrap">
              $ {price.usd} USD
            </span>
            <span className="text-[11px] text-muted-foreground ml-2 whitespace-nowrap">
              R$ {price.brl} BRL
            </span>
          </div>
          <Button size="sm" variant="outline" onClick={() => handleOrder(service)} className="text-xs h-8 px-3 shrink-0">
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
  const displayImei = user ? imeiServices : mockImei;
  const displayFile = user ? fileServices : mockFile;
  const showLoading = user && isLoading;

  const handleFilterModeChange = (mode: FilterMode) => {
    setFilterMode(mode);
    setSelectedGroup('');
    setSelectedBrand('');
  };

  const content = (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold md:text-3xl flex items-center gap-2">
          {t('services.title')}
          <HelpTooltip text="Aqui estão todos os serviços de desbloqueio disponíveis. Escolha por categoria ou marca e clique em 'Pedir' para fazer um pedido." />
        </h1>
        <p className="text-sm text-muted-foreground mt-1">{t('services.subtitle')}</p>
      </div>
      <InfoCard
        title="Serviços Disponíveis"
        color="emerald"
        lines={[
          '📱 <strong>IMEI/Servidor/Aluguel:</strong> Navegue pelas categorias para encontrar o serviço desejado.',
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

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder={t('services.search')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-11 pr-4 h-11 bg-card border border-border rounded-xl text-sm shadow-sm focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all w-full"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          >
            ✕
          </button>
        )}
      </div>

      {showLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : (
        <Tabs defaultValue="all">
          <TabsList className="w-full grid grid-cols-4 h-auto p-1">
            <TabsTrigger value="all" className="gap-1 text-[11px] md:text-sm px-1 py-2">
              <Package className="h-3.5 w-3.5 md:h-4 md:w-4 shrink-0" />
              <span className="truncate">Todos ({filterServices([...displayImei, ...displayFile]).length})</span>
            </TabsTrigger>
            <TabsTrigger value="imei" className="gap-1 text-[11px] md:text-sm px-1 py-2">
              <Smartphone className="h-3.5 w-3.5 md:h-4 md:w-4 shrink-0" />
              <span className="truncate">IMEI ({filterServices(displayImei).length})</span>
            </TabsTrigger>
            <TabsTrigger value="file" className="gap-1 text-[11px] md:text-sm px-1 py-2">
              <Server className="h-3.5 w-3.5 md:h-4 md:w-4 shrink-0" />
              <span className="truncate">Servidor ({filterServices(displayFile).length})</span>
            </TabsTrigger>
            <TabsTrigger value="remote" className="gap-1 text-[11px] md:text-sm px-1 py-2">
              <Wifi className="h-3.5 w-3.5 md:h-4 md:w-4 shrink-0" />
              <span className="truncate">Aluguel (0)</span>
            </TabsTrigger>
          </TabsList>
          <TabsContent value="all" className="mt-4">
            <GroupedServiceList services={[...displayImei, ...displayFile]} />
          </TabsContent>
          <TabsContent value="imei" className="mt-4">
            <GroupedServiceList services={displayImei} />
          </TabsContent>
          <TabsContent value="file" className="mt-4">
            <GroupedServiceList services={displayFile} />
          </TabsContent>
          <TabsContent value="remote" className="mt-4">
            <p className="py-12 text-center text-muted-foreground">{t('services.noResults')}</p>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );

  return user ? <DashboardLayout>{content}</DashboardLayout> : <Layout><div className="container py-12">{content}</div></Layout>;
};

export default Services;
