/**
 * Map Tailwind text color classes to RGBA glow values
 * Used for icon drop-shadows and active indicators
 */
export const glowMap: Record<string, string> = {
  'text-red-500': 'rgba(239,68,68,0.5)',
  'text-blue-500': 'rgba(59,130,246,0.5)',
  'text-blue-400': 'rgba(96,165,250,0.5)',
  'text-emerald-500': 'rgba(16,185,129,0.5)',
  'text-emerald-400': 'rgba(16,185,129,0.5)',
  'text-amber-500': 'rgba(245,158,11,0.5)',
  'text-amber-400': 'rgba(251,191,36,0.5)',
  'text-purple-500': 'rgba(168,85,247,0.5)',
  'text-purple-400': 'rgba(139,92,246,0.5)',
  'text-cyan-500': 'rgba(6,182,212,0.5)',
  'text-cyan-400': 'rgba(34,211,238,0.5)',
  'text-pink-500': 'rgba(236,72,153,0.5)',
  'text-pink-400': 'rgba(244,114,182,0.5)',
  'text-yellow-500': 'rgba(234,179,8,0.5)',
  'text-yellow-400': 'rgba(250,204,21,0.5)',
  'text-orange-500': 'rgba(249,115,22,0.5)',
  'text-orange-400': 'rgba(251,146,60,0.5)',
  'text-green-400': 'rgba(74,222,128,0.5)',
  'text-teal-400': 'rgba(45,212,191,0.5)',
  'text-indigo-400': 'rgba(129,140,248,0.5)',
  'text-rose-400': 'rgba(251,113,133,0.5)',
  'text-fuchsia-400': 'rgba(232,121,249,0.5)',
  'text-lime-400': 'rgba(163,230,53,0.5)',
  'text-violet-400': 'rgba(167,139,250,0.5)',
};

const DEFAULT_GLOW = 'rgba(148,163,184,0.3)';

/**
 * Get glow color for a Tailwind text color class
 */
export function getGlow(colorClass: string): string {
  return glowMap[colorClass] || DEFAULT_GLOW;
}

/**
 * Get solid (opacity 1) version of a glow color (for active indicators)
 */
export function getGlowSolid(colorClass: string): string {
  const glow = getGlow(colorClass);
  return glow.replace('0.5)', '1)');
}
