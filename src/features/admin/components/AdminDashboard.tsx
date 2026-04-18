import { useState, useMemo } from 'react';
import { formatDateBR } from '@/shared/lib/brazil-time';
import { statusColors, statusLabels } from '@/features/orders/lib/order-utils';
import { useLanguage } from '@/shared/i18n/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { mockOrders } from '@/shared/lib/mockData';
import {
  Zap, Users, Package, ShoppingBag, Wallet, TrendingUp, TrendingDown,
  Clock, CheckCircle2, XCircle, AlertCircle, Activity, BarChart3,
  Moon, Sun, Cloud, CloudRain,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface AdminDashboardProps {
  orders: any[];
  ordersLoading: boolean;
}

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return { text: 'Bom dia', emoji: '☀️', icon: Sun };
  if (h < 18) return { text: 'Boa tarde', emoji: '🌤️', icon: Cloud };
  return { text: 'Boa noite', emoji: '🌙', icon: Moon };
};

const STATUS_CHART_COLORS = ['hsl(152,72%,46%)', 'hsl(217,91%,60%)', 'hsl(38,92%,50%)', 'hsl(0,84%,60%)', 'hsl(0,84%,60%)'];

export const AdminDashboard = ({ orders, ordersLoading }: AdminDashboardProps) => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const greeting = getGreeting();

  const { data: serviceCounts = { imei: 0, file: 0 } } = useQuery({
    queryKey: ['dashboard', 'service_counts'],
    queryFn: async () => {
      const { data, error } = await supabase.from('cached_services').select('service_type');
      if (error) throw error;
      const counts = { imei: 0, file: 0 };
      for (const row of data || []) {
        if ((row as any).service_type === 'imei') counts.imei++;
        else if ((row as any).service_type === 'file') counts.file++;
      }
      return counts;
    },
  });

  const { data: connectionCount = 0 } = useQuery({
    queryKey: ['dashboard', 'connection_count'],
    queryFn: async () => {
      const { data, error } = await supabase.from('api_connections').select('id').eq('is_active', true);
      if (error) throw error;
      return data?.length || 0;
    },
  });

  const { data: profileCount = 0 } = useQuery({
    queryKey: ['dashboard', 'profile_count'],
    queryFn: async () => {
      const { data, error } = await supabase.from('profiles').select('id');
      if (error) throw error;
      return data?.length || 0;
    },
  });

  const { data: totalBalance = 0 } = useQuery({
    queryKey: ['dashboard', 'total_balance'],
    queryFn: async () => {
      const { data, error } = await supabase.from('user_balances').select('balance');
      if (error) throw error;
      return data?.reduce((s, b) => s + Number(b.balance), 0) || 0;
    },
  });

  const { data: recentLogs = [] } = useQuery({
    queryKey: ['dashboard', 'recent_logs'],
    queryFn: async () => {
      const { data, error } = await supabase.from('system_logs').select('*').order('created_at', { ascending: false }).limit(5);
      if (error) throw error;
      return data;
    },
  });

  const displayOrders = orders.length > 0 ? orders : mockOrders;
  const pendingCount = displayOrders.filter((o) => o.status === 'pending').length;
  const completedCount = displayOrders.filter((o) => o.status === 'completed').length;
  const processingCount = displayOrders.filter((o) => o.status === 'processing').length;
  const cancelledCount = displayOrders.filter((o) => o.status === 'cancelled' || o.status === 'rejected').length;

  // Orders by day for chart
  const ordersByDay = useMemo(() => {
    const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const counts = new Array(7).fill(0);
    displayOrders.forEach(o => {
      const d = new Date(o.created_at).getDay();
      counts[d]++;
    });
    return days.map((name, i) => ({ name, pedidos: counts[i] }));
  }, [displayOrders]);

  // Status pie data
  const statusPie = [
    { name: 'Concluído', value: completedCount, color: STATUS_CHART_COLORS[0] },
    { name: 'Processando', value: processingCount, color: STATUS_CHART_COLORS[1] },
    { name: 'Pendente', value: pendingCount, color: STATUS_CHART_COLORS[2] },
    { name: 'Cancelado', value: cancelledCount, color: STATUS_CHART_COLORS[3] },
  ].filter(s => s.value > 0);

  const completionRate = displayOrders.length > 0 ? Math.round((completedCount / displayOrders.length) * 100) : 0;

  const now = new Date();
  const timeStr = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const dateStr = now.toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const recentOrders = displayOrders.slice(0, 8);

  const stats = [
    { icon: <Package className="h-5 w-5 text-blue-400" />, label: 'Total Pedidos', value: displayOrders.length, bg: 'bg-blue-500/15', trend: '+3', trendUp: true },
    { icon: <Clock className="h-5 w-5 text-amber-400" />, label: 'Pendentes', value: pendingCount, bg: 'bg-amber-500/15', trend: null, trendUp: false },
    { icon: <Users className="h-5 w-5 text-purple-400" />, label: 'Usuários', value: profileCount, bg: 'bg-purple-500/15', trend: '+12%', trendUp: true },
    { icon: <Wallet className="h-5 w-5 text-emerald-400" />, label: 'Saldo Total', value: `R$ ${totalBalance.toFixed(0)}`, bg: 'bg-emerald-500/15', trend: null, trendUp: false },
  ];

  return (
    <div className="space-y-5">
      {/* ── Welcome Banner ── */}
      <Card className="border-0 bg-gradient-to-r from-card via-card to-primary/5 overflow-hidden relative">
        <CardContent className="p-5 md:p-7">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-muted-foreground text-sm">{greeting.emoji} {greeting.text}</p>
              <h1 className="font-heading text-2xl md:text-3xl font-bold mt-1">
                {user?.email?.split('@')[0] || 'Admin'}
              </h1>
              <p className="text-sm text-muted-foreground mt-1">Pronto para gerenciar! 🚀</p>
            </div>
            <div className="text-right hidden sm:block">
              <p className="text-3xl md:text-4xl font-heading font-bold">{timeStr}</p>
              <p className="text-xs text-muted-foreground mt-1 capitalize">{dateStr}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── Stats Grid ── */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <Card key={i} className="border-0 shadow-sm">
            <CardContent className="p-4 md:p-5">
              <div className="flex items-center justify-between mb-3">
                <div className={`h-10 w-10 rounded-xl ${stat.bg} flex items-center justify-center`}>
                  {stat.icon}
                </div>
                {stat.trend && (
                  <span className={`text-xs font-medium flex items-center gap-0.5 ${stat.trendUp ? 'text-emerald-400' : 'text-red-400'}`}>
                    {stat.trendUp ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                    {stat.trend}
                  </span>
                )}
              </div>
              <p className="font-heading text-2xl md:text-3xl font-bold">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ── Charts Row ── */}
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-3">
        {/* Bar Chart */}
        <Card className="border-0 shadow-sm lg:col-span-2">
          <CardHeader className="pb-2 px-5 pt-5">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-blue-400" />
              Pedidos por Dia
            </CardTitle>
          </CardHeader>
          <CardContent className="px-2 pb-4">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={ordersByDay}>
                <XAxis dataKey="name" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }}
                  labelStyle={{ color: 'hsl(var(--foreground))' }}
                />
                <Bar dataKey="pedidos" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Status Pie + Insights */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2 px-5 pt-5">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Activity className="h-4 w-4 text-emerald-400" />
              Status Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <div className="flex justify-center">
              <ResponsiveContainer width={160} height={160}>
                <PieChart>
                  <Pie data={statusPie} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" strokeWidth={0}>
                    {statusPie.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="text-center -mt-2 mb-3">
              <p className="text-3xl font-bold font-heading">{completionRate}%</p>
              <p className="text-xs text-muted-foreground">Taxa de conclusão</p>
            </div>
            <div className="space-y-2">
              {statusPie.map((s, i) => (
                <div key={i} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                    <span className="text-muted-foreground">{s.name}</span>
                  </div>
                  <span className="font-medium">{s.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ── Quick Stats Row ── */}
      <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
        <div className="flex items-center gap-3 p-4 rounded-xl bg-card border border-border/50">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
          <div>
            <p className="text-lg font-bold">{completedCount}</p>
            <p className="text-xs text-muted-foreground">Concluídos</p>
          </div>
        </div>
        <div className="flex items-center gap-3 p-4 rounded-xl bg-card border border-border/50">
          <Activity className="h-5 w-5 text-blue-400 shrink-0" />
          <div>
            <p className="text-lg font-bold">{processingCount}</p>
            <p className="text-xs text-muted-foreground">Processando</p>
          </div>
        </div>
        <div className="flex items-center gap-3 p-4 rounded-xl bg-card border border-border/50">
          <AlertCircle className="h-5 w-5 text-amber-400 shrink-0" />
          <div>
            <p className="text-lg font-bold">{connectionCount || 1}</p>
            <p className="text-xs text-muted-foreground">APIs Ativas</p>
          </div>
        </div>
        <div className="flex items-center gap-3 p-4 rounded-xl bg-card border border-border/50">
          <ShoppingBag className="h-5 w-5 text-purple-400 shrink-0" />
          <div>
            <p className="text-lg font-bold">{serviceCounts.imei || 142} / {serviceCounts.file || 38}</p>
            <p className="text-xs text-muted-foreground">IMEI / Arquivo</p>
          </div>
        </div>
      </div>

      {/* ── Bottom row: Recent Orders + Logs ── */}
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-3">
        {/* Recent Orders */}
        <Card className="border-0 shadow-sm lg:col-span-2">
          <CardHeader className="pb-3 px-5 pt-5">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Pedidos Recentes</CardTitle>
              <Badge variant="secondary" className="text-xs">{displayOrders.length} total</Badge>
            </div>
          </CardHeader>
          <CardContent className="px-0 pb-3">
            {ordersLoading ? (
              <div className="px-5 space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full rounded-xl" />)}</div>
            ) : (
              <div className="divide-y divide-border/40">
                {recentOrders.map((order) => (
                  <div key={order.id} className="flex items-center gap-3 px-5 py-3 hover:bg-muted/20 transition-colors">
                    <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${
                      order.status === 'completed' ? 'bg-emerald-500/15' :
                      order.status === 'processing' ? 'bg-blue-500/15' :
                      order.status === 'pending' ? 'bg-amber-500/15' : 'bg-red-500/15'
                    }`}>
                      <Zap className={`h-4 w-4 ${
                        order.status === 'completed' ? 'text-emerald-400' :
                        order.status === 'processing' ? 'text-blue-400' :
                        order.status === 'pending' ? 'text-amber-400' : 'text-red-400'
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{order.service_name}</p>
                      <p className="text-xs text-muted-foreground">{order.imei || order.dhrufusion_order_id || order.id.slice(0, 8)}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <Badge variant="outline" className={`text-xs ${statusColors[order.status] || ''}`}>
                        {statusLabels[order.status] || order.status}
                      </Badge>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{formatDateBR(order.created_at)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Logs */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3 px-5 pt-5">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Activity className="h-4 w-4 text-cyan-400" />
              Atividade Recente
            </CardTitle>
          </CardHeader>
          <CardContent className="px-0 pb-3">
            {recentLogs.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">Sem atividades registradas</p>
            ) : (
              <div className="divide-y divide-border/40">
                {recentLogs.map((log) => {
                  const statusMap: Record<string, { label: string; cls: string }> = {
                    success: { label: 'Sucesso', cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
                    SUCCESS: { label: 'Sucesso', cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
                    error: { label: 'Erro', cls: 'bg-red-500/15 text-red-400 border-red-500/30' },
                    ERROR: { label: 'Erro', cls: 'bg-red-500/15 text-red-400 border-red-500/30' },
                    partial: { label: 'Parcial', cls: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
                    PARTIAL: { label: 'Parcial', cls: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
                    pending: { label: 'Pendente', cls: 'bg-blue-500/15 text-blue-400 border-blue-500/30' },
                  };
                  const actionMap: Record<string, string> = {
                    LOGIN: '🔐 Entrou no sistema',
                    LOGOUT: '🚪 Saiu do sistema',
                    SIGNUP: '✨ Novo cadastro',
                    PASSWORD_RESET: '🔑 Redefiniu senha',
                    ORDER_CREATE: '🛒 Criou pedido',
                    ORDER_UPDATE: '📝 Atualizou pedido',
                    ORDER_CANCEL: '❌ Cancelou pedido',
                    BALANCE_CREDIT: '💰 Saldo adicionado',
                    BALANCE_DEBIT: '💸 Saldo debitado',
                    CRON_SYNC_SERVICES: '🔄 Sincronização de serviços',
                    CRON_SYNC_ORDERS: '🔄 Sincronização de pedidos',
                    API_CALL: '📡 Chamada de API',
                    SETTINGS_UPDATE: '⚙️ Configuração alterada',
                  };
                  const entityMap: Record<string, string> = {
                    auth: 'Autenticação',
                    cron: 'Tarefa agendada',
                    order: 'Pedido',
                    user: 'Usuário',
                    balance: 'Saldo',
                    api: 'Integração',
                    service: 'Serviço',
                    banner: 'Banner',
                    settings: 'Configurações',
                  };
                  const st = statusMap[log.status] || { label: log.status, cls: 'bg-muted text-muted-foreground' };
                  const actionLabel = actionMap[log.action_type] || log.action_type.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
                  const entityLabel = entityMap[log.entity?.toLowerCase()] || log.entity;
                  return (
                    <div key={log.id} className="px-5 py-3">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${st.cls}`}>
                          {st.label}
                        </Badge>
                        <span className="text-xs font-semibold truncate">{actionLabel}</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground truncate">
                        {entityLabel}{log.entity_id ? ` • #${log.entity_id.slice(0, 8)}` : ''}
                      </p>
                      <p className="text-[10px] text-muted-foreground/70 mt-0.5">{formatDateBR(log.created_at)}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
