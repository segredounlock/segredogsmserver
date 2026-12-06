import { useAuth } from '@/features/auth';
import { AdminLayout } from '../layout/AdminLayout';
import { Loader2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Navigate, Routes, Route } from 'react-router-dom';
import { AdminDashboard } from '../components/AdminDashboard';
import { AdminOrders } from '../components/AdminOrders';
import { AdminServices } from '../components/AdminServices';
import { AdminCustomers } from '../components/AdminCustomers';
import { AdminAccount } from '../components/AdminAccount';
import { AdminReports } from '../components/AdminReports';
import { AdminApiSettings } from '../components/AdminApiSettings';
import { AdminPlaceholder } from '../components/AdminPlaceholder';
import { AdminFinanceiro } from '../components/AdminFinanceiro';
import { AdminLogs } from '../components/AdminLogs';
import { AdminSecurity } from '../components/AdminSecurity';
import { AdminBanners } from '../components/AdminBanners';
import { AdminTransacoes } from '../components/AdminTransacoes';
import { AdminGateways } from '../components/AdminGateways';
import { AdminSettings } from '../components/AdminSettings';
import { AdminCronJobs } from '../components/AdminCronJobs';
import { AdminDiagnostics } from '../components/AdminDiagnostics';
import { AdminAISettings } from '../components/AdminAISettings';
import { AdminBackups } from '@/features/selfhost/components/AdminBackups';

const Admin = () => {
  const { user, isAdmin, loading: authLoading } = useAuth();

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

  return (
    <AdminLayout>
      <Routes>
        <Route index element={<AdminDashboard orders={allOrders} ordersLoading={ordersLoading} />} />
        <Route path="orders" element={<AdminOrders orders={allOrders} ordersLoading={ordersLoading} onRefresh={() => refetchOrders()} />} />
        <Route path="services" element={<AdminServices />} />
        <Route path="customers" element={<AdminCustomers />} />
        <Route path="crm" element={<AdminPlaceholder title="CRM & Fidelidade" description="Programa de fidelidade, pontos e níveis dos clientes" />} />
        <Route path="transacoes" element={<AdminTransacoes />} />
        <Route path="financeiro" element={<AdminFinanceiro />} />
        <Route path="chat" element={<AdminPlaceholder title="Bate-Papo" description="Chat geral da comunidade e mensagens" />} />
        <Route path="notificacoes" element={<AdminPlaceholder title="Notificações" description="Gerenciar notificações push e avisos para clientes" />} />
        <Route path="support" element={<AdminPlaceholder title="Suporte" description="Sistema de tickets e atendimento ao cliente" />} />
        <Route path="logs" element={<AdminLogs />} />
        <Route path="bot-menu" element={<AdminPlaceholder title="Menu do Bot" description="Configuração do bot Telegram e comandos" />} />
        <Route path="mini-app" element={<AdminPlaceholder title="Mini App" description="Configuração do Mini App Telegram" />} />
        <Route path="gateways" element={<AdminGateways />} />
        <Route path="mercado-vip" element={<AdminPlaceholder title="Mercado VIP" description="Produtos exclusivos e marketplace VIP" />} />
        <Route path="cupons" element={<AdminPlaceholder title="Cupons" description="Gerenciar cupons de desconto e promoções" />} />
        <Route path="docs" element={<AdminPlaceholder title="Documentação" description="Documentação do sistema e API" />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="cron-jobs" element={<AdminCronJobs />} />
        <Route path="account" element={<AdminAccount />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="api-settings" element={<AdminApiSettings />} />
        <Route path="diagnostics" element={<AdminDiagnostics />} />
        <Route path="backups" element={<AdminBackups />} />
        <Route path="security" element={<AdminSecurity />} />
        <Route path="banners" element={<AdminBanners />} />
        <Route path="ai-assistant" element={<AdminAISettings />} />
        <Route path="help" element={<AdminPlaceholder title="Ajuda" description="Documentação e tutoriais" />} />
      </Routes>
    </AdminLayout>
  );
};

export default Admin;
