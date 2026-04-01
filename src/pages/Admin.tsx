import { useLanguage } from '@/i18n/LanguageContext';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DollarSign, Package, CheckCircle, Clock, Users, Eye, Settings } from 'lucide-react';

const Admin = () => {
  const { t } = useLanguage();

  const stats = [
    { icon: DollarSign, label: t('admin.balance'), value: '$1,250.00', color: 'text-success' },
    { icon: Package, label: t('admin.totalOrders'), value: '342', color: 'text-primary' },
    { icon: Clock, label: t('admin.pendingOrders'), value: '12', color: 'text-warning' },
    { icon: CheckCircle, label: t('admin.completedOrders'), value: '318', color: 'text-success' },
  ];

  const recentOrders = [
    { id: 'ORD-003', customer: 'john@example.com', service: 'iPhone Unlock - AT&T', status: 'pending', date: '2026-04-01' },
    { id: 'ORD-002', customer: 'maria@example.com', service: 'Samsung Unlock - T-Mobile', status: 'processing', date: '2026-03-30' },
    { id: 'ORD-001', customer: 'carlos@example.com', service: 'iPhone Unlock - AT&T', status: 'completed', date: '2026-03-28' },
  ];

  const statusColors: Record<string, string> = {
    pending: 'bg-warning/10 text-warning border-warning/20',
    processing: 'bg-primary/10 text-primary border-primary/20',
    completed: 'bg-success/10 text-success border-success/20',
  };

  return (
    <Layout>
      <div className="container py-12">
        <div className="mb-8">
          <h1 className="font-heading text-3xl font-bold md:text-4xl">{t('admin.title')}</h1>
        </div>

        {/* Stats */}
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

        {/* Tabs */}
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
                <CardDescription>Manage all customer orders</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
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
                    {recentOrders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-mono text-sm">{order.id}</TableCell>
                        <TableCell>{order.customer}</TableCell>
                        <TableCell className="font-medium">{order.service}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={statusColors[order.status]}>
                            {order.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{order.date}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="services" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>{t('admin.services')}</CardTitle>
                <CardDescription>View and manage available services from DhruFusion</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground py-8 text-center">
                  Connect Lovable Cloud to load services from the DhruFusion API.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="customers" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>{t('admin.customers')}</CardTitle>
                <CardDescription>View registered customers and their order history</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground py-8 text-center">
                  Connect Lovable Cloud to view customer data.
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
