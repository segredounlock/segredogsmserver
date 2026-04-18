import { DashboardLayout } from '@/layout/DashboardLayout';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { LifeBuoy, MessageCircle, Clock, CheckCircle2 } from 'lucide-react';
import { InfoCard } from '@/shared/components/ui/info-card';
import { mockTickets } from '@/shared/lib/mockData';
import { useLanguage } from '@/shared/i18n/LanguageContext';

const Support = () => {
  const { t } = useLanguage();

  const statusMap: Record<string, { label: string; color: string; icon: any }> = {
    open: { label: t('support.statusOpen'), color: 'bg-warning/10 text-warning border-warning/20', icon: Clock },
    answered: { label: t('support.statusAnswered'), color: 'bg-primary/10 text-primary border-primary/20', icon: MessageCircle },
    closed: { label: t('support.statusClosed'), color: 'bg-success/10 text-success border-success/20', icon: CheckCircle2 },
  };

  const priorityMap: Record<string, { label: string; color: string }> = {
    high: { label: t('support.priorityHigh'), color: 'bg-destructive/10 text-destructive border-destructive/20' },
    medium: { label: t('support.priorityMedium'), color: 'bg-warning/10 text-warning border-warning/20' },
    low: { label: t('support.priorityLow'), color: 'bg-muted text-muted-foreground' },
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 md:space-y-8">
        <div>
          <h1 className="font-heading text-2xl font-bold md:text-3xl">{t('support.title')}</h1>
          <p className="text-sm md:text-base text-muted-foreground mt-1">{t('support.subtitle')}</p>
        </div>
        <InfoCard
          title={t('support.infoTitle')}
          color="cyan"
          lines={[
            t('support.infoLine1'),
            t('support.infoLine2'),
          ]}
        />

        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="border-0 shadow-sm">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-warning/12">
                <Clock className="h-7 w-7 text-warning" />
              </div>
              <div>
                <p className="font-heading text-3xl font-bold">{mockTickets.filter(t => t.status === 'open').length}</p>
                <p className="text-sm text-muted-foreground">{t('support.open')}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary/12">
                <MessageCircle className="h-7 w-7 text-primary" />
              </div>
              <div>
                <p className="font-heading text-3xl font-bold">{mockTickets.filter(t => t.status === 'answered').length}</p>
                <p className="text-sm text-muted-foreground">{t('support.answered')}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-success/12">
                <CheckCircle2 className="h-7 w-7 text-success" />
              </div>
              <div>
                <p className="font-heading text-3xl font-bold">{mockTickets.filter(t => t.status === 'closed').length}</p>
                <p className="text-sm text-muted-foreground">{t('support.closed')}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-6 md:p-7">
            <h3 className="font-heading text-lg md:text-xl font-semibold mb-5">{t('support.recentTickets')}</h3>
            <div className="space-y-4">
              {mockTickets.map((ticket) => {
                const status = statusMap[ticket.status] || statusMap.open;
                const priority = priorityMap[ticket.priority] || priorityMap.low;
                return (
                  <div key={ticket.id} className="flex items-start justify-between border-b border-border/50 pb-4 last:border-0 gap-4">
                    <div className="min-w-0 flex-1">
                      <p className="text-base font-medium">{ticket.subject}</p>
                      <p className="text-sm text-muted-foreground mt-1">{ticket.last_reply}</p>
                      <p className="text-xs text-muted-foreground mt-1">{new Date(ticket.created_at).toLocaleString('pt-BR')}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <Badge variant="outline" className={`text-xs ${status.color}`}>{status.label}</Badge>
                      <Badge variant="outline" className={`text-xs ${priority.color}`}>{priority.label}</Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Support;
