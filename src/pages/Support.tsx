import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LifeBuoy, MessageCircle, Clock, CheckCircle2 } from 'lucide-react';
import { InfoCard } from '@/components/ui/info-card';
import { mockTickets } from '@/lib/mockData';

const statusMap: Record<string, { label: string; color: string; icon: any }> = {
  open: { label: 'Aberto', color: 'bg-warning/10 text-warning border-warning/20', icon: Clock },
  answered: { label: 'Respondido', color: 'bg-primary/10 text-primary border-primary/20', icon: MessageCircle },
  closed: { label: 'Fechado', color: 'bg-success/10 text-success border-success/20', icon: CheckCircle2 },
};

const priorityMap: Record<string, { label: string; color: string }> = {
  high: { label: 'Alta', color: 'bg-destructive/10 text-destructive border-destructive/20' },
  medium: { label: 'Média', color: 'bg-warning/10 text-warning border-warning/20' },
  low: { label: 'Baixa', color: 'bg-muted text-muted-foreground' },
};

const Support = () => {
  return (
    <DashboardLayout>
      <div className="space-y-6 md:space-y-8">
        <div>
          <h1 className="font-heading text-2xl font-bold md:text-3xl">Suporte</h1>
          <p className="text-sm md:text-base text-muted-foreground mt-1">Acompanhe seus tickets de suporte</p>
        </div>
        <InfoCard
          title="Central de Suporte"
          color="cyan"
          lines={[
            '🎫 <strong>Tickets:</strong> Abra e acompanhe seus chamados de suporte aqui.',
            '⏱️ <strong>Resposta:</strong> Nosso time responde em até 24h úteis.',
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
                <p className="text-sm text-muted-foreground">Abertos</p>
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
                <p className="text-sm text-muted-foreground">Respondidos</p>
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
                <p className="text-sm text-muted-foreground">Fechados</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-6 md:p-7">
            <h3 className="font-heading text-lg md:text-xl font-semibold mb-5">Tickets Recentes</h3>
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
