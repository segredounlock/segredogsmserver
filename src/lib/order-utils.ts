import { useLanguage } from '@/i18n/LanguageContext';

/**
 * Status colors for order badges (Tailwind classes)
 */
export const statusColors: Record<string, string> = {
  pending: 'bg-destructive/10 text-destructive border-destructive/20 animate-pulse',
  processing: 'bg-warning/10 text-warning border-warning/20 animate-pulse',
  completed: 'bg-success/10 text-success border-success/20',
  cancelled: 'bg-destructive/10 text-destructive border-destructive/20',
  rejected: 'bg-destructive/10 text-destructive border-destructive/20',
};

/**
 * Get status color classes for a given status
 */
export function getStatusColor(status: string): string {
  return statusColors[status] || '';
}

/**
 * Hook to get translated status labels
 */
export function useStatusLabels() {
  const { t } = useLanguage();
  
  const getStatusLabel = (status: string): string => {
    const key = `status.${status}` as any;
    const translated = t(key);
    return translated !== key ? translated : status;
  };

  return { getStatusLabel };
}

/**
 * Static status labels (fallback for non-React contexts)
 */
export const statusLabels: Record<string, string> = {
  pending: 'Pendente',
  processing: 'Processando',
  completed: 'Concluído',
  cancelled: 'Cancelado',
  rejected: 'Rejeitado',
};

/**
 * Get status label for a given status (static, non-i18n)
 */
export function getStatusLabel(status: string): string {
  return statusLabels[status] || status;
}
