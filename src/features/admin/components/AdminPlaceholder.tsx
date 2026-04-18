import { Card, CardContent } from '@/shared/components/ui/card';
import { Construction } from 'lucide-react';

interface PlaceholderPageProps {
  title: string;
  description: string;
}

export const AdminPlaceholder = ({ title, description }: PlaceholderPageProps) => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold md:text-3xl">{title}</h1>
        <p className="text-sm text-muted-foreground mt-1">{description}</p>
      </div>
      <Card className="border-0 shadow-sm">
        <CardContent className="flex flex-col items-center justify-center py-16 gap-4">
          <Construction className="h-12 w-12 text-muted-foreground/50" />
          <p className="text-muted-foreground">Em breve — esta funcionalidade está sendo desenvolvida.</p>
        </CardContent>
      </Card>
    </div>
  );
};
