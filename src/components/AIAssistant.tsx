import { useState, useRef, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, X, Mic, MicOff, Send, Volume2, VolumeX, Loader2, Trash2, Square } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import ReactMarkdown from 'react-markdown';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}

export function AIAssistant() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [ttsLoading, setTtsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const handleSendRef = useRef<(text?: string) => void>();
  const speakRef = useRef<(text: string) => void>();
  const currentAudioUrlRef = useRef<string | null>(null);
  const hasGreetedRef = useRef(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Auto-greet when opening chat for the first time
  useEffect(() => {
    if (open && messages.length === 0 && !hasGreetedRef.current && ttsEnabled && user) {
      hasGreetedRef.current = true;
      const userName = user.user_metadata?.full_name?.split(' ')[0] || '';
      const greeting = userName
        ? `Olá ${userName}! Eu sou a Luna, sua assistente virtual. Como posso te ajudar hoje?`
        : `Olá! Eu sou a Luna, sua assistente virtual. Como posso te ajudar hoje?`;
      
      // Small delay to let the panel animate in
      setTimeout(() => {
        setMessages([{ role: 'assistant', content: greeting }]);
        speakRef.current?.(greeting);
      }, 500);
    }
  }, [open]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  const startListening = useCallback(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast({ title: 'Reconhecimento de voz não suportado neste navegador', variant: 'destructive' });
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'pt-BR';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setListening(false);
      // Use ref to always call the latest handleSend
      handleSendRef.current?.(transcript);
    };

    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  }, []);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setListening(false);
  }, []);

  // Stop current audio playback
  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (currentAudioUrlRef.current) {
      URL.revokeObjectURL(currentAudioUrlRef.current);
      currentAudioUrlRef.current = null;
    }
    setSpeaking(false);
    setTtsLoading(false);
  }, []);

  // ElevenLabs TTS
  const speak = useCallback(async (text: string) => {
    if (!ttsEnabled) return;

    // Stop any current audio
    stopAudio();

    // Clean markdown formatting for speech
    const cleanText = text
      .replace(/[#*_`\[\]()]/g, '')
      .replace(/\n{2,}/g, '. ')
      .replace(/\n/g, ', ')
      .trim();

    if (!cleanText) return;

    setTtsLoading(true);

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
        console.warn('ElevenLabs TTS failed, falling back to browser TTS');
        fallbackSpeak(cleanText);
        return;
      }

      const data = await response.json();

      if (!data.audioContent) {
        fallbackSpeak(cleanText);
        return;
      }

      // Play using data URI — browser natively decodes base64
      const audioUrl = `data:audio/mpeg;base64,${data.audioContent}`;
      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      audio.onplay = () => {
        setTtsLoading(false);
        setSpeaking(true);
      };
      audio.onended = () => {
        setSpeaking(false);
        audioRef.current = null;
      };
      audio.onerror = () => {
        console.warn('Audio playback error, falling back to browser TTS');
        setSpeaking(false);
        setTtsLoading(false);
        fallbackSpeak(cleanText);
      };

      await audio.play();
    } catch (e) {
      console.warn('ElevenLabs TTS error:', e);
      setTtsLoading(false);
      fallbackSpeak(cleanText);
    }
  }, [ttsEnabled, stopAudio]);

  // Browser fallback TTS
  const fallbackSpeak = useCallback((text: string) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    utterance.rate = 1.05;
    const ptVoice = window.speechSynthesis.getVoices().find(v => v.lang.startsWith('pt'));
    if (ptVoice) utterance.voice = ptVoice;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }, []);

  const handleSend = async (overrideText?: string) => {
    const text = overrideText || input.trim();
    if (!text || loading) return;
    // Stop any current audio when user sends new message
    stopAudio();
    if (!text || loading) return;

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
          body: JSON.stringify({
            message: text,
            history: messages.slice(-20),
          }),
        }
      );

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || 'Erro ao processar');
      }

      const data = await response.json();
      const assistantMsg: Message = { role: 'assistant', content: data.reply };
      setMessages((prev) => [...prev, assistantMsg]);

      // Speak with ElevenLabs
      speak(data.reply);
    } catch (e: any) {
      toast({ title: e.message || 'Erro ao conectar com a assistente', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  // Keep refs updated so callbacks always use latest versions
  handleSendRef.current = handleSend;
  speakRef.current = speak;

  const clearChat = () => {
    setMessages([]);
    stopAudio();
  };
  if (!user) return null;

  return (
    <>
      {/* FAB Button */}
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

      {/* Chat Panel */}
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
                  {speaking && (
                    <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-green-500 border-2 border-card animate-pulse" />
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-bold">Luna</h3>
                  <p className="text-[10px] text-muted-foreground">
                    {speaking ? '🔊 Falando...' : ttsLoading ? '🎙️ Preparando áudio...' : loading ? '⏳ Pensando...' : '🟢 Online'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {speaking && (
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-red-400 hover:text-red-300" onClick={stopAudio}>
                    <Square className="h-3 w-3 fill-current" />
                  </Button>
                )}
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setTtsEnabled(!ttsEnabled)}>
                  {ttsEnabled ? <Volume2 className="h-3.5 w-3.5 text-violet-400" /> : <VolumeX className="h-3.5 w-3.5" />}
                </Button>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={clearChat}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setOpen(false); stopAudio(); }}>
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
                      <button
                        key={q}
                        onClick={() => handleSend(q)}
                        className="text-[11px] px-2 py-1.5 rounded-lg border border-border/50 hover:bg-muted/50 transition-colors text-muted-foreground hover:text-foreground"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm
                      ${msg.role === 'user'
                        ? 'bg-primary text-primary-foreground rounded-br-md'
                        : 'bg-muted/60 text-foreground rounded-bl-md'
                      }`}
                  >
                    {msg.role === 'assistant' ? (
                      <div className="prose prose-sm prose-invert max-w-none [&_p]:m-0 [&_ul]:m-0 [&_ol]:m-0 [&_li]:m-0 text-sm">
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    ) : (
                      msg.content
                    )}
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
              <form
                onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                className="flex items-center gap-2"
              >
                <Button
                  type="button"
                  variant={listening ? 'destructive' : 'ghost'}
                  size="icon"
                  className="h-9 w-9 shrink-0"
                  onClick={listening ? stopListening : startListening}
                >
                  {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </Button>
                <Input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={listening ? 'Ouvindo...' : 'Pergunte à Luna...'}
                  className="h-9 text-sm bg-muted/30 border-border/30"
                  disabled={loading || listening}
                />
                <Button
                  type="submit"
                  size="icon"
                  className="h-9 w-9 shrink-0"
                  disabled={loading || !input.trim()}
                >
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
