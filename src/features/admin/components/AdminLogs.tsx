import { Card, CardContent } from '@/shared/components/ui/card';
import { InfoCard } from '@/shared/components/ui/info-card';
import { Badge } from '@/shared/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Activity, FileText, AlertTriangle, CheckCircle } from 'lucide-react';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/shared/i18n/LanguageContext';

const statusBadge = (status: string) => {
  if (status === 'SUCCESS') return 'bg-success/10 text-success border-success/20';
  if (status === 'ERROR') return 'bg-destructive/10 text-destructive border-destructive/20';
  return 'bg-warning/10 text-warning border-warning/20';
};

export const AdminLogs = () => {
  const { t } = useLanguage();
  const { data: logs = [], isLoading: logsLoading } = useQuery({
    queryKey: ['admin', 'system_logs'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('system_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);
      if (error) throw error;
      return data;
    },
  });

  const { data: audit = [], isLoading: auditLoading } = useQuery({
    queryKey: ['admin', 'audit_trail'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('audit_trail')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);
      if (error) throw error;
      return data;
    },
  });

  const successCount = logs.filter(l => l.status === 'SUCCESS').length;
  const errorCount = logs.filter(l => l.status === 'ERROR').length;

  const stats = [
    { icon: Activity, label: t('adminLogs.totalLogs'), value: String(logs.length), color: 'hsl(var(--primary))', bgColor: 'hsl(var(--primary) / 0.12)' },
    { icon: CheckCircle, label: t('adminLogs.success'), value: String(successCount), color: 'hsl(var(--stat-green))', bgColor: 'hsl(var(--stat-green) / 0.12)' },
    { icon: AlertTriangle, label: t('adminLogs.errors'), value: String(errorCount), color: 'hsl(var(--destructive))', bgColor: 'hsl(var(--destructive) / 0.12)' },
    { icon: FileText, label: t('adminLogs.audit'), value: String(audit.length), color: 'hsl(var(--stat-teal))', bgColor: 'hsl(var(--stat-teal) / 0.12)' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold md:text-3xl">{t('adminLogs.title')}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t('adminLogs.subtitle')}</p>
      </div>
      <InfoCard
        title={t('adminLogs.infoTitle')}
        color="cyan"
        lines={[
          '📋 <strong>' + t('adminLogs.totalLogs') + '</strong>',
          '🔎 <strong>' + t('adminLogs.audit') + '</strong>',
        ]}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <Card key={i} className="border-0 shadow-sm">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: stat.bgColor }}>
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

      <Tabs defaultValue="logs">
        <TabsList>
          <TabsTrigger value="logs">{t('adminLogs.systemLogs')}</TabsTrigger>
          <TabsTrigger value="audit">{t('adminLogs.auditTrail')}</TabsTrigger>
        </TabsList>

        <TabsContent value="logs">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-5">
              {logsLoading ? (
                <div className="space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
              ) : logs.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">{t('adminLogs.noLogs')}</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('adminLogs.action')}</TableHead>
                      <TableHead>{t('adminLogs.entity')}</TableHead>
                      <TableHead>{t('adminLogs.status')}</TableHead>
                      <TableHead>{t('adminLogs.time')}</TableHead>
                      <TableHead>{t('adminLogs.error')}</TableHead>
                      <TableHead>{t('adminLogs.date')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {logs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell className="font-mono text-xs">{log.action_type}</TableCell>
                        <TableCell className="text-sm">{log.entity}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={`text-xs ${statusBadge(log.status)}`}>{log.status}</Badge>
                        </TableCell>
                        <TableCell className="font-mono text-xs">{log.response_time_ms ?? '—'}</TableCell>
                        <TableCell className="text-xs text-destructive max-w-[200px] truncate">{log.error_message || '—'}</TableCell>
                        <TableCell className="text-muted-foreground text-xs">
                          {new Date(log.created_at).toLocaleString('pt-BR')}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-5">
              {auditLoading ? (
                <div className="space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
              ) : audit.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">{t('adminLogs.noAudit')}</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('adminLogs.type')}</TableHead>
                      <TableHead>{t('adminLogs.entity')}</TableHead>
                      <TableHead>{t('adminLogs.entityId')}</TableHead>
                      <TableHead>{t('adminLogs.description')}</TableHead>
                      <TableHead>{t('adminLogs.date')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {audit.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">{item.change_type}</Badge>
                        </TableCell>
                        <TableCell className="text-sm">{item.entity}</TableCell>
                        <TableCell className="font-mono text-xs">{item.entity_id?.slice(0, 8) || '—'}</TableCell>
                        <TableCell className="max-w-[250px] truncate text-sm">{item.description || '—'}</TableCell>
                        <TableCell className="text-muted-foreground text-xs">
                          {new Date(item.created_at).toLocaleString('pt-BR')}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
