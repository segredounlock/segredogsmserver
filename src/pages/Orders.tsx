import { useLanguage } from '@/i18n/LanguageContext';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Package, Eye } from 'lucide-react';

const mockOrders = [
  { id: 'ORD-001', service: 'iPhone Factory Unlock - AT&T', imei: '35390012XXXXXXX', status: 'completed', date: '2026-03-28', result: 'Unlocked' },
  { id: 'ORD-002', service: 'Samsung Unlock - T-Mobile', imei: '86150403XXXXXXX', status: 'processing', date: '2026-03-30', result: null },
  { id: 'ORD-003', service: 'Motorola Unlock - All Carriers', imei: '35420077XXXXXXX', status: 'pending', date: '2026-04-01', result: null },
];

const statusColors: Record<string, string> = {
  pending: 'bg-warning/10 text-warning border-warning/20',
  processing: 'bg-primary/10 text-primary border-primary/20',
  completed: 'bg-success/10 text-success border-success/20',
  cancelled: 'bg-destructive/10 text-destructive border-destructive/20',
  rejected: 'bg-destructive/10 text-destructive border-destructive/20',
};

const Orders = () => {
  const { t } = useLanguage();

  const getStatusLabel = (status: string) => {
    const key = `orders.status.${status}` as any;
    return t(key);
  };

  return (
    <Layout>
      <div className="container py-12">
        <div className="mb-8">
          <h1 className="font-heading text-3xl font-bold md:text-4xl">{t('orders.title')}</h1>
          <p className="mt-2 text-muted-foreground">{t('orders.subtitle')}</p>
        </div>

        {mockOrders.length > 0 ? (
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('orders.id')}</TableHead>
                    <TableHead>{t('orders.service')}</TableHead>
                    <TableHead>{t('orders.imei')}</TableHead>
                    <TableHead>{t('orders.status')}</TableHead>
                    <TableHead>{t('orders.date')}</TableHead>
                    <TableHead className="text-right"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-mono text-sm">{order.id}</TableCell>
                      <TableCell className="font-medium">{order.service}</TableCell>
                      <TableCell className="font-mono text-sm">{order.imei}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={statusColors[order.status]}>
                          {getStatusLabel(order.status)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{order.date}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4 mr-1" />
                          {t('orders.details')}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Package className="h-12 w-12 text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">{t('orders.empty')}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default Orders;
