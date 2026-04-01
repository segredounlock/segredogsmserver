import { useLanguage } from '@/i18n/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, LayoutDashboard, Package, Smartphone, Users, Server } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Navigate } from 'react-router-dom';
import { parseDhruFusionError } from '@/lib/dhrufusionErrors';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { AdminOrders } from '@/components/admin/AdminOrders';
import { AdminServices } from '@/components/admin/AdminServices';
import { AdminCustomers } from '@/components/admin/AdminCustomers';
import { AdminAccount } from '@/components/admin/AdminAccount';

const Admin = () => {
  const { t } = useLanguage();
  const { user, isAdmin, loading: authLoading } = useAuth();

  const { data: accountInfo, error: accountError, isLoading: accountLoading, refetch: refetchAccount } = useQuery({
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

  const { data: allOrders = [], isLoading: ordersLoading, refetch: refetchOrders } = useQuery({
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

  const dhruError = accountError as { message?: string; ipIssue?: boolean; suggestedIp?: string } | null;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold md:text-3xl">{t('admin.title')}</h1>
          <p className="text-sm text-muted-foreground mt-1">Painel de administração do sistema</p>
        </div>

        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="bg-muted/50 p-1">
            <TabsTrigger value="dashboard" className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
              <LayoutDashboard className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="orders" className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
              <Package className="h-4 w-4" />
              <span className="hidden sm:inline">Pedidos</span>
            </TabsTrigger>
            <TabsTrigger value="services" className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
              <Smartphone className="h-4 w-4" />
              <span className="hidden sm:inline">Serviços</span>
            </TabsTrigger>
            <TabsTrigger value="customers" className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Clientes</span>
            </TabsTrigger>
            <TabsTrigger value="account" className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
              <Server className="h-4 w-4" />
              <span className="hidden sm:inline">Conta API</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <AdminDashboard
              accountInfo={accountInfo}
              accountError={dhruError}
              accountLoading={accountLoading}
              orders={allOrders}
              ordersLoading={ordersLoading}
              onRefreshAccount={() => refetchAccount()}
            />
          </TabsContent>

          <TabsContent value="orders">
            <AdminOrders
              orders={allOrders}
              ordersLoading={ordersLoading}
              onRefresh={() => refetchOrders()}
            />
          </TabsContent>

          <TabsContent value="services">
            <AdminServices />
          </TabsContent>

          <TabsContent value="customers">
            <AdminCustomers />
          </TabsContent>

          <TabsContent value="account">
            <AdminAccount
              accountInfo={accountInfo}
              accountError={dhruError}
              accountLoading={accountLoading}
              onRefresh={() => refetchAccount()}
            />
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default Admin;
