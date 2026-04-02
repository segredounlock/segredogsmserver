import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface VoiceWaveformProps {
  isConnected: boolean;
  isSpeaking: boolean;
  isListening: boolean;
  conversation: any;
}

export function VoiceWaveform({ isConnected, isSpeaking, isListening, conversation }: VoiceWaveformProps) {
  const [bars, setBars] = useState<number[]>(Array(12).fill(4));

  useEffect(() => {
    if (!isConnected) {
      setBars(Array(12).fill(4));
      return;
    }

    const interval = setInterval(() => {
      try {
        if (isSpeaking) {
          const freq = conversation.getOutputByteFrequencyData?.();
          if (freq && freq.length > 0) {
            const step = Math.max(1, Math.floor(freq.length / 12));
            setBars(Array.from({ length: 12 }, (_, i) => Math.max(4, (freq[i * step] / 255) * 48)));
            return;
          }
        }
        if (isListening) {
          const freq = conversation.getInputByteFrequencyData?.();
          if (freq && freq.length > 0) {
            const step = Math.max(1, Math.floor(freq.length / 12));
            setBars(Array.from({ length: 12 }, (_, i) => Math.max(4, (freq[i * step] / 255) * 48)));
            return;
          }
        }
      } catch { /* ignore */ }
      // Fallback animation
      if (isSpeaking) {
        setBars(Array.from({ length: 12 }, () => 8 + Math.random() * 36));
      } else if (isListening) {
        setBars(Array.from({ length: 12 }, () => 4 + Math.random() * 16));
      } else {
        setBars(Array(12).fill(4));
      }
    }, 80);

    return () => clearInterval(interval);
  }, [isConnected, isSpeaking, isListening, conversation]);

  const color = isSpeaking ? 'bg-violet-500' : isListening ? 'bg-blue-400' : 'bg-muted-foreground/30';

  return (
    <div className="flex items-center justify-center gap-1 h-16">
      {bars.map((h, i) => (
        <motion.div
          key={i}
          animate={{ height: h }}
          transition={{ type: 'spring', damping: 12, stiffness: 200 }}
          className={`w-1.5 rounded-full ${color}`}
          style={{ minHeight: 4 }}
        />
      ))}
    </div>
  );
}
