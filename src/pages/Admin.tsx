import { useAuth } from '@/hooks/useAuth';
import { AdminLayout } from '@/components/AdminLayout';
import { Loader2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Navigate, Routes, Route } from 'react-router-dom';
import { parseDhruFusionError } from '@/lib/dhrufusionErrors';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { AdminOrders } from '@/components/admin/AdminOrders';
import { AdminServices } from '@/components/admin/AdminServices';
import { AdminCustomers } from '@/components/admin/AdminCustomers';
import { AdminAccount } from '@/components/admin/AdminAccount';
import { AdminReports } from '@/components/admin/AdminReports';
import { AdminApiSettings } from '@/components/admin/AdminApiSettings';
import { AdminPlaceholder } from '@/components/admin/AdminPlaceholder';

const Admin = () => {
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
      <AdminLayout>
        <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      </AdminLayout>
    );
  }

  if (!user || !isAdmin) {
    return <Navigate to="/" replace />;
  }

  const dhruError = accountError as { message?: string; ipIssue?: boolean; suggestedIp?: string } | null;

  return (
    <AdminLayout>
      <Routes>
        <Route index element={
          <AdminDashboard
            accountInfo={accountInfo}
            accountError={dhruError}
            accountLoading={accountLoading}
            orders={allOrders}
            ordersLoading={ordersLoading}
            onRefreshAccount={() => refetchAccount()}
          />
        } />
        <Route path="orders" element={
          <AdminOrders orders={allOrders} ordersLoading={ordersLoading} onRefresh={() => refetchOrders()} />
        } />
        <Route path="services" element={<AdminServices />} />
        <Route path="customers" element={<AdminCustomers />} />
        <Route path="account" element={
          <AdminAccount accountInfo={accountInfo} accountError={dhruError} accountLoading={accountLoading} onRefresh={() => refetchAccount()} />
        } />
        <Route path="reports" element={<AdminReports />} />
        <Route path="api-settings" element={
          <AdminApiSettings accountInfo={accountInfo} accountError={dhruError} accountLoading={accountLoading} onRefresh={() => refetchAccount()} />
        } />
        <Route path="retail-orders" element={<AdminPlaceholder title="Pedidos Varejo" description="Carrinho de compras e pedidos de varejo" />} />
        <Route path="utilities" element={<AdminPlaceholder title="Utilitários" description="Ferramentas e utilitários do sistema" />} />
        <Route path="support" element={<AdminPlaceholder title="Suporte" description="Chat e tickets de suporte" />} />
        <Route path="settings" element={<AdminPlaceholder title="Configurações" description="Configurações gerais do sistema" />} />
        <Route path="help" element={<AdminPlaceholder title="Ajuda" description="Documentação e tutoriais" />} />
      </Routes>
    </AdminLayout>
  );
};

export default Admin;
