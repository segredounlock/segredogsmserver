import { motion } from 'framer-motion';

interface AnimatedIconProps {
  size?: number;
  className?: string;
}

/* ═══════ AnimatedPackage (Caixa 3D) ═══════ */
export const AnimatedPackage = ({ size = 48, className }: AnimatedIconProps) => (
  <motion.svg
    viewBox="0 0 64 64"
    width={size}
    height={size}
    className={className}
    whileHover={{ scale: 1.1, rotate: 3 }}
    transition={{ type: 'spring', stiffness: 300 }}
  >
    <defs>
      <linearGradient id="boxGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="hsl(var(--primary) / 0.12)" />
        <stop offset="100%" stopColor="hsl(var(--accent) / 0.12)" />
      </linearGradient>
    </defs>
    {/* Corpo da caixa */}
    <motion.path
      d="M8 22L32 10L56 22V48L32 58L8 48V22Z"
      fill="url(#boxGrad)"
      stroke="hsl(var(--primary) / 0.3)"
      strokeWidth="1.5"
      initial={{ scale: 0.7, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 200 }}
    />
    {/* Linha central vertical */}
    <motion.line
      x1="32" y1="34" x2="32" y2="58"
      stroke="hsl(var(--primary) / 0.3)"
      strokeWidth="1.5"
      fill="none"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ delay: 0.4, duration: 0.5 }}
    />
    {/* Linha central horizontal */}
    <motion.line
      x1="8" y1="22" x2="56" y2="22"
      stroke="hsl(var(--primary) / 0.2)"
      strokeWidth="1"
      fill="none"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ delay: 0.3, duration: 0.4 }}
    />
    {/* Fita animada — dash offset */}
    <motion.path
      d="M20 16L32 22L44 16"
      stroke="hsl(var(--primary))"
      strokeWidth="2"
      fill="none"
      strokeDasharray="5 5"
      animate={{ strokeDashoffset: [0, -20] }}
      transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
    />
    {/* Sparkle */}
    <motion.circle
      cx="44" cy="14" r="2"
      fill="hsl(var(--primary))"
      animate={{ opacity: [0, 1, 0], scale: [0.5, 1.5, 0.5] }}
      transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
    />
  </motion.svg>
);

/* ═══════ AnimatedShoppingBag (Sacola) ═══════ */
export const AnimatedShoppingBag = ({ size = 48, className }: AnimatedIconProps) => (
  <motion.svg
    viewBox="0 0 64 64"
    width={size}
    height={size}
    className={className}
    whileHover={{ scale: 1.1, y: -2 }}
    transition={{ type: 'spring', stiffness: 300 }}
  >
    <defs>
      <linearGradient id="bagGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="hsl(var(--primary) / 0.12)" />
        <stop offset="100%" stopColor="hsl(var(--accent) / 0.12)" />
      </linearGradient>
    </defs>
    {/* Corpo da sacola */}
    <motion.path
      d="M12 24H52L48 54H16L12 24Z"
      fill="url(#bagGrad)"
      stroke="hsl(var(--primary) / 0.3)"
      strokeWidth="1.5"
      initial={{ y: 10, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 200 }}
    />
    {/* Alça — path drawing */}
    <motion.path
      d="M24 24V16C24 11.58 27.58 8 32 8C36.42 8 40 11.58 40 16V24"
      stroke="hsl(var(--primary))"
      strokeWidth="2.5"
      fill="none"
      strokeLinecap="round"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ delay: 0.3, duration: 0.8 }}
    />
    {/* Estrela sparkle central */}
    <motion.path
      d="M32 36L34 40L38 41L34 42L32 46L30 42L26 41L30 40Z"
      fill="hsl(var(--primary))"
      animate={{ scale: [1, 1.3, 1], opacity: [0.7, 1, 0.7] }}
      transition={{ duration: 2, repeat: Infinity }}
      style={{ transformOrigin: '32px 41px' }}
    />
  </motion.svg>
);

/* ═══════ AnimatedWallet (Carteira) ═══════ */
export const AnimatedWallet = ({ size = 48, className }: AnimatedIconProps) => (
  <motion.svg
    viewBox="0 0 64 64"
    width={size}
    height={size}
    className={className}
    whileHover={{ scale: 1.1 }}
    transition={{ type: 'spring', stiffness: 300 }}
  >
    <defs>
      <linearGradient id="walletGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="hsl(var(--primary) / 0.1)" />
        <stop offset="100%" stopColor="hsl(var(--accent) / 0.1)" />
      </linearGradient>
    </defs>
    {/* Corpo da carteira */}
    <motion.rect
      x="6" y="16" width="48" height="36" rx="6"
      fill="url(#walletGrad)"
      stroke="hsl(var(--primary) / 0.3)"
      strokeWidth="1.5"
      initial={{ scale: 0.8 }}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', stiffness: 200 }}
    />
    {/* Aba superior */}
    <motion.path
      d="M6 22C6 18.69 8.69 16 12 16H52C55.31 16 58 18.69 58 22H6Z"
      fill="hsl(var(--primary) / 0.2)"
      initial={{ scaleY: 0 }}
      animate={{ scaleY: 1 }}
      transition={{ delay: 0.2 }}
      style={{ transformOrigin: '32px 16px' }}
    />
    {/* Botão/fecho — pulso */}
    <motion.circle
      cx="50" cy="34" r="5"
      fill="hsl(var(--primary))"
      animate={{ scale: [1, 1.2, 1] }}
      transition={{ duration: 2, repeat: Infinity, repeatDelay: 2 }}
    />
    {/* Moeda 1 flutuando */}
    <motion.circle
      cx="20" cy="10" r="6"
      fill="hsl(var(--primary) / 0.8)"
      animate={{ y: [0, -4, 0], opacity: 1 }}
      transition={{ delay: 0.5, duration: 2, repeat: Infinity, repeatType: 'reverse' }}
    />
    <motion.text
      x="20" y="13"
      fontSize="8"
      fill="hsl(var(--primary-foreground))"
      textAnchor="middle"
      fontWeight="bold"
    >$</motion.text>
    {/* Moeda 2 */}
    <motion.circle
      cx="34" cy="8" r="5"
      fill="hsl(var(--accent) / 0.6)"
      animate={{ y: [0, -3, 0] }}
      transition={{ delay: 0.8, duration: 2.5, repeat: Infinity, repeatType: 'reverse' }}
    />
  </motion.svg>
);

/* ═══════ AnimatedTrophy (Troféu) ═══════ */
export const AnimatedTrophy = ({ size = 48, className }: AnimatedIconProps) => {
  const sparkles = [
    { cx: 14, cy: 12, delay: 0.8 },
    { cx: 50, cy: 10, delay: 1.2 },
    { cx: 46, cy: 28, delay: 1.5 },
  ];

  return (
    <motion.svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      whileHover={{ scale: 1.1 }}
      transition={{ type: 'spring', stiffness: 300 }}
    >
      <defs>
        <linearGradient id="trophyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="hsl(var(--primary) / 0.15)" />
          <stop offset="100%" stopColor="hsl(var(--accent) / 0.15)" />
        </linearGradient>
      </defs>
      {/* Corpo do troféu */}
      <motion.path
        d="M20 8H44V28C44 34.63 38.63 40 32 40C25.37 40 20 34.63 20 28V8Z"
        fill="url(#trophyGrad)"
        stroke="hsl(var(--primary) / 0.3)"
        strokeWidth="1.5"
        initial={{ scale: 0, y: 10 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 200 }}
      />
      {/* Alça esquerda */}
      <motion.path
        d="M20 14H14C11.79 14 10 15.79 10 18V22C10 24.21 11.79 26 14 26H20"
        stroke="hsl(var(--primary) / 0.4)"
        strokeWidth="1.5"
        fill="none"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ delay: 0.4, duration: 0.6 }}
      />
      {/* Alça direita */}
      <motion.path
        d="M44 14H50C52.21 14 54 15.79 54 18V22C54 24.21 52.21 26 50 26H44"
        stroke="hsl(var(--primary) / 0.4)"
        strokeWidth="1.5"
        fill="none"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ delay: 0.5, duration: 0.6 }}
      />
      {/* Haste */}
      <motion.rect
        x="29" y="40" width="6" height="8"
        fill="hsl(var(--primary) / 0.3)"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ delay: 0.5 }}
        style={{ transformOrigin: '32px 40px' }}
      />
      {/* Base */}
      <motion.rect
        x="22" y="48" width="20" height="4" rx="2"
        fill="hsl(var(--primary) / 0.3)"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.6 }}
        style={{ transformOrigin: '32px 50px' }}
      />
      {/* Estrela central rotativa */}
      <motion.path
        d="M32 16L34 22L40 23L35 27L36 33L32 30L28 33L29 27L24 23L30 22Z"
        fill="hsl(var(--primary))"
        animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
        transition={{ duration: 3, repeat: Infinity }}
        style={{ transformOrigin: '32px 24px' }}
      />
      {/* Sparkles */}
      {sparkles.map((s, i) => (
        <motion.circle
          key={i}
          cx={s.cx}
          cy={s.cy}
          r="2"
          fill="hsl(var(--primary))"
          animate={{ opacity: [0, 1, 0], scale: [0, 1.5, 0] }}
          transition={{ delay: s.delay, duration: 1.5, repeat: Infinity, repeatDelay: 2 }}
        />
      ))}
    </motion.svg>
  );
};

/* ═══════ AnimatedCreditCard ═══════ */
export const AnimatedCreditCard = ({ size = 48, className }: AnimatedIconProps) => (
  <motion.svg
    viewBox="0 0 64 64"
    width={size}
    height={size}
    className={className}
    whileHover={{ scale: 1.1, rotate: -5 }}
    transition={{ type: 'spring', stiffness: 300 }}
  >
    <defs>
      <linearGradient id="cardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="hsl(var(--primary) / 0.15)" />
        <stop offset="100%" stopColor="hsl(var(--accent) / 0.15)" />
      </linearGradient>
      <linearGradient id="shimmerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="transparent" />
        <stop offset="50%" stopColor="hsl(var(--primary) / 0.15)" />
        <stop offset="100%" stopColor="transparent" />
      </linearGradient>
    </defs>
    {/* Corpo do cartão */}
    <motion.rect
      x="4" y="14" width="56" height="36" rx="6"
      fill="url(#cardGrad)"
      stroke="hsl(var(--primary) / 0.3)"
      strokeWidth="1.5"
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 200 }}
    />
    {/* Faixa magnética */}
    <motion.rect
      x="4" y="22" width="56" height="6"
      fill="hsl(var(--primary) / 0.2)"
      initial={{ scaleX: 0 }}
      animate={{ scaleX: 1 }}
      transition={{ delay: 0.3, duration: 0.4 }}
      style={{ transformOrigin: '4px 25px' }}
    />
    {/* Chip */}
    <motion.rect
      x="12" y="32" width="10" height="7" rx="2"
      fill="hsl(var(--primary) / 0.5)"
      animate={{ opacity: [0, 1, 0.7, 1] }}
      transition={{ delay: 0.5, duration: 1, repeat: Infinity, repeatDelay: 3 }}
    />
    {/* Números — dots */}
    {[0, 1, 2, 3].map((group) => (
      <motion.g key={group} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 + group * 0.1 }}>
        {[0, 1, 2, 3].map((dot) => (
          <circle
            key={dot}
            cx={12 + group * 12 + dot * 3}
            cy="43"
            r="1"
            fill="hsl(var(--primary) / 0.4)"
          />
        ))}
      </motion.g>
    ))}
    {/* Shimmer sweep */}
    <motion.rect
      x="-20" y="14" width="20" height="36" rx="6"
      fill="url(#shimmerGrad)"
      initial={{ x: -20 }}
      animate={{ x: 84 }}
      transition={{ duration: 2, repeat: Infinity, repeatDelay: 4 }}
    />
  </motion.svg>
);

/* ═══════ AnimatedSignalBars (Sinal Crescente/Decrescente) ═══════ */
export const AnimatedSignalBars = ({ size = 48, className }: AnimatedIconProps) => {
  const barCount = 5;
  const barWidth = 6;
  const gap = 3;
  const maxHeight = 36;
  const baseY = 50;

  return (
    <motion.svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      whileHover={{ scale: 1.1 }}
      transition={{ type: 'spring', stiffness: 300 }}
    >
      <defs>
        <linearGradient id="signalGrad" x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="hsl(var(--primary) / 0.4)" />
          <stop offset="100%" stopColor="hsl(var(--primary))" />
        </linearGradient>
      </defs>
      {Array.from({ length: barCount }).map((_, i) => {
        const height = ((i + 1) / barCount) * maxHeight;
        const x = 14 + i * (barWidth + gap);
        return (
          <motion.rect
            key={i}
            x={x}
            rx="2"
            width={barWidth}
            fill="url(#signalGrad)"
            initial={{ height: 0, y: baseY }}
            animate={{
              height: [0, height, height, 0],
              y: [baseY, baseY - height, baseY - height, baseY],
            }}
            transition={{
              duration: 2.4,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: i * 0.15,
            }}
          />
        );
      })}
      {/* Glow pulse */}
      <motion.circle
        cx="32"
        cy="12"
        r="3"
        fill="hsl(var(--primary))"
        animate={{ opacity: [0, 1, 0], scale: [0.5, 1.2, 0.5] }}
        transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 0.5 }}
      />
    </motion.svg>
  );
};
