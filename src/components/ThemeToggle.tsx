import { Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getBrazilHour } from '@/lib/brazil-time';

export const ThemeToggle = () => {
  const hour = getBrazilHour();
  const isDaytime = hour >= 6 && hour < 18;

  // Always dark mode — icon just reflects time of day
  return (
    <Button
      variant="ghost"
      size="sm"
      className="gap-1.5 text-muted-foreground hover:text-foreground pointer-events-none"
    >
      {isDaytime ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  );
};
