import { HelpCircle } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/components/ui/tooltip';

interface HelpTooltipProps {
  text: string;
  side?: 'top' | 'right' | 'bottom' | 'left';
  className?: string;
}

export const HelpTooltip = ({ text, side = 'top', className = '' }: HelpTooltipProps) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <button type="button" className={`inline-flex items-center justify-center h-4 w-4 rounded-full text-muted-foreground hover:text-foreground transition-colors ${className}`}>
        <HelpCircle className="h-3.5 w-3.5" />
      </button>
    </TooltipTrigger>
    <TooltipContent side={side} className="max-w-[240px] text-xs">
      {text}
    </TooltipContent>
  </Tooltip>
);
