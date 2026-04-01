import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Construction, LifeBuoy } from 'lucide-react';

const Support = () => {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold md:text-3xl">Suporte</h1>
          <p className="text-sm text-muted-foreground mt-1">Entre em contato com nosso suporte</p>
        </div>
        <Card className="border-0 shadow-sm">
          <CardContent className="flex flex-col items-center justify-center py-16 gap-4">
            <LifeBuoy className="h-12 w-12 text-muted-foreground/50" />
            <p className="text-muted-foreground">Sistema de tickets em desenvolvimento.</p>
            <p className="text-sm text-muted-foreground">Em breve você poderá abrir chamados diretamente aqui.</p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Support;
