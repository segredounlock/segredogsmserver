import { useLanguage } from '@/i18n/LanguageContext';
import { Card, CardContent } from '@/components/ui/card';
import { BarChart3, Construction } from 'lucide-react';

export const AdminReports = () => {
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold md:text-3xl">Relatórios</h1>
        <p className="text-sm text-muted-foreground mt-1">Relatórios e gráficos do sistema</p>
      </div>
      <Card className="border-0 shadow-sm">
        <CardContent className="flex flex-col items-center justify-center py-16 gap-4">
          <Construction className="h-12 w-12 text-muted-foreground/50" />
          <p className="text-muted-foreground">Em breve — relatórios detalhados de pedidos, receita e serviços.</p>
        </CardContent>
      </Card>
    </div>
  );
};
