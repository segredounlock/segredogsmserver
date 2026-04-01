import { useLanguage } from '@/i18n/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DollarSign, Package, CheckCircle, Clock, Users, Eye, Settings, ShieldAlert, Loader2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Navigate } from 'react-router-dom';

const Admin = () => {
  const { t } = useLanguage();
  const { user, isAdmin, loading: authLoading } = useAuth();

  const { data: accountInfo } = useQuery({
    queryKey: ['admin', 'account'],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('dhrufusion-account');
      if (error) throw error;
      return data;
    },
    enabled: !!user && isAdmin,
  });

  const { data: allOrders = [], isLoading: ordersLoading } = useQuery({
    queryKey: ['admin', 'orders'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('orders')
        .select('*, profiles!inner(email, display_name)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user && isAdmin,
  });

  if (authLoading) {
    return (
      <Layout>
        <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      </Layout>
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

  const balance = accountInfo?.BALANCE || accountInfo?.balance || '—';
  const pendingCount = allOrders.filter((o: any) => o.status === 'pending').length;
  const completedCount = allOrders.filter((o: any) => o.status === 'completed').length;

  const stats = [
    { icon: DollarSign, label: t('admin.balance'), value: balance, color: 'text-success' },
    { icon: Package, label: t('admin.totalOrders'), value: String(allOrders.length), color: 'text-primary' },
    { icon: Clock, label: t('admin.pendingOrders'), value: String(pendingCount), color: 'text-warning' },
    { icon: CheckCircle, label: t('admin.completedOrders'), value: String(completedCount), color: 'text-success' },
  ];

  return (
    <Layout>
      <div className="container py-12">
        <div className="mb-8">
          <h1 className="font-heading text-3xl font-bold md:text-4xl">{t('admin.title')}</h1>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          {stats.map((stat, i) => (
            <Card key={i}>
              <CardContent className="flex items-center gap-4 p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted">
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="font-heading text-2xl font-bold">{stat.value}</p>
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
            <Card>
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
                        <TableHead className="text-right"></TableHead>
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
            <Card>
              <CardHeader>
                <CardTitle>{t('admin.services')}</CardTitle>
                <CardDescription>Services are fetched live from the DhruFusion API via the Services page.</CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild variant="outline"><a href="/services">View Services Catalog</a></Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="customers" className="mt-6">
            <Card>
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
    </Layout>
  );
};

export default Admin;
