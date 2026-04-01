import { motion } from 'framer-motion';

interface AnimatedIconProps {
  size?: number;
  className?: string;
}

/* ═══════ AnimatedUsers (Pessoas) ═══════ */
export const AnimatedUsers = ({ size = 48, className }: AnimatedIconProps) => (
  <motion.svg
    viewBox="0 0 64 64"
    width={size}
    height={size}
    className={className}
    whileHover={{ scale: 1.1 }}
    transition={{ type: 'spring', stiffness: 300 }}
  >
    {/* Pessoa central — cabeça */}
    <motion.circle
      cx="32" cy="20" r="8"
      fill="hsl(var(--primary) / 0.2)"
      stroke="hsl(var(--primary) / 0.3)"
      strokeWidth="1.5"
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', stiffness: 200 }}
    />
    {/* Pessoa central — corpo */}
    <motion.path
      d="M18 48C18 40.268 24.268 34 32 34C39.732 34 46 40.268 46 48"
      stroke="hsl(var(--primary) / 0.3)"
      strokeWidth="1.5"
      fill="hsl(var(--primary) / 0.1)"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ delay: 0.3, duration: 0.6 }}
    />
    {/* Pessoa esquerda — cabeça */}
    <motion.circle
      cx="16" cy="24" r="6"
      fill="hsl(var(--accent) / 0.15)"
      stroke="hsl(var(--accent) / 0.2)"
      strokeWidth="1"
      initial={{ x: -10, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ delay: 0.4, type: 'spring' }}
    />
    {/* Pessoa esquerda — corpo */}
    <motion.path
      d="M6 50C6 44.477 10.477 36 16 36"
      stroke="hsl(var(--accent) / 0.2)"
      strokeWidth="1"
      fill="none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.5 }}
    />
    {/* Pessoa direita — cabeça */}
    <motion.circle
      cx="48" cy="24" r="6"
      fill="hsl(var(--accent) / 0.15)"
      stroke="hsl(var(--accent) / 0.2)"
      strokeWidth="1"
      initial={{ x: 10, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ delay: 0.5, type: 'spring' }}
    />
    {/* Pessoa direita — corpo */}
    <motion.path
      d="M58 50C58 44.477 53.523 36 48 36"
      stroke="hsl(var(--accent) / 0.2)"
      strokeWidth="1"
      fill="none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.6 }}
    />
    {/* Pulse ring */}
    <motion.circle
      cx="32" cy="20" r="12"
      fill="none"
      stroke="hsl(var(--primary) / 0.2)"
      strokeWidth="1"
      animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
      transition={{ duration: 3, repeat: Infinity }}
    />
  </motion.svg>
);

/* ═══════ AnimatedCrown (Coroa — CRM) ═══════ */
export const AnimatedCrown = ({ size = 48, className }: AnimatedIconProps) => {
  const jewels = [
    { cx: 20, cy: 22, delay: 0.5 },
    { cx: 32, cy: 16, delay: 0.6 },
    { cx: 44, cy: 22, delay: 0.7 },
  ];

  return (
    <motion.svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      whileHover={{ scale: 1.1, y: -2 }}
      transition={{ type: 'spring', stiffness: 300 }}
    >
      <defs>
        <linearGradient id="crownGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="hsl(var(--primary) / 0.15)" />
          <stop offset="100%" stopColor="hsl(var(--accent) / 0.15)" />
        </linearGradient>
      </defs>
      {/* Corpo da coroa */}
      <motion.path
        d="M8 44L16 20L32 32L48 20L56 44H8Z"
        fill="url(#crownGrad)"
        stroke="hsl(var(--primary) / 0.3)"
        strokeWidth="1.5"
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200 }}
      />
      {/* Base da coroa */}
      <motion.rect
        x="8" y="44" width="48" height="6" rx="2"
        fill="hsl(var(--primary) / 0.2)"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.3 }}
        style={{ transformOrigin: '32px 47px' }}
      />
      {/* Jóias pulsantes */}
      {jewels.map((j, i) => (
        <motion.circle
          key={i}
          cx={j.cx}
          cy={j.cy}
          r="3"
          fill="hsl(var(--primary))"
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ delay: j.delay, duration: 2, repeat: Infinity }}
        />
      ))}
      {/* Sparkle estrela no topo */}
      <motion.path
        d="M32 8L33 12L37 13L33 14L32 18L31 14L27 13L31 12Z"
        fill="hsl(var(--primary))"
        animate={{ scale: [1, 1.3, 1], opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 2, repeat: Infinity }}
        style={{ transformOrigin: '32px 13px' }}
      />
    </motion.svg>
  );
};

/* ═══════ AnimatedGear (Engrenagem) ═══════ */
export const AnimatedGear = ({ size = 48, className }: AnimatedIconProps) => (
  <motion.svg
    viewBox="0 0 64 64"
    width={size}
    height={size}
    className={className}
    whileHover={{ scale: 1.1 }}
    transition={{ type: 'spring', stiffness: 300 }}
  >
    <defs>
      <linearGradient id="gearGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="hsl(var(--primary) / 0.12)" />
        <stop offset="100%" stopColor="hsl(var(--accent) / 0.12)" />
      </linearGradient>
    </defs>
    {/* Engrenagem com rotação contínua */}
    <motion.path
      d="M32 6L36 10L42 8L42 14L48 16L46 22L52 26L48 30L52 34L46 38L48 44L42 46L42 52L36 50L32 54L28 50L22 52L22 46L16 44L18 38L12 34L16 30L12 26L18 22L16 16L22 14L22 8L28 10Z"
      fill="url(#gearGrad)"
      stroke="hsl(var(--primary) / 0.3)"
      strokeWidth="1.5"
      animate={{ rotate: 360 }}
      transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
      style={{ transformOrigin: '32px 30px' }}
    />
    {/* Centro */}
    <motion.circle
      cx="32" cy="30" r="8"
      fill="hsl(var(--primary) / 0.2)"
      stroke="hsl(var(--primary) / 0.4)"
      strokeWidth="1.5"
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{ duration: 2, repeat: Infinity }}
    />
    {/* Ponto central */}
    <circle cx="32" cy="30" r="3" fill="hsl(var(--primary) / 0.5)" />
  </motion.svg>
);

/* ═══════ AnimatedWrench (Chave) ═══════ */
export const AnimatedWrench = ({ size = 48, className }: AnimatedIconProps) => {
  const sparkles = [
    { cx: 12, cy: 12, delay: 0.6 },
    { cx: 52, cy: 52, delay: 0.9 },
    { cx: 48, cy: 12, delay: 1.2 },
  ];

  return (
    <motion.svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      whileHover={{ scale: 1.1, rotate: -10 }}
      transition={{ type: 'spring', stiffness: 300 }}
    >
      <defs>
        <linearGradient id="wrenchGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="hsl(var(--primary) / 0.12)" />
          <stop offset="100%" stopColor="hsl(var(--accent) / 0.12)" />
        </linearGradient>
      </defs>
      {/* Chave */}
      <motion.path
        d="M46 8C40 8 35 13 35 19C35 21 35.5 22.5 36.5 24L16 44C14 46 14 49 16 51L13 54C12 55 12 57 14 58C16 59 18 59 19 58L22 55C24 57 27 57 29 55L49 34.5C50.5 35.5 52 36 54 36C60 36 64 31 64 25C64 22 63 20 61 18L54 25L48 22L46 16L53 9C51 8 48 8 46 8Z"
        fill="url(#wrenchGrad)"
        stroke="hsl(var(--primary) / 0.3)"
        strokeWidth="1.5"
        initial={{ rotate: -30, opacity: 0 }}
        animate={{ rotate: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 150 }}
        style={{ transformOrigin: '32px 32px' }}
      />
      {/* Sparkles */}
      {sparkles.map((s, i) => (
        <motion.circle
          key={i}
          cx={s.cx}
          cy={s.cy}
          r="2"
          fill="hsl(var(--primary))"
          animate={{ opacity: [0, 1, 0], scale: [0.5, 1.5, 0.5] }}
          transition={{ delay: s.delay, duration: 1.5, repeat: Infinity, repeatDelay: 2 }}
        />
      ))}
    </motion.svg>
  );
};

/* ═══════ AnimatedCoins (Moedas) ═══════ */
export const AnimatedCoins = ({ size = 48, className }: AnimatedIconProps) => (
  <motion.svg
    viewBox="0 0 64 64"
    width={size}
    height={size}
    className={className}
    whileHover={{ scale: 1.1 }}
    transition={{ type: 'spring', stiffness: 300 }}
  >
    {/* Stack de 3 moedas */}
    {[0, 1, 2].map((i) => (
      <motion.ellipse
        key={i}
        cx="28"
        cy={40 - i * 6}
        rx="18"
        ry="6"
        fill={`hsl(var(--primary) / ${0.1 + i * 0.05})`}
        stroke="hsl(var(--primary) / 0.3)"
        strokeWidth="1.5"
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={{ delay: 0.1 * i, type: 'spring' }}
        style={{ transformOrigin: '28px ' + (40 - i * 6) + 'px' }}
      />
    ))}
    {/* Moeda lateral flutuante com "$" */}
    <motion.circle
      cx="46" cy="18" r="8"
      fill="hsl(var(--primary) / 0.2)"
      stroke="hsl(var(--primary) / 0.4)"
      strokeWidth="1.5"
      animate={{ y: [0, -5, 0] }}
      transition={{ delay: 0.5, duration: 2, repeat: Infinity, repeatType: 'reverse' }}
    />
    <motion.text
      x="46" y="22"
      fontSize="10"
      fill="hsl(var(--primary))"
      textAnchor="middle"
      fontWeight="bold"
      animate={{ y: [0, -5, 0] }}
      transition={{ delay: 0.5, duration: 2, repeat: Infinity, repeatType: 'reverse' }}
    >$</motion.text>
  </motion.svg>
);

/* ═══════ AnimatedChat (Bolhas) ═══════ */
export const AnimatedChat = ({ size = 48, className }: AnimatedIconProps) => (
  <motion.svg
    viewBox="0 0 64 64"
    width={size}
    height={size}
    className={className}
    whileHover={{ scale: 1.1 }}
    transition={{ type: 'spring', stiffness: 300 }}
  >
    {/* Bolha 1 — principal */}
    <motion.path
      d="M8 14H42C44.2 14 46 15.8 46 18V34C46 36.2 44.2 38 42 38H20L12 46V38H10C7.8 38 6 36.2 6 34V18C6 15.8 7.8 14 10 14Z"
      fill="hsl(var(--primary) / 0.1)"
      stroke="hsl(var(--primary) / 0.3)"
      strokeWidth="1.5"
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 200 }}
    />
    {/* Bolha 2 — menor, sobreposta */}
    <motion.path
      d="M24 28H54C56.2 28 58 29.8 58 32V44C58 46.2 56.2 48 54 48H48V54L40 48H26C23.8 48 22 46.2 22 44V32C22 29.8 23.8 28 26 28Z"
      fill="hsl(var(--accent) / 0.08)"
      stroke="hsl(var(--accent) / 0.25)"
      strokeWidth="1.5"
      initial={{ x: 10, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
    />
    {/* Typing dots */}
    {[0, 1, 2].map((i) => (
      <motion.circle
        key={i}
        cx={18 + i * 6}
        cy="26"
        r="2"
        fill="hsl(var(--primary) / 0.5)"
        animate={{ y: [0, -3, 0] }}
        transition={{ delay: i * 0.15, duration: 0.6, repeat: Infinity, repeatDelay: 1.5 }}
      />
    ))}
  </motion.svg>
);

/* ═══════ AnimatedBell (Sino) ═══════ */
export const AnimatedBell = ({ size = 48, className }: AnimatedIconProps) => (
  <motion.svg
    viewBox="0 0 64 64"
    width={size}
    height={size}
    className={className}
    whileHover={{ scale: 1.1 }}
    transition={{ type: 'spring', stiffness: 300 }}
  >
    {/* Corpo do sino com shake */}
    <motion.path
      d="M32 6C33.1 6 34 6.9 34 8V10C40.1 11.2 44 16.7 44 23V36L50 42H14L20 36V23C20 16.7 23.9 11.2 30 10V8C30 6.9 30.9 6 32 6Z"
      fill="hsl(var(--primary) / 0.15)"
      stroke="hsl(var(--primary) / 0.3)"
      strokeWidth="1.5"
      animate={{ rotate: [0, 8, -8, 5, -5, 0] }}
      transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 4 }}
      style={{ transformOrigin: '32px 8px' }}
    />
    {/* Badalo */}
    <motion.path
      d="M26 44C26 47.3 28.7 50 32 50C35.3 50 38 47.3 38 44"
      stroke="hsl(var(--primary) / 0.3)"
      strokeWidth="1.5"
      fill="none"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ delay: 0.3, duration: 0.5 }}
    />
    {/* Barra inferior */}
    <motion.line
      x1="14" y1="42" x2="50" y2="42"
      stroke="hsl(var(--primary) / 0.3)"
      strokeWidth="1.5"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ delay: 0.2, duration: 0.4 }}
    />
    {/* Dot de notificação vermelho */}
    <motion.circle
      cx="46" cy="14" r="5"
      fill="hsl(var(--destructive))"
      animate={{ scale: [1, 1.2, 1] }}
      transition={{ duration: 1.5, repeat: Infinity }}
    />
    {/* Ondas de som */}
    {[0, 1].map((i) => (
      <motion.path
        key={i}
        d={i === 0 ? 'M50 20C52 18 52 14 50 12' : 'M54 22C58 18 58 10 54 8'}
        stroke="hsl(var(--primary) / 0.3)"
        strokeWidth="1.5"
        fill="none"
        animate={{ opacity: [0, 0.7, 0] }}
        transition={{ delay: i * 0.3, duration: 1.5, repeat: Infinity, repeatDelay: 3 }}
      />
    ))}
  </motion.svg>
);
