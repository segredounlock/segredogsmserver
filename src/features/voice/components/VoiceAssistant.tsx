import { useState, useCallback, useEffect, useRef } from 'react';
import { ConversationProvider, useConversation } from '@elevenlabs/react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, X, Mic, MicOff, Loader2 } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { useToast } from '@/shared/hooks/use-toast';
import { VoiceWaveform } from '@/features/voice/components/VoiceWaveform';
import { VoiceTranscript } from '@/features/voice/components/VoiceTranscript';

type SessionStatus = 'idle' | 'connecting' | 'connected' | 'error';

const ELEVENLABS_AGENT_ID = 'agent_2401kn6n8rw4fvzr0xph0scaxskv';

function VoiceAssistantContent() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [sessionStatus, setSessionStatus] = useState<SessionStatus>('idle');
  const [userTranscript, setUserTranscript] = useState('');
  const [agentText, setAgentText] = useState('');
  const hasRequestedMic = useRef(false);

  const conversation = useConversation({
    onConnect: () => {
      console.log('🟢 ElevenLabs Agent connected');
      setSessionStatus('connected');
    },
    onDisconnect: () => {
      console.log('🔴 ElevenLabs Agent disconnected');
      setSessionStatus('idle');
      setUserTranscript('');
      setAgentText('');
    },
    onMessage: (message: any) => {
      if (message.type === 'user_transcript') {
        setUserTranscript(message.user_transcription_event?.user_transcript || '');
      }
      if (message.type === 'agent_response') {
        setAgentText(message.agent_response_event?.agent_response || '');
      }
      if (message.type === 'agent_response_correction') {
        setAgentText(message.agent_response_correction_event?.corrected_agent_response || '');
      }
    },
    onError: (error: any) => {
      console.error('ElevenLabs error:', error);
      setSessionStatus('error');
      toast({ title: 'Erro na conexão de voz', description: 'Tente novamente.', variant: 'destructive' });
    },
  });

  const startSession = useCallback(async () => {
    if (sessionStatus === 'connecting' || sessionStatus === 'connected') return;

    setSessionStatus('connecting');
    setAgentText('');
    setUserTranscript('');

    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      hasRequestedMic.current = true;

      let sessionOpts: { conversationToken: string; connectionType: 'webrtc' } | { agentId: string; connectionType: 'webrtc' } | undefined;

      try {
        const { data: { session: authSession } } = await supabase.auth.getSession();
        const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/voice-session-token`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authSession?.access_token || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          },
        });

        if (response.ok) {
          const { token } = await response.json();
          if (token) {
            sessionOpts = { conversationToken: token, connectionType: 'webrtc' };
          }
        }
      } catch {
        // fallback below
      }

      if (!sessionOpts) {
        sessionOpts = { agentId: ELEVENLABS_AGENT_ID, connectionType: 'webrtc' };
      }

      console.log('🎙️ Starting session with opts:', JSON.stringify(sessionOpts));
      await conversation.startSession(sessionOpts);
      console.log('🎙️ Session started successfully');
    } catch (err: any) {
      console.error('Start session error:', err);
      setSessionStatus('error');
      const msg = err?.name === 'NotAllowedError'
        ? 'Permissão de microfone negada. Habilite nas configurações do navegador.'
        : err?.message || 'Erro ao iniciar conversa por voz';
      toast({ title: msg, variant: 'destructive' });
    }
  }, [conversation, sessionStatus, toast]);

  const endSession = useCallback(() => {
    try {
      conversation.endSession();
    } catch {
      // ignore
    }
    setSessionStatus('idle');
    setUserTranscript('');
    setAgentText('');
  }, [conversation]);

  const toggleMute = useCallback(() => {
    conversation.setMuted(!conversation.isMuted);
  }, [conversation]);

  useEffect(() => {
    return () => {
      try {
        conversation.endSession();
      } catch {
        // ignore
      }
    };
  }, []);

  const handleClose = useCallback(() => {
    endSession();
    setOpen(false);
  }, [endSession]);

  if (!user) return null;

  const isConnected = sessionStatus === 'connected';
  const isConnecting = sessionStatus === 'connecting';
  const speaking = conversation.isSpeaking;

  const statusLabel = (() => {
    if (isConnecting) return '⏳ Conectando...';
    if (speaking) return '🔊 Luna falando...';
    if (isConnected) return '🎙️ Ouvindo você...';
    if (sessionStatus === 'error') return '⚠️ Erro';
    return '🟢 Pronta';
  })();

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setOpen(true)}
            className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-50 h-14 w-14 rounded-full
              bg-gradient-to-br from-violet-600 to-blue-600 text-white shadow-lg shadow-violet-500/30
              flex items-center justify-center hover:shadow-violet-500/50 transition-shadow"
          >
            <Bot className="h-6 w-6" />
            <span className="absolute inset-0 rounded-full bg-violet-500/30 animate-ping" />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-20 right-2 md:bottom-6 md:right-6 z-50
              w-[calc(100vw-1rem)] max-w-[400px] h-[70vh] max-h-[600px]
              rounded-2xl border border-border/50 bg-card/95 backdrop-blur-xl
              shadow-2xl shadow-black/20 flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-border/50
              bg-gradient-to-r from-violet-600/10 to-blue-600/10">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center">
                  <Bot className="h-4 w-4 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">Luna</h3>
                  <p className="text-[10px] text-muted-foreground">{statusLabel}</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleClose}>
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center px-6 py-4 gap-6">
              <VoiceWaveform
                isConnected={isConnected}
                isSpeaking={speaking}
                isListening={isConnected && !speaking}
                isConnecting={isConnecting}
                conversation={conversation}
              />

              <VoiceTranscript
                userTranscript={userTranscript}
                agentText={agentText}
                isSpeaking={speaking}
                isConnected={isConnected}
              />

              {!isConnected && !isConnecting && (
                <div className="text-center space-y-2">
                  <p className="text-sm font-medium">Olá! Eu sou a Luna 👋</p>
                  <p className="text-xs text-muted-foreground">
                    Toque no microfone para iniciar uma conversa por voz em tempo real.
                  </p>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-border/50 bg-card/80 flex items-center justify-center gap-4">
              {!isConnected && !isConnecting ? (
                <Button
                  onClick={startSession}
                  size="lg"
                  className="h-14 w-14 rounded-full bg-gradient-to-br from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 shadow-lg shadow-violet-500/30"
                >
                  <Mic className="h-6 w-6" />
                </Button>
              ) : isConnecting ? (
                <Button disabled size="lg" className="h-14 w-14 rounded-full">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </Button>
              ) : (
                <>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-10 w-10 rounded-full"
                    onClick={toggleMute}
                  >
                    {conversation.isMuted ? <MicOff className="h-4 w-4 text-red-400" /> : <Mic className="h-4 w-4 text-violet-400" />}
                  </Button>
                  <Button
                    onClick={endSession}
                    variant="destructive"
                    size="lg"
                    className="h-14 w-14 rounded-full shadow-lg"
                  >
                    <X className="h-6 w-6" />
                  </Button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function VoiceAssistant() {
  return (
    <ConversationProvider>
      <VoiceAssistantContent />
    </ConversationProvider>
  );
}
