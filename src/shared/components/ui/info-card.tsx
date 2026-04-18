import { Info } from 'lucide-react';
import { Card, CardContent } from '@/shared/components/ui/card';

interface InfoCardProps {
  title: string;
  lines: string[];
  color?: 'emerald' | 'blue' | 'amber' | 'red' | 'purple' | 'cyan';
}

const colorStyles: Record<string, { border: string; bg: string; icon: string; title: string }> = {
  emerald: { border: 'border-emerald-500/20', bg: 'bg-emerald-500/5', icon: 'text-emerald-400', title: 'text-emerald-400' },
  blue: { border: 'border-blue-500/20', bg: 'bg-blue-500/5', icon: 'text-blue-400', title: 'text-blue-400' },
  amber: { border: 'border-amber-500/20', bg: 'bg-amber-500/5', icon: 'text-amber-400', title: 'text-amber-400' },
  red: { border: 'border-red-500/20', bg: 'bg-red-500/5', icon: 'text-red-400', title: 'text-red-400' },
  purple: { border: 'border-purple-500/20', bg: 'bg-purple-500/5', icon: 'text-purple-400', title: 'text-purple-400' },
  cyan: { border: 'border-cyan-500/20', bg: 'bg-cyan-500/5', icon: 'text-cyan-400', title: 'text-cyan-400' },
};

export const InfoCard = ({ title, lines, color = 'emerald' }: InfoCardProps) => {
  const s = colorStyles[color] || colorStyles.emerald;
  return (
    <Card className={`${s.border} ${s.bg}`}>
      <CardContent className="p-4">
        <div className="flex items-start gap-2">
          <Info className={`h-4 w-4 ${s.icon} mt-0.5 shrink-0`} />
          <div>
            <p className={`text-sm font-semibold ${s.title}`}>{title}</p>
            {lines.map((line, i) => (
              <p key={i} className="text-xs text-muted-foreground mt-0.5" dangerouslySetInnerHTML={{ __html: line }} />
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
