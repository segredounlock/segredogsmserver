import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useBrazilTime } from '@/lib/brazil-time';

export const ThemeToggle = () => {
  const { greeting, icon } = useBrazilTime();

  // Always dark mode — toggle is now just a display element
  return (
    <Button
      variant="ghost"
      size="sm"
      className="gap-1.5 text-muted-foreground hover:text-foreground pointer-events-none"
    >
      {icon === 'sun' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  );
};
