import { useState, useRef, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, X, Mic, MicOff, Send, Volume2, VolumeX, Loader2, Trash2, Square, MessageSquare, Radio } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import ReactMarkdown from 'react-markdown';
import { useNavigate } from 'react-router-dom';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}

type VoiceStatus = 'idle' | 'thinking' | 'generating' | 'speaking';

export function AIAssistant() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [backgroundActive, setBackgroundActive] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>('idle');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUnlockedRef = useRef(false);
  const handleSendRef = useRef<(text?: string) => void>();
  const speakRef = useRef<(text: string) => void>();
  const startListeningRef = useRef<() => void>();
  const hasGreetedRef = useRef(false);
  const sentRef = useRef(false);
  const backgroundRef = useRef(false);
  const loadingRef = useRef(false);
  const retryCountRef = useRef(0);
  const maxRetries = 20;

  const isSpeaking = voiceStatus === 'speaking';

  // Keep refs in sync
  useEffect(() => { backgroundRef.current = backgroundActive; }, [backgroundActive]);
  useEffect(() => { loadingRef.current = loading; }, [loading]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (open && messages.length === 0 && !hasGreetedRef.current && ttsEnabled && user) {
      hasGreetedRef.current = true;
      const userName = user.user_metadata?.full_name?.split(' ')[0] || '';
      const greeting = userName
        ? `Olá ${userName}! Eu sou a Luna, sua assistente virtual. Como posso te ajudar hoje?`
        : `Olá! Eu sou a Luna, sua assistente virtual. Como posso te ajudar hoje?`;
      setTimeout(() => {
        setMessages([{ role: 'assistant', content: greeting }]);
        speakRef.current?.(greeting);
      }, 500);
    }
    // Don't start listening here — the auto-restart useEffect handles it after voice is idle
  }, [open]);

  useEffect(() => {
    return () => { stopAudio(); };
  }, []);

  // Auto-restart listening after Luna finishes speaking in background mode
  useEffect(() => {
    if (backgroundRef.current && voiceStatus === 'idle' && !listening && !loadingRef.current && !isSpeaking) {
      if (retryCountRef.current >= maxRetries) {
        console.warn('[Luna] Max retries reached, stopping background listen');
        return;
      }
      const timer = setTimeout(() => {
        if (backgroundRef.current && !loadingRef.current) {
          retryCountRef.current++;
          console.log('[Luna] Auto-restart listening, retry:', retryCountRef.current);
          startListeningRef.current?.();
        }
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [voiceStatus, listening, loading, isSpeaking]);

  const startListening = useCallback(async () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast({ title: 'Reconhecimento de voz não suportado neste navegador', variant: 'destructive' });
      return;
    }

    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      toast({ title: 'Permissão de microfone necessária para usar voz', variant: 'destructive' });
      return;
    }

    if (!ttsEnabled) setTtsEnabled(true);
    prewarmAudio();

    const recognition = new SpeechRecognition();
    recognition.lang = 'pt-BR';
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    let finalTranscript = '';
    let silenceTimer: ReturnType<typeof setTimeout> | null = null;
    sentRef.current = false;

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = '';
      finalTranscript = '';

      // Stop Luna's audio as soon as user starts speaking
      if (audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        setVoiceStatus('idle');
      }

      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalTranscript += result[0].transcript;
        } else {
          interim += result[0].transcript;
        }
      }

      setInput(finalTranscript || interim);

      if (silenceTimer) clearTimeout(silenceTimer);
      if (finalTranscript.trim()) {
        retryCountRef.current = 0;
        silenceTimer = setTimeout(() => {
          sentRef.current = true;
          recognition.stop();
          setListening(false);
          handleSendRef.current?.(finalTranscript.trim());
        }, 1500);
      }
    };

    recognition.onerror = (e: any) => {
      console.warn('Speech recognition error:', e.error);
      if (e.error !== 'no-speech') {
        setListening(false);
        // In background mode, retry after errors
        if (backgroundRef.current && e.error !== 'not-allowed' && retryCountRef.current < maxRetries) {
          retryCountRef.current++;
          setTimeout(() => startListeningRef.current?.(), 3000);
        }
      }
    };

    recognition.onend = () => {
      if (!sentRef.current && finalTranscript.trim()) {
        if (silenceTimer) clearTimeout(silenceTimer);
        sentRef.current = true;
        setListening(false);
        handleSendRef.current?.(finalTranscript.trim());
      } else if (!finalTranscript.trim()) {
        setListening(false);
        // In background mode, auto-restart if ended without result
        if (backgroundRef.current && !loadingRef.current && retryCountRef.current < maxRetries) {
          retryCountRef.current++;
          setTimeout(() => startListeningRef.current?.(), 2000);
        }
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  }, [ttsEnabled]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setListening(false);
  }, []);

  const prewarmAudio = useCallback(() => {
    if (audioUnlockedRef.current) return;
    const silentDataUri = 'data:audio/mp3;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4Ljc2LjEwMAAAAAAAAAAAAAAA//tQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWGluZwAAAA8AAAACAAABhgC7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7//////////////////////////////////////////////////////////////////8AAAAATGF2YzU4LjEzAAAAAAAAAAAAAAAAJAAAAAAAAAAABYYoTf9/AAAAAAAAAAAAAAAAAAAAAP/7UMQAA8AAADSAAAAAAAANIAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//tQxBEAAADSAAAAAAAAANIAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV';
    const audio = new Audio(silentDataUri);
    audio.volume = 0.01;
    audio.play().then(() => {
      audioUnlockedRef.current = true;
      audioRef.current = audio;
      audio.pause();
      console.log('[Luna] Audio element unlocked for autoplay');
    }).catch((e) => {
      console.warn('[Luna] Audio prewarm failed:', e);
    });
  }, []);

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setVoiceStatus('idle');
  }, []);

  const speak = useCallback(async (text: string) => {
    if (!ttsEnabled) return;
    stopAudio();

    const cleanText = text
      .replace(/[#*_`\[\]()]/g, '')
      .replace(/\n{2,}/g, '. ')
      .replace(/\n/g, ', ')
      .trim();
    if (!cleanText) return;

    setVoiceStatus('generating');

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
        }
      );

      if (!response.ok) {
        console.warn('[Luna] ElevenLabs TTS failed:', response.status);
        setVoiceStatus('idle');
        return;
      }

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      
      const audio = audioRef.current || new Audio();
      audioRef.current = audio;

      audio.onplay = () => setVoiceStatus('speaking');
      audio.onended = () => { setVoiceStatus('idle'); URL.revokeObjectURL(audioUrl); };
      audio.onerror = () => {
        console.warn('[Luna] Audio playback error');
        setVoiceStatus('idle');
        URL.revokeObjectURL(audioUrl);
      };

      audio.src = audioUrl;
      try {
        await audio.play();
      } catch (playErr) {
        console.warn('[Luna] Autoplay blocked:', playErr);
        URL.revokeObjectURL(audioUrl);
        setVoiceStatus('idle');
      }
    } catch (e) {
      console.warn('[Luna] TTS error:', e);
      setVoiceStatus('idle');
    }
  }, [ttsEnabled, stopAudio]);

  const handleSend = async (overrideText?: string) => {
    const text = overrideText || input.trim();
    if (!text || loading) return;
    stopAudio();

    const userMsg: Message = { role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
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
      const assistantMsg: Message = { role: 'assistant', content: data.reply };
      setMessages((prev) => [...prev, assistantMsg]);
      speak(data.reply);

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
                if (el) {
                  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  return;
                }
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

  handleSendRef.current = handleSend;
  speakRef.current = speak;
  startListeningRef.current = startListening;

  const clearChat = () => { setMessages([]); stopAudio(); };

  // Activate background mode
  const activateBackground = useCallback(() => {
    setBackgroundActive(true);
    setTtsEnabled(true);
    retryCountRef.current = 0;
    prewarmAudio();
    // Don't start listening here — the useEffect will start it after greeting finishes
    toast({ title: '🟣 Luna ativa em segundo plano', description: 'Fale a qualquer momento — ela está ouvindo!' });
  }, [prewarmAudio]);

  // Deactivate background mode
  const deactivateBackground = useCallback(() => {
    setBackgroundActive(false);
    stopListening();
    stopAudio();
    toast({ title: 'Luna desativada do segundo plano' });
  }, [stopListening, stopAudio]);

  const statusLabel = (() => {
    if (voiceStatus === 'speaking') return '🔊 Falando...';
    if (voiceStatus === 'generating') return '🎙️ Gerando áudio...';
    if (loading) return '⏳ Pensando...';
    if (listening) return '🎤 Ouvindo...';
    if (backgroundActive) return '🟣 Segundo plano';
    return '🟢 Online';
  })();

  if (!user) return null;

  return (
    <>
      {/* Background mode indicator — small floating pill when chat is closed */}
      <AnimatePresence>
        {backgroundActive && !open && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-50 flex items-center gap-2"
          >
            {/* Mini status pill */}
            <motion.div
              className="flex items-center gap-2 px-3 py-2 rounded-full bg-card/90 backdrop-blur-xl border border-violet-500/30 shadow-lg shadow-violet-500/20 cursor-pointer"
              onClick={() => setOpen(true)}
              whileTap={{ scale: 0.95 }}
            >
              {listening && (
                <div className="flex items-center gap-0.5">
                  {[...Array(4)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="w-1 bg-violet-400 rounded-full"
                      animate={{ height: [4, 12, 4] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                    />
                  ))}
                </div>
              )}
              {isSpeaking && (
                <div className="flex items-center gap-0.5">
                  {[...Array(4)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="w-1 bg-green-400 rounded-full"
                      animate={{ height: [3, 14, 3] }}
                      transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }}
                    />
                  ))}
                </div>
              )}
              {!listening && !isSpeaking && !loading && (
                <div className="h-2.5 w-2.5 rounded-full bg-violet-400 animate-pulse" />
              )}
              {loading && <Loader2 className="h-3.5 w-3.5 text-violet-400 animate-spin" />}
              <span className="text-xs font-medium text-foreground/80">Luna</span>
            </motion.div>

            {/* Open chat button */}
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setOpen(true)}
              className="h-10 w-10 rounded-full bg-gradient-to-br from-violet-600 to-blue-600 text-white shadow-lg flex items-center justify-center"
            >
              <MessageSquare className="h-4 w-4" />
            </motion.button>

            {/* Deactivate button */}
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={deactivateBackground}
              className="h-8 w-8 rounded-full bg-red-500/20 border border-red-500/30 text-red-400 flex items-center justify-center hover:bg-red-500/30 transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating bubble — only when NOT in background mode and chat closed */}
      <AnimatePresence>
        {!open && !backgroundActive && (
          <motion.button
            initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
            whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
            onClick={() => { prewarmAudio(); activateBackground(); setOpen(true); }}
            className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-50 h-14 w-14 rounded-full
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
            className="fixed bottom-20 right-2 md:bottom-6 md:right-6 z-50
              w-[calc(100vw-1rem)] max-w-[400px] h-[70vh] max-h-[600px]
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
                  {(isSpeaking || listening) && (
                    <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-green-500 border-2 border-card animate-pulse" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-sm font-bold">Luna</h3>
                    {backgroundActive && (
                      <span className="flex items-center gap-0.5 text-[9px] px-1.5 py-0.5 rounded-full bg-violet-500/20 text-violet-400 border border-violet-500/30">
                        <Radio className="h-2.5 w-2.5" /> LIVE
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-muted-foreground">{statusLabel}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {isSpeaking && (
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-red-400 hover:text-red-300" onClick={stopAudio}>
                    <Square className="h-3 w-3 fill-current" />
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
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setOpen(false); }}>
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
                    {['Qual meu saldo?', 'Pedidos de hoje', 'Serviços ativos', 'Minhas tarefas'].map((q) => (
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
              <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex items-center gap-2">
                <Button type="button" variant={listening ? 'destructive' : 'ghost'} size="icon" className="h-9 w-9 shrink-0"
                  onClick={listening ? stopListening : startListening}>
                  {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </Button>
                <Input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)}
                  placeholder={listening ? 'Ouvindo...' : 'Pergunte à Luna...'}
                  className="h-9 text-sm bg-muted/30 border-border/30" disabled={loading || listening} />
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
