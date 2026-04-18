import { useState, useRef, useEffect, useCallback } from 'react';
import { ConversationProvider, useConversation } from '@elevenlabs/react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, X, Mic, MicOff, Send, Volume2, VolumeX, Loader2, Trash2, Square, MessageSquare, Radio } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { useToast } from '@/shared/hooks/use-toast';
import ReactMarkdown from 'react-markdown';
import { useNavigate } from 'react-router-dom';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

type VoiceStatus = 'idle' | 'thinking' | 'generating' | 'speaking';
type VoiceMode = 'off' | 'webrtc';

function AIAssistantContent() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  // UI state
  const [open, setOpen] = useState(false);
  const [backgroundActive, setBackgroundActive] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>('idle');
  const [voiceMode, setVoiceMode] = useState<VoiceMode>('off');

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUnlockedRef = useRef(false);
  const hasGreetedRef = useRef(false);
  const ttsAbortRef = useRef<AbortController | null>(null);
  const backgroundRef = useRef(false);

  const isSpeaking = voiceStatus === 'speaking';

  // ElevenLabs WebRTC conversation
  const conversation = useConversation({
    onConnect: () => {
      console.log('[Luna WebRTC] Connected');
      setVoiceMode('webrtc');
    },
    onDisconnect: () => {
      console.log('[Luna WebRTC] Disconnected');
      setVoiceMode('off');
    },
    onMessage: (message: any) => {
      if (message.type === 'user_transcript') {
        const text = message.user_transcription_event?.user_transcript;
        if (text?.trim()) {
          setMessages(prev => {
            // Update last user message if exists, else add new
            const last = prev[prev.length - 1];
            if (last?.role === 'user') {
              return [...prev.slice(0, -1), { role: 'user', content: text }];
            }
            return [...prev, { role: 'user', content: text }];
          });
        }
      }
      if (message.type === 'agent_response') {
        const text = message.agent_response_event?.agent_response;
        if (text?.trim()) {
          setMessages(prev => [...prev, { role: 'assistant', content: text }]);
        }
      }
      if (message.type === 'agent_response_correction') {
        const text = message.agent_response_correction_event?.corrected_agent_response;
        if (text?.trim()) {
          setMessages(prev => {
            // Replace last assistant message
            const idx = [...prev].reverse().findIndex(m => m.role === 'assistant');
            if (idx >= 0) {
              const realIdx = prev.length - 1 - idx;
              const updated = [...prev];
              updated[realIdx] = { role: 'assistant', content: text };
              return updated;
            }
            return prev;
          });
        }
      }
    },
    onError: (error: any) => {
      console.error('[Luna WebRTC] Error:', error);
      toast({ title: 'Erro na conexão de voz', description: 'Tente novamente.', variant: 'destructive' });
    },
  });

  const webrtcConnected = voiceMode === 'webrtc';
  const webrtcSpeaking = conversation.isSpeaking;

  // Keep refs in sync
  useEffect(() => { backgroundRef.current = backgroundActive; }, [backgroundActive]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Greeting on open
  useEffect(() => {
    if (open && messages.length === 0 && !hasGreetedRef.current && user) {
      hasGreetedRef.current = true;
      const userName = user.user_metadata?.full_name?.split(' ')[0] || '';
      const greeting = userName
        ? `Olá ${userName}! Eu sou a Luna, sua assistente virtual. Como posso te ajudar hoje?`
        : `Olá! Eu sou a Luna, sua assistente virtual. Como posso te ajudar hoje?`;
      setTimeout(() => {
        setMessages([{ role: 'assistant', content: greeting }]);
        if (ttsEnabled && !webrtcConnected) speakTTS(greeting);
      }, 500);
    }
  }, [open]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAudio();
      try { conversation.endSession(); } catch { /* ignore */ }
    };
  }, []);

  // --- Audio prewarm (for text-mode TTS) ---
  const prewarmAudio = useCallback(() => {
    if (audioUnlockedRef.current) return;
    const silentDataUri = 'data:audio/mp3;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4Ljc2LjEwMAAAAAAAAAAAAAAA//tQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWGluZwAAAA8AAAACAAABhgC7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7//////////////////////////////////////////////////////////////////8AAAAATGF2YzU4LjEzAAAAAAAAAAAAAAAAJAAAAAAAAAAABYYoTf9/AAAAAAAAAAAAAAAAAAAAAP/7UMQAA8AAADSAAAAAAAANIAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//tQxBEAAADSAAAAAAAAANIAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV';
    const audio = new Audio(silentDataUri);
    audio.volume = 0.01;
    audio.play().then(() => {
      audioUnlockedRef.current = true;
      audioRef.current = audio;
      audio.pause();
      console.log('[Luna] Audio element unlocked');
    }).catch(e => console.warn('[Luna] Audio prewarm failed:', e));
  }, []);

  const stopAudio = useCallback(() => {
    ttsAbortRef.current?.abort();
    ttsAbortRef.current = null;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setVoiceStatus('idle');
  }, []);

  // --- Text-mode TTS (ElevenLabs via edge function) ---
  const speakTTS = useCallback(async (text: string) => {
    if (!ttsEnabled) return;
    stopAudio();

    const cleanText = text.replace(/[#*_`\[\]()]/g, '').replace(/\n{2,}/g, '. ').replace(/\n/g, ', ').trim();
    if (!cleanText) return;

    setVoiceStatus('generating');
    const controller = new AbortController();
    ttsAbortRef.current = controller;

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-tts`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session?.access_token || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          },
          body: JSON.stringify({ text: cleanText }),
          signal: controller.signal,
        }
      );

      if (!response.ok) {
        console.warn('[Luna] TTS failed:', response.status);
        setVoiceStatus('idle');
        return;
      }

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = audioRef.current || new Audio();
      audioRef.current = audio;

      audio.onplay = () => setVoiceStatus('speaking');
      audio.onended = () => { setVoiceStatus('idle'); URL.revokeObjectURL(audioUrl); };
      audio.onerror = () => { setVoiceStatus('idle'); URL.revokeObjectURL(audioUrl); };
      audio.src = audioUrl;

      try { await audio.play(); } catch {
        URL.revokeObjectURL(audioUrl);
        setVoiceStatus('idle');
      }
    } catch (e: any) {
      if (e.name !== 'AbortError') console.warn('[Luna] TTS error:', e);
      setVoiceStatus('idle');
    }
  }, [ttsEnabled, stopAudio]);

  // --- WebRTC voice session ---
  const startWebRTC = useCallback(async () => {
    if (webrtcConnected) return;

    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      toast({ title: 'Permissão de microfone necessária', variant: 'destructive' });
      return;
    }

    prewarmAudio();

    try {
      // Try to get a signed token from our edge function
      let sessionOpts: any;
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
          if (token) sessionOpts = { conversationToken: token, connectionType: 'webrtc' };
        }
      } catch { /* fallback */ }

      if (!sessionOpts) {
        sessionOpts = { agentId: 'agent_2401kn6n8rw4fvzr0xph0scaxskv', connectionType: 'webrtc' };
      }

      console.log('[Luna] Starting WebRTC session');
      await conversation.startSession(sessionOpts);
    } catch (err: any) {
      console.error('[Luna] WebRTC start error:', err);
      toast({
        title: err?.name === 'NotAllowedError'
          ? 'Permissão de microfone negada'
          : 'Erro ao iniciar conversa por voz',
        variant: 'destructive',
      });
    }
  }, [conversation, webrtcConnected, prewarmAudio, toast]);

  const stopWebRTC = useCallback(() => {
    try { conversation.endSession(); } catch { /* ignore */ }
    setVoiceMode('off');
  }, [conversation]);

  const toggleMute = useCallback(() => {
    conversation.setMuted(!conversation.isMuted);
  }, [conversation]);

  // --- Text chat (send to ai-assistant backend) ---
  const handleSend = async (overrideText?: string) => {
    const text = overrideText || input.trim();
    if (!text || loading) return;
    stopAudio();

    const userMsg: Message = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-assistant`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session?.access_token || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          },
          body: JSON.stringify({ message: text, history: messages.slice(-20) }),
        }
      );

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || 'Erro ao processar');
      }

      const data = await response.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);

      // Only speak TTS if WebRTC is NOT active (WebRTC has its own voice)
      if (ttsEnabled && !webrtcConnected) speakTTS(data.reply);

      // Handle actions (navigate, scroll)
      if (data.actions?.length) {
        for (const action of data.actions) {
          if (action.type === 'navigate' && action.path) {
            setTimeout(() => navigate(action.path), 1500);
          }
          if (action.type === 'scroll') {
            const doScroll = () => {
              if (action.section) {
                const el = document.getElementById(action.section)
                  || document.querySelector(`[data-section="${action.section}"]`);
                if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
              }
              if (action.direction) {
                switch (action.direction) {
                  case 'top': window.scrollTo({ top: 0, behavior: 'smooth' }); break;
                  case 'bottom': window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); break;
                  case 'up': window.scrollBy({ top: -400, behavior: 'smooth' }); break;
                  case 'down': window.scrollBy({ top: 400, behavior: 'smooth' }); break;
                }
              }
            };
            if (action.navigateFirst) {
              navigate(action.navigateFirst);
              setTimeout(doScroll, 1500);
            } else {
              setTimeout(doScroll, 500);
            }
          }
        }
      }
    } catch (e: any) {
      toast({ title: e.message || 'Erro ao conectar com a assistente', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => { setMessages([]); stopAudio(); };

  // --- Background mode ---
  const activateBackground = useCallback(() => {
    setBackgroundActive(true);
    setTtsEnabled(true);
    startWebRTC();
    toast({ title: '🟣 Luna ativa em segundo plano', description: 'Fale a qualquer momento — ela está ouvindo!' });
  }, [startWebRTC]);

  const deactivateBackground = useCallback(() => {
    setBackgroundActive(false);
    stopWebRTC();
    stopAudio();
    toast({ title: 'Luna desativada do segundo plano' });
  }, [stopWebRTC, stopAudio]);

  // --- Status label ---
  const statusLabel = (() => {
    if (webrtcSpeaking) return '🔊 Falando...';
    if (voiceStatus === 'speaking') return '🔊 Falando...';
    if (voiceStatus === 'generating') return '🎙️ Gerando áudio...';
    if (loading) return '⏳ Pensando...';
    if (webrtcConnected && !conversation.isMuted) return '🎤 Ouvindo...';
    if (webrtcConnected && conversation.isMuted) return '🔇 Mic mutado';
    if (backgroundActive) return '🟣 Segundo plano';
    return '🟢 Online';
  })();

  if (!user) return null;

  const isActivelySpeaking = isSpeaking || webrtcSpeaking;
  const isListening = webrtcConnected && !conversation.isMuted && !webrtcSpeaking;

  return (
    <>
      {/* Background mode indicator */}
      <AnimatePresence>
        {backgroundActive && !open && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="fixed bottom-[12rem] right-4 md:bottom-6 md:right-6 z-50 flex items-center gap-2"
          >
            <motion.div
              className="flex items-center gap-2 px-3 py-2 rounded-full bg-card/90 backdrop-blur-xl border border-violet-500/30 shadow-lg shadow-violet-500/20 cursor-pointer"
              onClick={() => setOpen(true)}
              whileTap={{ scale: 0.95 }}
            >
              {isListening && (
                <div className="flex items-center gap-0.5">
                  {[...Array(4)].map((_, i) => (
                    <motion.div key={i} className="w-1 bg-violet-400 rounded-full"
                      animate={{ height: [4, 12, 4] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }} />
                  ))}
                </div>
              )}
              {isActivelySpeaking && (
                <div className="flex items-center gap-0.5">
                  {[...Array(4)].map((_, i) => (
                    <motion.div key={i} className="w-1 bg-green-400 rounded-full"
                      animate={{ height: [3, 14, 3] }}
                      transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }} />
                  ))}
                </div>
              )}
              {!isListening && !isActivelySpeaking && !loading && (
                <div className="h-2.5 w-2.5 rounded-full bg-violet-400 animate-pulse" />
              )}
              {loading && <Loader2 className="h-3.5 w-3.5 text-violet-400 animate-spin" />}
              <span className="text-xs font-medium text-foreground/80">Luna</span>
            </motion.div>

            <motion.button whileTap={{ scale: 0.9 }} onClick={() => setOpen(true)}
              className="h-10 w-10 rounded-full bg-gradient-to-br from-violet-600 to-blue-600 text-white shadow-lg flex items-center justify-center">
              <MessageSquare className="h-4 w-4" />
            </motion.button>

            <motion.button whileTap={{ scale: 0.9 }} onClick={deactivateBackground}
              className="h-8 w-8 rounded-full bg-red-500/20 border border-red-500/30 text-red-400 flex items-center justify-center hover:bg-red-500/30 transition-colors">
              <X className="h-3.5 w-3.5" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating bubble */}
      <AnimatePresence>
        {!open && !backgroundActive && (
          <motion.button
            initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
            whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
            onClick={() => { prewarmAudio(); activateBackground(); setOpen(true); }}
            className="fixed bottom-[12rem] right-4 md:bottom-6 md:right-6 z-50 h-14 w-14 rounded-full
              bg-gradient-to-br from-violet-600 to-blue-600 text-white shadow-lg shadow-violet-500/30
              flex items-center justify-center hover:shadow-violet-500/50 transition-shadow"
          >
            <Bot className="h-6 w-6" />
            <span className="absolute inset-0 rounded-full bg-violet-500/30 animate-ping" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-[5.5rem] right-2 md:bottom-6 md:right-6 z-50
              w-[calc(100vw-1rem)] max-w-[400px] h-[65vh] max-h-[600px]
              rounded-2xl border border-border/50 bg-card/95 backdrop-blur-xl
              shadow-2xl shadow-black/20 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border/50
              bg-gradient-to-r from-violet-600/10 to-blue-600/10">
              <div className="flex items-center gap-2">
                <div className="relative">
                  <div className="h-8 w-8 rounded-full bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center">
                    <Bot className="h-4 w-4 text-white" />
                  </div>
                  {(isActivelySpeaking || isListening) && (
                    <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-green-500 border-2 border-card animate-pulse" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-sm font-bold">Luna</h3>
                    {webrtcConnected && (
                      <span className="flex items-center gap-0.5 text-[9px] px-1.5 py-0.5 rounded-full bg-violet-500/20 text-violet-400 border border-violet-500/30">
                        <Radio className="h-2.5 w-2.5" /> LIVE
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-muted-foreground">{statusLabel}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {isActivelySpeaking && !webrtcConnected && (
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-red-400 hover:text-red-300" onClick={stopAudio}>
                    <Square className="h-3 w-3 fill-current" />
                  </Button>
                )}
                {webrtcConnected && (
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={toggleMute}
                    title={conversation.isMuted ? 'Ativar mic' : 'Mutar mic'}>
                    {conversation.isMuted
                      ? <MicOff className="h-3.5 w-3.5 text-red-400" />
                      : <Mic className="h-3.5 w-3.5 text-violet-400" />}
                  </Button>
                )}
                {!backgroundActive ? (
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-violet-400 hover:text-violet-300" onClick={activateBackground} title="Ativar segundo plano">
                    <Radio className="h-3.5 w-3.5" />
                  </Button>
                ) : (
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-red-400 hover:text-red-300" onClick={deactivateBackground} title="Desativar segundo plano">
                    <Radio className="h-3.5 w-3.5" />
                  </Button>
                )}
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setTtsEnabled(!ttsEnabled)}>
                  {ttsEnabled ? <Volume2 className="h-3.5 w-3.5 text-violet-400" /> : <VolumeX className="h-3.5 w-3.5" />}
                </Button>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={clearChat}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setOpen(false)}>
                  <X className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
              {messages.length === 0 && (
                <div className="text-center py-8 space-y-3">
                  <div className="h-16 w-16 mx-auto rounded-full bg-gradient-to-br from-violet-600/20 to-blue-600/20 flex items-center justify-center">
                    <Bot className="h-8 w-8 text-violet-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Olá! Eu sou a Luna 👋</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Sua assistente IA com voz premium. Pergunte sobre pedidos, saldo, serviços ou crie tarefas!
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {['Qual meu saldo?', 'Pedidos de hoje', 'Serviços ativos', 'Minhas tarefas'].map(q => (
                      <button key={q} onClick={() => handleSend(q)}
                        className="text-[11px] px-2 py-1.5 rounded-lg border border-border/50 hover:bg-muted/50 transition-colors text-muted-foreground hover:text-foreground">
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm
                    ${msg.role === 'user'
                      ? 'bg-primary text-primary-foreground rounded-br-md'
                      : 'bg-muted/60 text-foreground rounded-bl-md'}`}>
                    {msg.role === 'assistant' ? (
                      <div className="prose prose-sm prose-invert max-w-none [&_p]:m-0 [&_ul]:m-0 [&_ol]:m-0 [&_li]:m-0 text-sm">
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    ) : msg.content}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="bg-muted/60 rounded-2xl rounded-bl-md px-4 py-2">
                    <div className="flex gap-1">
                      <span className="h-2 w-2 rounded-full bg-violet-400 animate-bounce [animation-delay:0ms]" />
                      <span className="h-2 w-2 rounded-full bg-violet-400 animate-bounce [animation-delay:150ms]" />
                      <span className="h-2 w-2 rounded-full bg-violet-400 animate-bounce [animation-delay:300ms]" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-3 border-t border-border/50 bg-card/80">
              <form onSubmit={e => { e.preventDefault(); handleSend(); }} className="flex items-center gap-2">
                <Button type="button" variant={webrtcConnected ? 'destructive' : 'ghost'} size="icon" className="h-9 w-9 shrink-0"
                  onClick={webrtcConnected ? stopWebRTC : startWebRTC}>
                  {webrtcConnected ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </Button>
                <Input ref={inputRef} value={input} onChange={e => setInput(e.target.value)}
                  placeholder={webrtcConnected ? 'Ouvindo via voz...' : 'Pergunte à Luna...'}
                  className="h-9 text-sm bg-muted/30 border-border/30" disabled={loading} />
                <Button type="submit" size="icon" className="h-9 w-9 shrink-0" disabled={loading || !input.trim()}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function AIAssistant() {
  return (
    <ConversationProvider>
      <AIAssistantContent />
    </ConversationProvider>
  );
}
