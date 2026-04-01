import { useLanguage } from '@/i18n/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DollarSign, Package, CheckCircle, Clock, Users, Eye, Settings, Loader2, AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Navigate } from 'react-router-dom';
import { parseDhruFusionError } from '@/lib/dhrufusionErrors';

const Admin = () => {
  const { t } = useLanguage();
  const { user, isAdmin, loading: authLoading } = useAuth();

  const { data: accountInfo, error: accountError } = useQuery({
    queryKey: ['admin', 'account'],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('dhrufusion-account');
      if (error) {
        const parsed = await parseDhruFusionError(error);
        throw parsed;
      }
      return data;
    },
    enabled: !!user && isAdmin,
    retry: false,
    refetchOnWindowFocus: false,
  });

  const { data: allOrders = [], isLoading: ordersLoading } = useQuery({
    queryKey: ['admin', 'orders'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user && isAdmin,
  });

  if (authLoading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      </DashboardLayout>
    );
  }

  if (!user || !isAdmin) {
    return <Navigate to="/" replace />;
  }

  const statusColors: Record<string, string> = {
    pending: 'bg-warning/10 text-warning border-warning/20',
    processing: 'bg-primary/10 text-primary border-primary/20',
    completed: 'bg-success/10 text-success border-success/20',
  };

  const dhruError = accountError as { message?: string; ipIssue?: boolean; suggestedIp?: string } | null;
  const balance = accountInfo?.BALANCE || accountInfo?.balance || '—';
  const pendingCount = allOrders.filter((o: any) => o.status === 'pending').length;
  const completedCount = allOrders.filter((o: any) => o.status === 'completed').length;

  const stats = [
    { icon: DollarSign, label: t('admin.balance'), value: balance, color: 'hsl(var(--stat-green))', bgColor: 'hsl(var(--stat-green) / 0.12)' },
    { icon: Package, label: t('admin.totalOrders'), value: String(allOrders.length), color: 'hsl(var(--primary))', bgColor: 'hsl(var(--primary) / 0.12)' },
    { icon: Clock, label: t('admin.pendingOrders'), value: String(pendingCount), color: 'hsl(var(--stat-orange))', bgColor: 'hsl(var(--stat-orange) / 0.12)' },
    { icon: CheckCircle, label: t('admin.completedOrders'), value: String(completedCount), color: 'hsl(var(--stat-teal))', bgColor: 'hsl(var(--stat-teal) / 0.12)' },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold md:text-3xl">{t('admin.title')}</h1>
          <p className="text-sm text-muted-foreground mt-1">Home / Admin</p>
        </div>

        {dhruError?.ipIssue && (
          <Alert variant="destructive" className="border-destructive/30 bg-destructive/5">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>DhruFusion — IP não autorizado</AlertTitle>
            <AlertDescription className="space-y-2">
              {dhruError.suggestedIp ? (
                <>
                  <p>
                    Autorize este IP no DhruFusion: <strong>{dhruError.suggestedIp}</strong>
                  </p>
                  <p>
                    Vá em Perfil → API Access, confirme esse IP e clique em <strong>“Restabelecer/Renovar”</strong>, depois recarregue a página.
                  </p>
                </>
              ) : (
                <p>
                  O backend ainda não retornou o IP exato. Vá em Perfil → API Access, clique em <strong>“Restabelecer/Renovar”</strong> para autorizar o IP atual e recarregue a página.
                </p>
              )}
            </AlertDescription>
          </Alert>
        )}

        {dhruError && !dhruError.ipIssue && (
          <Alert variant="destructive" className="border-destructive/30 bg-destructive/5">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Falha ao consultar DhruFusion</AlertTitle>
            <AlertDescription>{dhruError.message}</AlertDescription>
          </Alert>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <Card key={i} className="border-0 shadow-sm">
              <CardContent className="flex items-center gap-4 p-5">
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundColor: stat.bgColor }}
                >
                  <stat.icon className="h-6 w-6" style={{ color: stat.color }} />
                </div>
                <div>
                  <p className="font-heading text-2xl font-bold">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="orders">
          <TabsList>
            <TabsTrigger value="orders" className="gap-2">
              <Package className="h-4 w-4" />
              {t('admin.orders')}
            </TabsTrigger>
            <TabsTrigger value="services" className="gap-2">
              <Settings className="h-4 w-4" />
              {t('admin.services')}
            </TabsTrigger>
            <TabsTrigger value="customers" className="gap-2">
              <Users className="h-4 w-4" />
              {t('admin.customers')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="orders" className="mt-6">
            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle>{t('admin.orders')}</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {ordersLoading ? (
                  <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
                ) : allOrders.length === 0 ? (
                  <p className="text-muted-foreground py-8 text-center">No orders yet.</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t('orders.id')}</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>{t('orders.service')}</TableHead>
                        <TableHead>{t('orders.status')}</TableHead>
                        <TableHead>{t('orders.date')}</TableHead>
                        <TableHead className="text-right" />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {allOrders.map((order: any) => (
                        <TableRow key={order.id}>
                          <TableCell className="font-mono text-sm">{order.id.slice(0, 8)}</TableCell>
                          <TableCell>{order.profiles?.email || '—'}</TableCell>
                          <TableCell className="font-medium">{order.service_name}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className={statusColors[order.status] || ''}>
                              {order.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {new Date(order.created_at).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="sm"><Eye className="h-4 w-4" /></Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="services" className="mt-6">
            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle>{t('admin.services')}</CardTitle>
                <CardDescription>Services are fetched live from the DhruFusion API.</CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild variant="outline"><a href="/services">View Services Catalog</a></Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="customers" className="mt-6">
            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle>{t('admin.customers')}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground py-8 text-center">
                  Customer management coming soon.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default Admin;
