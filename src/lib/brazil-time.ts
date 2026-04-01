const TZ = 'America/Sao_Paulo';

/**
 * Get the current hour in Brazil timezone (0-23)
 */
export function getBrazilHour(): number {
  return parseInt(
    new Date().toLocaleString('pt-BR', { timeZone: TZ, hour: 'numeric', hour12: false })
  );
}

/**
 * Get greeting text + emoji based on Brazil time
 */
export function getGreeting(): { text: string; emoji: string } {
  const hour = getBrazilHour();
  if (hour < 5) return { text: 'Boa madrugada', emoji: '🌙' };
  if (hour < 12) return { text: 'Bom dia', emoji: '☀️' };
  if (hour < 18) return { text: 'Boa tarde', emoji: '🌤️' };
  return { text: 'Boa noite', emoji: '🌙' };
}

/**
 * Format a date string to Brazilian locale with correct timezone
 */
export function formatDateBR(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('pt-BR', { timeZone: TZ });
}

/**
 * Format a date string to Brazilian locale with time (HH:mm)
 */
export function formatDateTimeBR(dateStr: string): string {
  const d = new Date(dateStr);
  const date = d.toLocaleDateString('pt-BR', { timeZone: TZ });
  const time = d.toLocaleTimeString('pt-BR', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
  return `${date} às ${time}`;
}

/**
 * Format current time for display (HH:mm:ss)
 */
export function formatTimeBR(): string {
  return new Date().toLocaleTimeString('pt-BR', { timeZone: TZ });
}

/**
 * Format full date string (e.g. "quarta-feira, 1 de abril de 2026")
 */
export function formatFullDateBR(): string {
  return new Date().toLocaleDateString('pt-BR', {
    timeZone: TZ,
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Format weekday short (e.g. "seg", "ter")
 */
export function formatWeekdayShort(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('pt-BR', { timeZone: TZ, weekday: 'short' });
}
