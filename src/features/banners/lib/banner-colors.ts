// Shared color classes for banner components
const colorMap: Record<string, { border: string; accent: string; iconBg: string; iconColor: string; glow: string }> = {
  yellow: {
    border: 'border-yellow-500/40',
    accent: 'bg-gradient-to-r from-yellow-500 to-yellow-500/50',
    iconBg: 'bg-yellow-500/15',
    iconColor: 'text-yellow-500',
    glow: 'shadow-[0_0_20px_rgba(234,179,8,0.12),0_0_6px_rgba(234,179,8,0.08),inset_0_0_12px_rgba(234,179,8,0.04)]',
  },
  cyan: {
    border: 'border-cyan-400/40',
    accent: 'bg-gradient-to-r from-cyan-400 to-cyan-400/50',
    iconBg: 'bg-cyan-400/15',
    iconColor: 'text-cyan-400',
    glow: 'shadow-[0_0_20px_rgba(34,211,238,0.12),0_0_6px_rgba(34,211,238,0.08),inset_0_0_12px_rgba(34,211,238,0.04)]',
  },
  green: {
    border: 'border-emerald-400/40',
    accent: 'bg-gradient-to-r from-emerald-400 to-emerald-400/50',
    iconBg: 'bg-emerald-400/15',
    iconColor: 'text-emerald-400',
    glow: 'shadow-[0_0_20px_rgba(16,185,129,0.12),0_0_6px_rgba(16,185,129,0.08),inset_0_0_12px_rgba(16,185,129,0.04)]',
  },
  red: {
    border: 'border-red-400/40',
    accent: 'bg-gradient-to-r from-red-400 to-red-400/50',
    iconBg: 'bg-red-400/15',
    iconColor: 'text-red-400',
    glow: 'shadow-[0_0_20px_rgba(248,113,113,0.12),0_0_6px_rgba(248,113,113,0.08),inset_0_0_12px_rgba(248,113,113,0.04)]',
  },
  purple: {
    border: 'border-purple-400/40',
    accent: 'bg-gradient-to-r from-purple-400 to-purple-400/50',
    iconBg: 'bg-purple-400/15',
    iconColor: 'text-purple-400',
    glow: 'shadow-[0_0_20px_rgba(167,139,250,0.12),0_0_6px_rgba(167,139,250,0.08),inset_0_0_12px_rgba(167,139,250,0.04)]',
  },
};

export const getColorClasses = (color: string) => {
  return colorMap[color] || colorMap.green;
};
