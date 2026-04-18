import { useLanguage } from '@/shared/i18n/LanguageContext';
import { Card, CardContent } from '@/shared/components/ui/card';
import { BarChart3, Construction } from 'lucide-react';
import { InfoCard } from '@/shared/components/ui/info-card';

export const AdminReports = () => {
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold md:text-3xl">Relatórios</h1>
        <p className="text-sm text-muted-foreground mt-1">Relatórios e gráficos do sistema</p>
      </div>
      <InfoCard
        title="Relatórios & Analytics"
        color="blue"
        lines={[
          '📊 <strong>Em breve:</strong> Relatórios detalhados de pedidos, receita e performance de serviços.',
          '📈 <strong>Gráficos:</strong> Visualizações interativas para tomada de decisão.',
        ]}
      />
      <Card className="border-0 shadow-sm">
        <CardContent className="flex flex-col items-center justify-center py-16 gap-4">
          <Construction className="h-12 w-12 text-muted-foreground/50" />
          <p className="text-muted-foreground">Em breve — relatórios detalhados de pedidos, receita e serviços.</p>
        </CardContent>
      </Card>
    </div>
  );
};
