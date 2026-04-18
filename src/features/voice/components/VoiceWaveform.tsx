import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface VoiceWaveformProps {
  isConnected: boolean;
  isSpeaking: boolean;
  isListening: boolean;
  isConnecting?: boolean;
  conversation: any;
}

export function VoiceWaveform({ isConnected, isSpeaking, isListening, isConnecting, conversation }: VoiceWaveformProps) {
  const [bars, setBars] = useState<number[]>(Array(16).fill(4));

  useEffect(() => {
    if (isConnecting) {
      const interval = setInterval(() => {
        setBars(prev => {
          const next = [...prev];
          const wave = Date.now() / 200;
          for (let i = 0; i < 16; i++) {
            next[i] = 6 + Math.sin(wave + i * 0.5) * 8 + Math.sin(wave * 1.5 + i * 0.3) * 4;
          }
          return next;
        });
      }, 50);
      return () => clearInterval(interval);
    }

    if (!isConnected) {
      setBars(Array(16).fill(4));
      return;
    }

    const interval = setInterval(() => {
      try {
        if (isSpeaking) {
          const freq = conversation.getOutputByteFrequencyData?.();
          if (freq && freq.length > 0) {
            const step = Math.max(1, Math.floor(freq.length / 16));
            setBars(Array.from({ length: 16 }, (_, i) => Math.max(4, (freq[i * step] / 255) * 56)));
            return;
          }
        }
        if (isListening) {
          const freq = conversation.getInputByteFrequencyData?.();
          if (freq && freq.length > 0) {
            const step = Math.max(1, Math.floor(freq.length / 16));
            setBars(Array.from({ length: 16 }, (_, i) => Math.max(4, (freq[i * step] / 255) * 56)));
            return;
          }
        }
      } catch { /* ignore */ }

      if (isSpeaking) {
        setBars(Array.from({ length: 16 }, (_, i) => {
          const t = Date.now() / 150;
          return 10 + Math.sin(t + i * 0.4) * 18 + Math.random() * 12;
        }));
      } else if (isListening) {
        setBars(Array.from({ length: 16 }, (_, i) => {
          const t = Date.now() / 300;
          return 4 + Math.sin(t + i * 0.6) * 8 + Math.random() * 6;
        }));
      } else {
        setBars(Array(16).fill(4));
      }
    }, 60);

    return () => clearInterval(interval);
  }, [isConnected, isConnecting, isSpeaking, isListening, conversation]);

  const getBarColor = (index: number) => {
    if (isConnecting) return 'bg-amber-400/70';
    if (isSpeaking) {
      const colors = ['bg-violet-400', 'bg-violet-500', 'bg-purple-500', 'bg-violet-400'];
      return colors[index % colors.length];
    }
    if (isListening) {
      const colors = ['bg-blue-400', 'bg-blue-500', 'bg-cyan-400', 'bg-blue-400'];
      return colors[index % colors.length];
    }
    return 'bg-muted-foreground/30';
  };

  const label = isConnecting
    ? 'Conectando...'
    : isSpeaking
      ? 'Luna falando'
      : isListening
        ? 'Ouvindo você'
        : null;

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Outer glow ring */}
      <div className={`relative flex items-center justify-center rounded-full p-6 transition-all duration-500 ${
        isSpeaking
          ? 'bg-violet-500/10 shadow-[0_0_40px_8px_rgba(139,92,246,0.15)]'
          : isListening
            ? 'bg-blue-500/10 shadow-[0_0_30px_6px_rgba(59,130,246,0.12)]'
            : isConnecting
              ? 'bg-amber-500/10 shadow-[0_0_20px_4px_rgba(245,158,11,0.1)]'
              : ''
      }`}>
        {/* Animated ring */}
        {(isSpeaking || isListening) && (
          <motion.div
            className={`absolute inset-0 rounded-full border-2 ${
              isSpeaking ? 'border-violet-500/30' : 'border-blue-500/20'
            }`}
            animate={{
              scale: [1, 1.15, 1],
              opacity: [0.5, 0.2, 0.5],
            }}
            transition={{
              duration: isSpeaking ? 1.2 : 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        )}

        {/* Bars */}
        <div className="flex items-center justify-center gap-[3px] h-14">
          {bars.map((h, i) => (
            <motion.div
              key={i}
              animate={{ height: h }}
              transition={{ type: 'spring', damping: 10, stiffness: 180, mass: 0.5 }}
              className={`w-[3px] rounded-full ${getBarColor(i)} transition-colors duration-300`}
              style={{ minHeight: 3 }}
            />
          ))}
        </div>
      </div>

      {/* Status label */}
      {label && (
        <motion.p
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className={`text-xs font-medium tracking-wide ${
            isSpeaking ? 'text-violet-400' : isListening ? 'text-blue-400' : 'text-amber-400'
          }`}
        >
          {label}
        </motion.p>
      )}
    </div>
  );
}
