import { useState, useEffect } from 'react';
import { Bot, MessageSquare, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/shared/hooks/use-toast';

export function AdminAISettings() {
  const { toast } = useToast();
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalConversations: 0, totalTasks: 0, todayMessages: 0 });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Get recent conversations
      const { data: convos } = await supabase
        .from('ai_conversations')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      // Get counts
      const today = new Date().toISOString().split('T')[0];
      const { count: totalConvos } = await supabase
        .from('ai_conversations')
        .select('id', { count: 'exact', head: true });
      const { count: totalTasks } = await supabase
        .from('ai_tasks')
        .select('id', { count: 'exact', head: true });
      const { count: todayMsgs } = await supabase
        .from('ai_conversations')
        .select('id', { count: 'exact', head: true })
        .gte('created_at', today);

      setConversations(convos || []);
      setStats({
        totalConversations: totalConvos || 0,
        totalTasks: totalTasks || 0,
        todayMessages: todayMsgs || 0,
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = async () => {
    const { error } = await supabase.from('ai_conversations').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    if (error) {
      toast({ title: 'Erro ao limpar histórico', variant: 'destructive' });
    } else {
      toast({ title: 'Histórico limpo com sucesso' });
      loadData();
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Bot className="h-6 w-6 text-violet-400" />
          Assistente IA — Luna
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Configurações e histórico da assistente IA com voz
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-violet-400">{stats.totalConversations}</div>
            <p className="text-sm text-muted-foreground">Mensagens totais</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-blue-400">{stats.todayMessages}</div>
            <p className="text-sm text-muted-foreground">Mensagens hoje</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-emerald-400">{stats.totalTasks}</div>
            <p className="text-sm text-muted-foreground">Tarefas criadas</p>
          </CardContent>
        </Card>
      </div>

      {/* Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Configuração</CardTitle>
          <CardDescription>
            A Luna usa Web Speech API (grátis) para voz. Upgrade para ElevenLabs disponível na Fase 2.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm">Nome da assistente</span>
            <span className="text-sm font-medium text-violet-400">Luna</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Motor de voz</span>
            <span className="text-sm font-medium">Web Speech API (grátis)</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Modelo IA</span>
            <span className="text-sm font-medium">Gemini 3 Flash</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Acesso admin</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">Ativo</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Acesso clientes</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">Ativo</span>
          </div>
        </CardContent>
      </Card>

      {/* Recent conversations */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Conversas recentes
            </CardTitle>
          </div>
          <Button variant="outline" size="sm" onClick={clearHistory}>
            Limpar histórico
          </Button>
        </CardHeader>
        <CardContent>
          {conversations.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              Nenhuma conversa ainda
            </p>
          ) : (
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {conversations.map((c) => (
                <div
                  key={c.id}
                  className={`text-sm p-2 rounded-lg ${
                    c.role === 'user' ? 'bg-primary/10 text-foreground' : 'bg-muted/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-medium uppercase text-muted-foreground">
                      {c.role === 'user' ? '👤 Usuário' : '🤖 Luna'}
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      {new Date(c.created_at).toLocaleString('pt-BR')}
                    </span>
                  </div>
                  <p className="text-xs line-clamp-2">{c.content}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
