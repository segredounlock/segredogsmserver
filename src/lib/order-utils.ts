/**
 * Status colors for order badges (Tailwind classes)
 */
export const statusColors: Record<string, string> = {
  pending: 'bg-warning/10 text-warning border-warning/20 animate-pulse',
  processing: 'bg-blue-500/10 text-blue-400 border-blue-500/20 animate-pulse',
  completed: 'bg-success/10 text-success border-success/20',
  cancelled: 'bg-destructive/10 text-destructive border-destructive/20',
  rejected: 'bg-destructive/10 text-destructive border-destructive/20',
};

/**
 * Status labels in Portuguese
 */
export const statusLabels: Record<string, string> = {
  pending: 'Pendente',
  processing: 'Processando',
  completed: 'Concluído',
  cancelled: 'Cancelado',
  rejected: 'Rejeitado',
};

/**
 * Get status color classes for a given status
 */
export function getStatusColor(status: string): string {
  return statusColors[status] || '';
}

/**
 * Get status label for a given status
 */
export function getStatusLabel(status: string): string {
  return statusLabels[status] || status;
}
