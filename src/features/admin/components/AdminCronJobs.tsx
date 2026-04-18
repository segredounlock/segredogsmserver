import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table';
import { Button } from '@/shared/components/ui/button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { InfoCard } from '@/shared/components/ui/info-card';
import { Clock, RefreshCw, CheckCircle, XCircle, Timer, Zap, Package, ShoppingCart } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/shared/i18n/LanguageContext';
import { format, formatDistanceToNow } from 'date-fns';
import { ptBR, enUS } from 'date-fns/locale';
import { toast } from 'sonner';

const CRON_JOBS = [
  {
    id: 'sync_services',
    nameEn: 'Service Sync',
    namePt: 'Sincronização de Serviços',
    descEn: 'Syncs IMEI/File services from all active API connections every hour',
    descPt: 'Sincroniza serviços IMEI/File de todas as conexões ativas a cada hora',
    schedule: '0 * * * *',
    scheduleLabel: '1h',
    icon: Package,
    entity: 'cron',
    actionType: 'SYNC_SERVICES',
  },
  {
    id: 'check_orders',
    nameEn: 'Order Monitor',
    namePt: 'Monitor de Pedidos',
    descEn: 'Checks pending/processing order statuses every 5 minutes',
    descPt: 'Verifica status de pedidos pendentes/processando a cada 5 minutos',
    schedule: '*/5 * * * *',
    scheduleLabel: '5min',
    icon: ShoppingCart,
    entity: 'cron',
    actionType: 'CHECK_ORDERS',
  },
];

export const AdminCronJobs = () => {
  const { language } = useLanguage();
  const isPt = language === 'pt-BR';
  const locale = isPt ? ptBR : enUS;
  const queryClient = useQueryClient();

  // Fetch last executions from system_logs
  const { data: cronLogs = [], isLoading } = useQuery({
    queryKey: ['admin', 'cron_logs'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('system_logs')
        .select('*')
        .eq('entity', 'cron')
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      return data;
    },
    refetchInterval: 30000,
  });

  // Manual trigger
  const triggerMutation = useMutation({
    mutationFn: async (job: string) => {
      const { data, error } = await supabase.functions.invoke('cron-jobs', {
        body: { job },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (_, job) => {
      toast.success(isPt ? `Job "${job}" executado com sucesso` : `Job "${job}" executed successfully`);
      queryClient.invalidateQueries({ queryKey: ['admin', 'cron_logs'] });
    },
    onError: (err: any) => {
      toast.error(err.message || 'Erro ao executar job');
    },
  });

  const getLastExecution = (actionType: string) => {
    return cronLogs.find(l => l.action_type === actionType);
  };

  const statusBadgeClass = (status: string) => {
    if (status === 'SUCCESS') return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    if (status === 'ERROR') return 'bg-destructive/10 text-destructive border-destructive/20';
    return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">{isPt ? 'Tarefas Automáticas (Cron Jobs)' : 'Automated Tasks (Cron Jobs)'}</h2>
        <p className="text-sm text-muted-foreground mt-1">
          {isPt ? 'Monitoramento e execução manual das tarefas agendadas do sistema' : 'Monitor and manually trigger scheduled system tasks'}
        </p>
      </div>

      <InfoCard
        title={isPt ? 'Como funciona' : 'How it works'}
        lines={[
          isPt
            ? 'As tarefas são executadas automaticamente pelo <strong>pg_cron</strong> nos intervalos configurados.'
            : 'Tasks are executed automatically by <strong>pg_cron</strong> at configured intervals.',
          isPt
            ? 'Você pode disparar manualmente clicando em <strong>Executar Agora</strong>.'
            : 'You can trigger manually by clicking <strong>Run Now</strong>.',
        ]}
        color="cyan"
      />

      {/* Job Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {CRON_JOBS.map((job) => {
          const last = getLastExecution(job.actionType);
          const Icon = job.icon;
          return (
            <Card key={job.id} className="border-border/50">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-base">{isPt ? job.namePt : job.nameEn}</CardTitle>
                      <p className="text-xs text-muted-foreground mt-0.5">{isPt ? job.descPt : job.descEn}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs gap-1">
                    <Timer className="h-3 w-3" />
                    {job.scheduleLabel}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{isPt ? 'Última execução:' : 'Last run:'}</span>
                  {last ? (
                    <div className="flex items-center gap-2">
                      {last.status === 'SUCCESS' ? (
                        <CheckCircle className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 text-destructive" />
                      )}
                      <span className="text-xs">
                        {formatDistanceToNow(new Date(last.created_at), { addSuffix: true, locale })}
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground">{isPt ? 'Nenhuma' : 'None'}</span>
                  )}
                </div>
                {last?.response_time_ms && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{isPt ? 'Tempo:' : 'Duration:'}</span>
                    <span className="text-xs">{last.response_time_ms}ms</span>
                  </div>
                )}
                {last?.error_message && (
                  <div className="text-xs text-destructive bg-destructive/5 rounded-md p-2 border border-destructive/20">
                    {last.error_message}
                  </div>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full gap-2"
                  disabled={triggerMutation.isPending}
                  onClick={() => triggerMutation.mutate(job.id)}
                >
                  <Zap className="h-3.5 w-3.5" />
                  {isPt ? 'Executar Agora' : 'Run Now'}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent execution log table */}
      <Card className="border-border/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="h-5 w-5 text-muted-foreground" />
              {isPt ? 'Histórico de Execuções' : 'Execution History'}
            </CardTitle>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => queryClient.invalidateQueries({ queryKey: ['admin', 'cron_logs'] })}
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
            </div>
          ) : cronLogs.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              {isPt ? 'Nenhuma execução registrada ainda.' : 'No executions recorded yet.'}
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isPt ? 'Tarefa' : 'Task'}</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>{isPt ? 'Data/Hora' : 'Date/Time'}</TableHead>
                  <TableHead>{isPt ? 'Duração' : 'Duration'}</TableHead>
                  <TableHead>{isPt ? 'Detalhes' : 'Details'}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cronLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-medium text-xs">{log.action_type}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={statusBadgeClass(log.status)}>
                        {log.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {format(new Date(log.created_at), 'dd/MM HH:mm:ss')}
                    </TableCell>
                    <TableCell className="text-xs">
                      {log.response_time_ms ? `${log.response_time_ms}ms` : '—'}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground max-w-[200px] truncate">
                      {log.error_message || (isPt ? 'OK' : 'OK')}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
