import { motion, AnimatePresence } from 'framer-motion';

interface VoiceTranscriptProps {
  userTranscript: string;
  agentText: string;
  isSpeaking: boolean;
  isConnected: boolean;
}

export function VoiceTranscript({ userTranscript, agentText, isSpeaking, isConnected }: VoiceTranscriptProps) {
  if (!isConnected) return null;

  return (
    <div className="w-full space-y-3 max-h-[200px] overflow-y-auto px-1">
      <AnimatePresence mode="popLayout">
        {agentText && (
          <motion.div
            key="agent"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="bg-muted/60 rounded-xl px-3 py-2"
          >
            <p className="text-[10px] text-violet-400 font-semibold mb-0.5">Luna</p>
            <p className="text-sm text-foreground leading-relaxed">{agentText}</p>
          </motion.div>
        )}
        {userTranscript && (
          <motion.div
            key="user"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="bg-primary/10 rounded-xl px-3 py-2"
          >
            <p className="text-[10px] text-blue-400 font-semibold mb-0.5">Você</p>
            <p className="text-sm text-foreground/80 leading-relaxed">{userTranscript}</p>
          </motion.div>
        )}
      </AnimatePresence>
      {isConnected && !agentText && !userTranscript && (
        <p className="text-xs text-muted-foreground text-center">
          {isSpeaking ? 'Luna está respondendo...' : 'Fale algo para a Luna...'}
        </p>
      )}
    </div>
  );
}
