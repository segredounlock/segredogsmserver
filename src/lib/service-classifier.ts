/**
 * Classifica serviços nas 3 categorias da landing/admin com base
 * em palavras-chave do group_name (e nome como fallback).
 *
 * Categorias:
 *  - 'rental'  → Aluguel de ferramentas / boxes / dongles / VPN / contas digitais
 *  - 'server'  → Bypass / Remoção iCloud / FRP / passcode / blacklist / schematics
 *  - 'imei'    → desbloqueios, consultas, registros, KEY (default)
 */

export type ServiceCategory = 'imei' | 'server' | 'rental';

const RENTAL_KEYWORDS = [
  'aluguel', 'ferramenta', 'tool', 'box', 'dongle', 'vpn', 'canva',
  'gmail', 'criar conta', 'reembolso', 'octoplus', 'chimera', 'cheetah',
  'griffin', 'pandora', 'unlocktool', 'tsm', 'borneo', 'mdmfix',
  'phoenix', 'tira unlocker', 'guerratool', 'moto king', 'xrt',
  'xiaomi anonymouse', 'xiaomi fire', 'xiaomi key', 'xiaomi auth',
  'xiaomi repair', 'mi auth', 'ghost auth', 'mr auth', 'bd xiaomi',
  'android multi', 'hxru', 'surfshark',
];

const SERVER_KEYWORDS = [
  'bypass', 'iremoval', 'removal', 'ramdisk', 'passcode', 'hello ios',
  'id apple', 'apple id', 'frp', 'black list', 'blacklist',
  'schematic', 'problema de login', 'mdm',
];

const matches = (text: string, keywords: string[]) => {
  const lower = text.toLowerCase();
  return keywords.some(k => lower.includes(k));
};

export function classifyService(groupName: string | null | undefined, serviceName?: string): ServiceCategory {
  const text = `${groupName || ''} ${serviceName || ''}`.trim();
  if (!text) return 'imei';

  if (matches(text, RENTAL_KEYWORDS)) return 'rental';
  if (matches(text, SERVER_KEYWORDS)) return 'server';
  return 'imei';
}
