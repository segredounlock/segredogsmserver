import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { getGlow } from '@/shared/lib/glow-utils';

interface FloatingMenuIconProps {
  icon: LucideIcon;
  color: string;
  isActive: boolean;
  index: number;
  size?: string;
}

export function FloatingMenuIcon({ icon: Icon, color, isActive, index, size = 'h-5 w-5' }: FloatingMenuIconProps) {
  const glow = getGlow(color);
  return (
    <motion.div
      animate={{ y: [0, -3, 0] }}
      transition={{ y: { duration: 1.8, repeat: Infinity, ease: 'easeInOut', delay: index * 0.12 } }}
      whileHover={{ scale: 1.2, rotate: [0, -10, 10, 0] }}
      whileTap={{ scale: 0.9 }}
      style={!isActive ? { filter: `drop-shadow(0 0 6px ${glow})` } : { filter: `drop-shadow(0 0 8px ${glow})` }}
    >
      <Icon className={`${size} ${color}`} />
    </motion.div>
  );
}

export function FloatingGridIcon({ icon: Icon, color, isActive, index, size = 'h-6 w-6' }: FloatingMenuIconProps) {
  const glow = getGlow(color);
  return (
    <motion.div
      animate={{ y: [0, -2, 0] }}
      transition={{ y: { duration: 2, repeat: Infinity, ease: 'easeInOut', delay: index * 0.1 } }}
      style={{ filter: `drop-shadow(0 0 ${isActive ? '8px' : '5px'} ${glow})` }}
    >
      <Icon className={`${size} ${color}`} />
    </motion.div>
  );
}
