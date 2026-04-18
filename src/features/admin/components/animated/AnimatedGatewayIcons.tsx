import { motion } from 'framer-motion';

interface GatewayIconProps {
  size?: number;
  className?: string;
}

/* ═══════ Mercado Pago — Card com ondas ═══════ */
export const AnimatedMercadoPago = ({ size = 40, className }: GatewayIconProps) => (
  <motion.svg viewBox="0 0 48 48" width={size} height={size} className={className}
    whileHover={{ scale: 1.1, rotate: 5 }} transition={{ type: 'spring', stiffness: 300 }}>
    <defs>
      <linearGradient id="mpGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#4FC3F7" />
        <stop offset="100%" stopColor="#0288D1" />
      </linearGradient>
    </defs>
    <rect x="4" y="4" width="40" height="40" rx="12" fill="url(#mpGrad)" opacity="0.15" />
    <motion.rect x="10" y="14" width="28" height="20" rx="4" fill="none" stroke="#4FC3F7" strokeWidth="2"
      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2 }} />
    <motion.line x1="10" y1="22" x2="38" y2="22" stroke="#4FC3F7" strokeWidth="1.5"
      initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.5, duration: 0.5 }} />
    <motion.circle cx="16" cy="29" r="2" fill="#4FC3F7"
      animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 2, repeat: Infinity }} />
    <motion.circle cx="22" cy="29" r="2" fill="#4FC3F7"
      animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 2, repeat: Infinity, delay: 0.3 }} />
  </motion.svg>
);

/* ═══════ EFI (Gerencianet) — Cristal mágico ═══════ */
export const AnimatedEfi = ({ size = 40, className }: GatewayIconProps) => (
  <motion.svg viewBox="0 0 48 48" width={size} height={size} className={className}
    whileHover={{ scale: 1.1, rotate: -5 }} transition={{ type: 'spring', stiffness: 300 }}>
    <defs>
      <linearGradient id="efiGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#CE93D8" />
        <stop offset="100%" stopColor="#7B1FA2" />
      </linearGradient>
    </defs>
    <rect x="4" y="4" width="40" height="40" rx="12" fill="url(#efiGrad)" opacity="0.15" />
    <motion.path d="M24 8L38 24L24 40L10 24Z" fill="none" stroke="#CE93D8" strokeWidth="2"
      initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 200 }} />
    <motion.circle cx="24" cy="24" r="4" fill="#CE93D8" opacity="0.6"
      animate={{ scale: [1, 1.3, 1], opacity: [0.6, 1, 0.6] }}
      transition={{ duration: 2, repeat: Infinity }} />
  </motion.svg>
);

/* ═══════ PagSeguro — Escudo verde ═══════ */
export const AnimatedPagSeguro = ({ size = 40, className }: GatewayIconProps) => (
  <motion.svg viewBox="0 0 48 48" width={size} height={size} className={className}
    whileHover={{ scale: 1.1 }} transition={{ type: 'spring', stiffness: 300 }}>
    <defs>
      <linearGradient id="psGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#66BB6A" />
        <stop offset="100%" stopColor="#2E7D32" />
      </linearGradient>
    </defs>
    <rect x="4" y="4" width="40" height="40" rx="12" fill="url(#psGrad)" opacity="0.15" />
    <motion.path d="M24 8C24 8 38 14 38 24C38 34 24 42 24 42C24 42 10 34 10 24C10 14 24 8 24 8Z"
      fill="none" stroke="#66BB6A" strokeWidth="2"
      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.5 }} />
    <motion.path d="M18 24L22 28L30 20" fill="none" stroke="#66BB6A" strokeWidth="2.5" strokeLinecap="round"
      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 1, duration: 0.5 }} />
  </motion.svg>
);

/* ═══════ Stripe — Raio ═══════ */
export const AnimatedStripe = ({ size = 40, className }: GatewayIconProps) => (
  <motion.svg viewBox="0 0 48 48" width={size} height={size} className={className}
    whileHover={{ scale: 1.1, rotate: 10 }} transition={{ type: 'spring', stiffness: 300 }}>
    <defs>
      <linearGradient id="stripeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#B388FF" />
        <stop offset="100%" stopColor="#651FFF" />
      </linearGradient>
    </defs>
    <rect x="4" y="4" width="40" height="40" rx="12" fill="url(#stripeGrad)" opacity="0.15" />
    <motion.path d="M26 8L16 26H22L20 40L34 20H27L30 8Z"
      fill="none" stroke="#B388FF" strokeWidth="2" strokeLinejoin="round"
      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1 }} />
    <motion.path d="M26 8L16 26H22L20 40L34 20H27L30 8Z"
      fill="#B388FF" opacity="0.15"
      animate={{ opacity: [0.1, 0.3, 0.1] }} transition={{ duration: 1.5, repeat: Infinity }} />
  </motion.svg>
);

/* ═══════ PixGo — Grid QR Code ═══════ */
export const AnimatedPixGo = ({ size = 40, className }: GatewayIconProps) => (
  <motion.svg viewBox="0 0 48 48" width={size} height={size} className={className}
    whileHover={{ scale: 1.1 }} transition={{ type: 'spring', stiffness: 300 }}>
    <defs>
      <linearGradient id="pixGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#69F0AE" />
        <stop offset="100%" stopColor="#00C853" />
      </linearGradient>
    </defs>
    <rect x="4" y="4" width="40" height="40" rx="12" fill="url(#pixGrad)" opacity="0.15" />
    {/* QR-style grid */}
    {[0, 1, 2].map(row => [0, 1, 2].map(col => (
      <motion.rect key={`${row}-${col}`}
        x={12 + col * 9} y={12 + row * 9} width="7" height="7" rx="1.5"
        fill="#69F0AE" opacity="0.7"
        initial={{ scale: 0 }} animate={{ scale: 1 }}
        transition={{ delay: (row * 3 + col) * 0.08, type: 'spring', stiffness: 300 }} />
    )))}
    <motion.rect x="21" y="21" width="7" height="7" rx="1.5" fill="#00C853"
      animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 1.5, repeat: Infinity }} />
  </motion.svg>
);

/* ═══════ Binance Pay — Bitcoin/Crypto ═══════ */
export const AnimatedBinance = ({ size = 40, className }: GatewayIconProps) => (
  <motion.svg viewBox="0 0 48 48" width={size} height={size} className={className}
    whileHover={{ scale: 1.1, rotate: 15 }} transition={{ type: 'spring', stiffness: 300 }}>
    <defs>
      <linearGradient id="bnbGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD54F" />
        <stop offset="100%" stopColor="#F9A825" />
      </linearGradient>
    </defs>
    <rect x="4" y="4" width="40" height="40" rx="12" fill="url(#bnbGrad)" opacity="0.15" />
    <motion.circle cx="24" cy="24" r="12" fill="none" stroke="#FFD54F" strokeWidth="2"
      initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200 }} />
    <motion.text x="24" y="29" textAnchor="middle" fill="#FFD54F" fontSize="16" fontWeight="bold"
      animate={{ y: [29, 27, 29] }} transition={{ duration: 2, repeat: Infinity }}>₿</motion.text>
  </motion.svg>
);

/* ═══════ NOWPayments — Moeda crypto ═══════ */
export const AnimatedNowPayments = ({ size = 40, className }: GatewayIconProps) => (
  <motion.svg viewBox="0 0 48 48" width={size} height={size} className={className}
    whileHover={{ scale: 1.1 }} transition={{ type: 'spring', stiffness: 300 }}>
    <defs>
      <linearGradient id="nowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#4DD0E1" />
        <stop offset="100%" stopColor="#00838F" />
      </linearGradient>
    </defs>
    <rect x="4" y="4" width="40" height="40" rx="12" fill="url(#nowGrad)" opacity="0.15" />
    <motion.circle cx="24" cy="24" r="13" fill="none" stroke="#4DD0E1" strokeWidth="2"
      animate={{ rotate: 360 }} transition={{ duration: 20, repeat: Infinity, ease: 'linear' }} />
    <motion.circle cx="24" cy="24" r="8" fill="none" stroke="#4DD0E1" strokeWidth="1.5" strokeDasharray="4 3"
      animate={{ rotate: -360 }} transition={{ duration: 15, repeat: Infinity, ease: 'linear' }} />
    <motion.circle cx="24" cy="24" r="3" fill="#4DD0E1"
      animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 2, repeat: Infinity }} />
  </motion.svg>
);

/* ═══════ PushyPay — Foguete ═══════ */
export const AnimatedPushyPay = ({ size = 40, className }: GatewayIconProps) => (
  <motion.svg viewBox="0 0 48 48" width={size} height={size} className={className}
    whileHover={{ scale: 1.1, y: -3 }} transition={{ type: 'spring', stiffness: 300 }}>
    <defs>
      <linearGradient id="pushGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#EF5350" />
        <stop offset="100%" stopColor="#C62828" />
      </linearGradient>
    </defs>
    <rect x="4" y="4" width="40" height="40" rx="12" fill="url(#pushGrad)" opacity="0.15" />
    <motion.path d="M24 10L30 22H26V34H22V22H18L24 10Z"
      fill="none" stroke="#EF5350" strokeWidth="2" strokeLinejoin="round"
      initial={{ y: 5, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 200 }} />
    {/* Flame */}
    <motion.ellipse cx="24" cy="37" rx="4" ry="3" fill="#EF5350" opacity="0.5"
      animate={{ scaleY: [1, 1.4, 1], opacity: [0.3, 0.6, 0.3] }}
      transition={{ duration: 0.8, repeat: Infinity }} />
  </motion.svg>
);

/* ═══════ PayPix — Moeda PIX ═══════ */
export const AnimatedPayPix = ({ size = 40, className }: GatewayIconProps) => (
  <motion.svg viewBox="0 0 48 48" width={size} height={size} className={className}
    whileHover={{ scale: 1.1, rotate: -5 }} transition={{ type: 'spring', stiffness: 300 }}>
    <defs>
      <linearGradient id="ppGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFA726" />
        <stop offset="100%" stopColor="#E65100" />
      </linearGradient>
    </defs>
    <rect x="4" y="4" width="40" height="40" rx="12" fill="url(#ppGrad)" opacity="0.15" />
    <motion.circle cx="24" cy="24" r="12" fill="none" stroke="#FFA726" strokeWidth="2"
      initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }} />
    <motion.text x="24" y="29" textAnchor="middle" fill="#FFA726" fontSize="14" fontWeight="bold"
      animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity }}>$</motion.text>
  </motion.svg>
);

/* ═══════ MisticPay — Raio místico ═══════ */
export const AnimatedMisticPay = ({ size = 40, className }: GatewayIconProps) => (
  <motion.svg viewBox="0 0 48 48" width={size} height={size} className={className}
    whileHover={{ scale: 1.1 }} transition={{ type: 'spring', stiffness: 300 }}>
    <defs>
      <linearGradient id="misticGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F48FB1" />
        <stop offset="100%" stopColor="#C2185B" />
      </linearGradient>
    </defs>
    <rect x="4" y="4" width="40" height="40" rx="12" fill="url(#misticGrad)" opacity="0.15" />
    <motion.path d="M24 10L28 20L38 22L30 30L32 40L24 36L16 40L18 30L10 22L20 20Z"
      fill="none" stroke="#F48FB1" strokeWidth="1.5" strokeLinejoin="round"
      initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 200 }} />
    <motion.path d="M24 10L28 20L38 22L30 30L32 40L24 36L16 40L18 30L10 22L20 20Z"
      fill="#F48FB1" opacity="0.1"
      animate={{ opacity: [0.05, 0.2, 0.05] }} transition={{ duration: 2, repeat: Infinity }} />
  </motion.svg>
);
