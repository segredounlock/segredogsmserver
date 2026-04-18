import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Badge } from '@/shared/components/ui/badge';
import { Alert, AlertDescription } from '@/shared/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Separator } from '@/shared/components/ui/separator';
import { Switch } from '@/shared/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/shared/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table';
import {
  RefreshCw, AlertTriangle, Plus, Trash2, Eye, EyeOff, Copy,
  CheckCircle, Loader2, Server, Wifi, WifiOff, Settings2, Pencil
} from 'lucide-react';
import { useToast } from '@/shared/hooks/use-toast';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { parseDhruFusionError } from '@/features/orders/lib/dhrufusionErrors';

interface Connection {
  id: string;
  name: string;
  api_url: string;
  username: string;
  api_key: string;
  is_active: boolean;
  last_sync_at: string | null;
  last_error: string | null;
  created_at: string;
}

type SyncLogEntry = { type: string; name: string; credit: number | null };

const translateApiError = (msg: string): string => {
  const map: Record<string, string> = {
    // Serviços
    'No File Service Active in your account': 'Nenhum Serviço de Arquivo ativo na sua conta',
    'No IMEI Service Active in your account': 'Nenhum Serviço IMEI ativo na sua conta',
    'No Server Service Active in your account': 'Nenhum Serviço de Servidor ativo na sua conta',
    'No Remote Service Active in your account': 'Nenhum Serviço Remoto ativo na sua conta',
    'Service not found': 'Serviço não encontrado',
    'Service is disabled': 'Serviço desativado',
    'Service temporarily unavailable': 'Serviço temporariamente indisponível',
    // Autenticação & IP
    'Invalid API Key': 'Chave de API inválida',
    'Invalid API access key': 'Chave de acesso à API inválida',
    'Invalid username': 'Nome de usuário inválido',
    'Authentication failed': 'Falha na autenticação',
    'IP not authorized': 'IP não autorizado',
    'not authorized': 'não autorizado',
    'Your IP is not allowed': 'Seu IP não é permitido',
    'IP address is not whitelisted': 'Endereço IP não está na lista permitida',
    'Access denied': 'Acesso negado',
    // Conta
    'Account suspended': 'Conta suspensa',
    'Account disabled': 'Conta desativada',
    'Account not found': 'Conta não encontrada',
    'Insufficient credits': 'Créditos insuficientes',
    'Insufficient balance': 'Saldo insuficiente',
    'Not enough credit': 'Crédito insuficiente',
    // Pedidos
    'Order not found': 'Pedido não encontrado',
    'Order already exists': 'Pedido já existe',
    'Order cancelled': 'Pedido cancelado',
    'Order rejected': 'Pedido rejeitado',
    'Duplicate order': 'Pedido duplicado',
    'IMEI is invalid': 'IMEI inválido',
    'Invalid IMEI': 'IMEI inválido',
    'IMEI not found': 'IMEI não encontrado',
    // Conexão & Timeout
    'Connection timed out': 'Tempo de conexão esgotado',
    'Request timed out': 'Tempo de requisição esgotado',
    'Server error': 'Erro no servidor',
    'Internal server error': 'Erro interno do servidor',
    'Bad request': 'Requisição inválida',
    'Too many requests': 'Muitas requisições — tente novamente',
    'Rate limit exceeded': 'Limite de requisições excedido',
    // Genéricos
    'Unknown error': 'Erro desconhecido',
    'Something went wrong': 'Algo deu errado',
    'Unexpected error': 'Erro inesperado',
    'Invalid response': 'Resposta inválida',
    'Parse error': 'Erro ao processar resposta',
    'No data returned': 'Nenhum dado retornado',
    'Empty response': 'Resposta vazia',
  };
  for (const [en, pt] of Object.entries(map)) {
    if (msg.toLowerCase().includes(en.toLowerCase())) return msg.replace(new RegExp(en, 'i'), pt);
  }
  return msg;
};

const SyncLogTerminal = ({ syncLog, syncLogStatus }: { syncLog: SyncLogEntry[]; syncLogStatus: string }) => {
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [syncLog, syncLogStatus]);

  return (
    <div ref={logRef} className="bg-[#0d1117] rounded-lg p-4 font-mono text-xs overflow-y-auto max-h-[50vh] border border-border/30">
      {syncLog.length === 0 && syncLogStatus === 'syncing' && (
        <p className="text-muted-foreground animate-pulse">Conectando à API...</p>
      )}
      {syncLog.map((entry, i) => (
        <div key={i} className={`py-0.5 ${entry.type === 'ERROR' ? 'text-red-400' : ''}`}>
          {entry.type === 'ERROR' ? (
            <span className="text-red-400">✗ {entry.name}</span>
          ) : entry.type === 'STEP' ? (
            <span className="text-cyan-400 font-semibold mt-1 block">{entry.name}</span>
          ) : entry.type === 'INFO' ? (
            <span className="text-muted-foreground italic">{entry.name}</span>
          ) : (
            <span>
              <span className="text-blue-400">{entry.type}</span>
              <span className="text-muted-foreground"> :: </span>
              <span className="text-emerald-300">{entry.name}</span>
              {entry.credit != null && (
                <span className="text-yellow-400"> – {entry.credit.toFixed(2)}</span>
              )}
            </span>
          )}
        </div>
      ))}
      {syncLogStatus === 'syncing' && syncLog.length > 0 && (
        <div className="py-0.5 text-muted-foreground animate-pulse">▌</div>
      )}
      {syncLogStatus === 'done' && (
        <div className="mt-3 pt-2 border-t border-border/20">
          <span className="text-green-400">✔ Sincronizado com sucesso</span>
        </div>
      )}
    </div>
  );
};

export const AdminApiSettings = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingConn, setEditingConn] = useState<Connection | null>(null);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [visibleKeys, setVisibleKeys] = useState<Set<string>>(new Set());
  const [balances, setBalances] = useState<Record<string, { balance: string; currency: string }>>({});
  const [syncDialogConnId, setSyncDialogConnId] = useState<string | null>(null);
  const [syncLog, setSyncLog] = useState<{ type: string; name: string; credit: number | null }[]>([]);
  const [syncLogOpen, setSyncLogOpen] = useState(false);
  const [syncLogStatus, setSyncLogStatus] = useState<'idle' | 'syncing' | 'done' | 'error'>('idle');
  const [syncOptions, setSyncOptions] = useState({
    imei: true, file: true, model: true, provider: true, mep: true,
  });
  const [deleteBeforeSync, setDeleteBeforeSync] = useState({
    model: false, provider: false, mep: false,
  });
  const [setupServices, setSetupServices] = useState({
    imei: false, server: false, remote: false,
  });
  const [advancedOptions, setAdvancedOptions] = useState({
    skipFraudCheck: false, removeEmoji: false, slowSync: false,
  });

  // Form state for new/edit connection
  const [newConn, setNewConn] = useState({ name: '', api_url: '', username: '', api_key: '' });

  // Fetch connections
  const { data: connections = [], isLoading } = useQuery({
    queryKey: ['api_connections'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('api_connections')
        .select('*')
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data as Connection[];
    },
  });

  // Fetch cached service counts
  const { data: serviceCounts = {} } = useQuery({
    queryKey: ['cached_services_counts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('cached_services')
        .select('connection_id, service_type');
      if (error) throw error;
      const counts: Record<string, { imei: number; file: number; model: number; provider: number; mep: number }> = {};
      for (const row of data || []) {
        const id = (row as any).connection_id;
        const type = (row as any).service_type as string;
        if (!counts[id]) counts[id] = { imei: 0, file: 0, model: 0, provider: 0, mep: 0 };
        if (type in counts[id]) (counts[id] as any)[type]++;
      }
      return counts;
    },
  });

  // Add connection
  const addMutation = useMutation({
    mutationFn: async (conn: typeof newConn) => {
      const { error } = await supabase.from('api_connections').insert({
        name: conn.name,
        api_url: conn.api_url,
        username: conn.username,
        api_key: conn.api_key,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['api_connections'] });
      setNewConn({ name: '', api_url: '', username: '', api_key: '' });
      setShowAddDialog(false);
      toast({ title: 'Conexão adicionada!' });
    },
    onError: (err: any) => {
      toast({ title: 'Erro', description: err.message, variant: 'destructive' });
    },
  });

  // Edit connection
  const editMutation = useMutation({
    mutationFn: async (conn: typeof newConn & { id: string }) => {
      const { error } = await supabase.from('api_connections').update({
        name: conn.name,
        api_url: conn.api_url,
        username: conn.username,
        api_key: conn.api_key,
      }).eq('id', conn.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['api_connections'] });
      setNewConn({ name: '', api_url: '', username: '', api_key: '' });
      setEditingConn(null);
      toast({ title: 'Conexão atualizada!' });
    },
    onError: (err: any) => {
      toast({ title: 'Erro', description: err.message, variant: 'destructive' });
    },
  });

  const openEdit = (conn: Connection) => {
    setEditingConn(conn);
    setNewConn({ name: conn.name, api_url: conn.api_url, username: conn.username, api_key: conn.api_key });
  };

  const closeEditDialog = () => {
    setEditingConn(null);
    setNewConn({ name: '', api_url: '', username: '', api_key: '' });
  };

  // Delete connection
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('api_connections').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['api_connections'] });
      queryClient.invalidateQueries({ queryKey: ['cached_services_counts'] });
      toast({ title: 'Conexão removida' });
    },
  });

  // Toggle active
  const toggleMutation = useMutation({
    mutationFn: async ({ id, active }: { id: string; active: boolean }) => {
      const { error } = await supabase.from('api_connections').update({ is_active: active }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['api_connections'] }),
  });

  // Test connection
  const testConnection = async (id: string) => {
    setTestingId(id);
    try {
      const { data, error } = await supabase.functions.invoke('dhrufusion-sync', {
        body: { action: 'test', connectionId: id },
      });
      if (error) throw error;
      if (data?.success) {
        const raw = data.data;
        console.log('[AdminApiSettings] Test response raw data:', JSON.stringify(raw, null, 2));
        const accountInfo = raw?.SUCCESS?.[0]?.AccountInfo;
        const balance = accountInfo?.credit?.trim() || accountInfo?.creditraw || '?';
        const currency = accountInfo?.currency || '';
        const email = accountInfo?.mail || '';
        setBalances(prev => ({ ...prev, [id]: { balance, currency } }));
        toast({
          title: '✅ Conexão OK!',
          description: `Saldo: ${balance}${email ? ` | ${email}` : ''}`,
        });
      } else {
        toast({ title: 'Falhou', description: data?.error, variant: 'destructive' });
      }
    } catch (err: any) {
      const parsed = await parseDhruFusionError(err);
      toast({
        title: 'Erro de conexão',
        description: formatDhruErrorMessage(parsed.message, parsed.suggestedIp),
        variant: 'destructive',
      });
    } finally {
      setTestingId(null);
    }
  };

  // Sync services — step by step with live log updates
  const syncConnection = async (id: string, options?: typeof syncOptions, deleteBefore?: typeof deleteBeforeSync, advanced?: typeof advancedOptions) => {
    setSyncingId(id);
    setSyncDialogConnId(null);
    setSyncLog([]);
    setSyncLogStatus('syncing');
    setSyncLogOpen(true);

    const opts = options || syncOptions;
    const adv = advanced || advancedOptions;
    const allErrors: string[] = [];

    const syncStep = async (stepOpts: Record<string, boolean>, label: string) => {
      setSyncLog(prev => [...prev, { type: 'STEP', name: `⏳ Sincronizando ${label}...`, credit: null }]);
      try {
        const { data, error } = await supabase.functions.invoke('dhrufusion-sync', {
          body: {
            action: 'sync',
            connectionId: id,
            options: stepOpts,
            deleteBeforeSync: deleteBefore || deleteBeforeSync,
            advancedOptions: adv,
            setupServices,
          },
        });
        if (error) throw error;
        if (data?.success) {
          const r = data.results;
          const services = r.services || [];
          for (let i = 0; i < services.length; i++) {
            await new Promise(resolve => setTimeout(resolve, 40));
            setSyncLog(prev => [...prev, services[i]]);
          }
          if (services.length === 0) {
            setSyncLog(prev => [...prev, { type: 'INFO', name: `Nenhum ${label} encontrado`, credit: null }]);
          }
          if (r.errors?.length) {
            for (const e of r.errors) {
              const te = translateApiError(e);
              allErrors.push(te);
              setSyncLog(prev => [...prev, { type: 'ERROR', name: te, credit: null }]);
            }
          }
        }
      } catch (err: any) {
        const parsed = await parseDhruFusionError(err);
        const msg = translateApiError(formatDhruErrorMessage(parsed.message, parsed.suggestedIp));
        allErrors.push(msg);
        setSyncLog(prev => [...prev, { type: 'ERROR', name: msg, credit: null }]);
      }
    };

    try {
      if (opts.imei) await syncStep({ imei: true, file: false, model: false, provider: false, mep: false }, 'IMEI');
      if (opts.file) await syncStep({ imei: false, file: true, model: false, provider: false, mep: false }, 'File');
      if (opts.model) await syncStep({ imei: false, file: false, model: true, provider: false, mep: false }, 'Model');
      if (opts.provider) await syncStep({ imei: false, file: false, model: false, provider: true, mep: false }, 'Provider');
      if (opts.mep) await syncStep({ imei: false, file: false, model: false, provider: false, mep: true }, 'MEP');

      if (allErrors.length) {
        setSyncLogStatus('error');
        toast({ title: 'Sincronização com erros', description: allErrors.join(' | '), variant: 'destructive' });
      } else {
        setSyncLogStatus('done');
      }
      queryClient.invalidateQueries({ queryKey: ['api_connections'] });
      queryClient.invalidateQueries({ queryKey: ['cached_services_counts'] });
    } finally {
      setSyncingId(null);
    }
  };

  // Sync all
  const syncAll = async () => {
    setSyncingId('all');
    try {
      const { data, error } = await supabase.functions.invoke('dhrufusion-sync', {
        body: { action: 'sync_all' },
      });
      if (error) throw error;
      toast({ title: '✅ Todas sincronizadas!' });
      queryClient.invalidateQueries({ queryKey: ['api_connections'] });
      queryClient.invalidateQueries({ queryKey: ['cached_services_counts'] });
    } catch (err: any) {
      toast({ title: 'Erro', description: err.message, variant: 'destructive' });
    } finally {
      setSyncingId(null);
    }
  };

  const toggleKeyVisibility = (id: string) => {
    const next = new Set(visibleKeys);
    next.has(id) ? next.delete(id) : next.add(id);
    setVisibleKeys(next);
  };

  const copy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: `${label} copiado!` });
  };

  const maskKey = (key?: string) => {
    if (!key || key.length < 8) return key || '••••';
    return key.slice(0, 4) + '••••••••' + key.slice(-4);
  };

  const formatDhruErrorMessage = (message?: string, suggestedIp?: string) => {
    if (suggestedIp) return `IP não autorizado: ${suggestedIp}. Autorize em Profile > API Access.`;
    return message || 'Erro ao comunicar com a API';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold md:text-3xl">Conexões API</h1>
          <p className="text-sm text-muted-foreground mt-1">Gerencie múltiplas conexões DhruFusion</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={syncAll}
            disabled={syncingId === 'all' || connections.filter(c => c.is_active).length === 0}
          >
            {syncingId === 'all' ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
            Sincronizar Todas
          </Button>
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button size="sm"><Plus className="h-4 w-4 mr-2" /> Nova Conexão</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Adicionar Conexão DhruFusion</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label>Nome</Label>
                  <Input placeholder="Ex: COSMIM unlock-ro.com" value={newConn.name} onChange={e => setNewConn({ ...newConn, name: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>URL da API</Label>
                  <Input placeholder="https://www.unlock-ro.com" value={newConn.api_url} onChange={e => setNewConn({ ...newConn, api_url: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Username</Label>
                  <Input placeholder="seu_usuario" value={newConn.username} onChange={e => setNewConn({ ...newConn, username: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>API Key</Label>
                  <Input placeholder="XXX-XXX-XXX-XXX" value={newConn.api_key} onChange={e => setNewConn({ ...newConn, api_key: e.target.value })} />
                </div>
                <Button
                  className="w-full"
                  onClick={() => addMutation.mutate(newConn)}
                  disabled={!newConn.name || !newConn.api_url || !newConn.username || !newConn.api_key || addMutation.isPending}
                >
                  {addMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
                  Adicionar
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : connections.length === 0 ? (
        <Card className="border-dashed border-2">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Server className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Nenhuma conexão configurada</h3>
            <p className="text-sm text-muted-foreground mb-4">Adicione uma conexão DhruFusion para começar</p>
            <Button onClick={() => setShowAddDialog(true)}>
              <Plus className="h-4 w-4 mr-2" /> Nova Conexão
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {connections.map(conn => {
            const counts = serviceCounts[conn.id] || { imei: 0, file: 0, model: 0, provider: 0, mep: 0 };
            const isTesting = testingId === conn.id;
            const isSyncing = syncingId === conn.id;
            const keyVisible = visibleKeys.has(conn.id);

            return (
              <Card key={conn.id} className={`border-0 shadow-sm ${!conn.is_active ? 'opacity-60' : ''}`}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${conn.is_active ? 'bg-primary/10' : 'bg-muted'}`}>
                        {conn.is_active ? <Wifi className="h-5 w-5 text-primary" /> : <WifiOff className="h-5 w-5 text-muted-foreground" />}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-semibold truncate">{conn.name}</h3>
                        <p className="text-xs text-muted-foreground font-mono truncate">{conn.api_url}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Switch
                        checked={conn.is_active}
                        onCheckedChange={(checked) => toggleMutation.mutate({ id: conn.id, active: checked })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase">Username</p>
                      <p className="text-sm font-medium">{conn.username}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase">API Key</p>
                      <div className="flex items-center gap-1">
                        <p className="text-sm font-mono truncate">{keyVisible ? conn.api_key : maskKey(conn.api_key)}</p>
                        <button onClick={() => toggleKeyVisibility(conn.id)} className="text-muted-foreground hover:text-foreground">
                          {keyVisible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                        </button>
                        <button onClick={() => copy(conn.api_key, 'API Key')} className="text-muted-foreground hover:text-foreground">
                          <Copy className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase">Saldo API</p>
                      <p className="text-sm font-bold text-primary">
                        {balances[conn.id] ? `${balances[conn.id].currency} ${balances[conn.id].balance}` : <span className="text-muted-foreground font-normal">Clique Testar</span>}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase">Última Sincr.</p>
                      <p className="text-xs text-muted-foreground">
                        {conn.last_sync_at ? new Date(conn.last_sync_at).toLocaleString('pt-BR') : 'Nunca'}
                      </p>
                    </div>
                  </div>

                  {/* Service counters */}
                  <div className="flex flex-wrap gap-2 mt-3">
                    <Badge variant={counts.imei > 0 ? 'default' : 'secondary'} className="text-xs gap-1">
                      IMEI <span className="font-bold">{counts.imei}</span>
                    </Badge>
                    <Badge variant={counts.file > 0 ? 'default' : 'secondary'} className="text-xs gap-1">
                      Arquivo <span className="font-bold">{counts.file}</span>
                    </Badge>
                    <Badge variant={counts.model > 0 ? 'default' : 'secondary'} className="text-xs gap-1">
                      Modelos <span className="font-bold">{counts.model}</span>
                    </Badge>
                    <Badge variant={counts.provider > 0 ? 'default' : 'secondary'} className="text-xs gap-1">
                      Providers <span className="font-bold">{counts.provider}</span>
                    </Badge>
                    <Badge variant={counts.mep > 0 ? 'default' : 'secondary'} className="text-xs gap-1">
                      MEP <span className="font-bold">{counts.mep}</span>
                    </Badge>
                  </div>

                  {conn.last_error && (
                    <Alert variant="destructive" className="mt-3 py-2">
                      <AlertTriangle className="h-3 w-3" />
                      <AlertDescription className="text-xs">{conn.last_error}</AlertDescription>
                    </Alert>
                  )}

                  <Separator className="my-3" />

                  <div className="flex items-center justify-between">
                    <div />
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => { if (confirm('Remover esta conexão?')) deleteMutation.mutate(conn.id); }}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => openEdit(conn)}>
                        <Pencil className="h-3 w-3 mr-1" /> Editar
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => testConnection(conn.id)} disabled={isTesting}>
                        {isTesting ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <CheckCircle className="h-3 w-3 mr-1" />}
                        Testar
                      </Button>
                      <Button variant="default" size="sm" onClick={() => setSyncDialogConnId(conn.id)} disabled={isSyncing}>
                        {isSyncing ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <RefreshCw className="h-3 w-3 mr-1" />}
                        Sincronizar
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Edit Dialog */}
      {/* Sync Dialog */}
      <Dialog open={!!syncDialogConnId} onOpenChange={(open) => { if (!open) setSyncDialogConnId(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Sincronizar</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={syncOptions.imei} onChange={e => setSyncOptions(p => ({ ...p, imei: e.target.checked }))} className="rounded" />
                Sincronizar Serviços IMEI
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={syncOptions.file} onChange={e => setSyncOptions(p => ({ ...p, file: e.target.checked }))} className="rounded" />
                Sincronizar Serviços Arquivo
              </label>
              <Separator />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={syncOptions.model} onChange={e => setSyncOptions(p => ({ ...p, model: e.target.checked }))} className="rounded" />
                Sincronizar Brand / Model list
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={syncOptions.provider} onChange={e => setSyncOptions(p => ({ ...p, provider: e.target.checked }))} className="rounded" />
                Sincronizar Country / Provider Network list
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={syncOptions.mep} onChange={e => setSyncOptions(p => ({ ...p, mep: e.target.checked }))} className="rounded" />
                Sincronizar MEP list
              </label>
              <Separator />
              <p className="text-xs text-muted-foreground font-semibold">Configurar meus serviços:</p>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={setupServices.imei} onChange={e => setSetupServices(p => ({ ...p, imei: e.target.checked }))} className="rounded" />
                Configurar meus serviços IMEI iguais aos desta API
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={setupServices.server} onChange={e => setSetupServices(p => ({ ...p, server: e.target.checked }))} className="rounded" />
                Configurar meus serviços Server iguais aos desta API
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={setupServices.remote} onChange={e => setSetupServices(p => ({ ...p, remote: e.target.checked }))} className="rounded" />
                Configurar meus serviços Remote iguais aos desta API
              </label>
              <Separator />
              <p className="text-xs text-muted-foreground font-semibold">Limpar antes de sincronizar:</p>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={deleteBeforeSync.model} onChange={e => setDeleteBeforeSync(p => ({ ...p, model: e.target.checked }))} className="rounded" />
                Deletar Brand / Model list antes
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={deleteBeforeSync.provider} onChange={e => setDeleteBeforeSync(p => ({ ...p, provider: e.target.checked }))} className="rounded" />
                Deletar Country / Provider Network list antes
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={deleteBeforeSync.mep} onChange={e => setDeleteBeforeSync(p => ({ ...p, mep: e.target.checked }))} className="rounded" />
                Deletar MEP list antes
              </label>
              <Separator />
              <p className="text-xs text-muted-foreground font-semibold">Opções avançadas:</p>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={advancedOptions.skipFraudCheck} onChange={e => setAdvancedOptions(p => ({ ...p, skipFraudCheck: e.target.checked }))} className="rounded" />
                Ignorar verificação de Fraude/Não autorizado!
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={advancedOptions.removeEmoji} onChange={e => setAdvancedOptions(p => ({ ...p, removeEmoji: e.target.checked }))} className="rounded" />
                Remover Emoji se o banco de dados não suportar
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={advancedOptions.slowSync} onChange={e => setAdvancedOptions(p => ({ ...p, slowSync: e.target.checked }))} className="rounded" />
                Sincronização lenta para servidores com poucos recursos (Hospedagem Compartilhada)
              </label>
            </div>
            <Button
              className="w-full"
              onClick={() => syncDialogConnId && syncConnection(syncDialogConnId, syncOptions, deleteBeforeSync, advancedOptions)}
              disabled={!!syncingId || (!syncOptions.imei && !syncOptions.file && !syncOptions.model && !syncOptions.provider && !syncOptions.mep)}
            >
              {syncingId ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
              Iniciar Sincronização
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editingConn} onOpenChange={(open) => { if (!open) closeEditDialog(); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Conexão</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>Nome</Label>
              <Input value={newConn.name} onChange={e => setNewConn({ ...newConn, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>URL da API</Label>
              <Input value={newConn.api_url} onChange={e => setNewConn({ ...newConn, api_url: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Username</Label>
              <Input value={newConn.username} onChange={e => setNewConn({ ...newConn, username: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>API Key</Label>
              <Input value={newConn.api_key} onChange={e => setNewConn({ ...newConn, api_key: e.target.value })} />
            </div>
            <Button
              className="w-full"
              onClick={() => editingConn && editMutation.mutate({ ...newConn, id: editingConn.id })}
              disabled={!newConn.name || !newConn.api_url || !newConn.username || !newConn.api_key || editMutation.isPending}
            >
              {editMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Pencil className="h-4 w-4 mr-2" />}
              Salvar Alterações
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Sync Log Terminal Dialog */}
      <Dialog open={syncLogOpen} onOpenChange={(open) => { if (!open && syncLogStatus !== 'syncing') setSyncLogOpen(false); }}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {syncLogStatus === 'syncing' && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
              {syncLogStatus === 'done' && <CheckCircle className="h-4 w-4 text-green-500" />}
              {syncLogStatus === 'error' && <AlertTriangle className="h-4 w-4 text-destructive" />}
              Log de Sincronização
            </DialogTitle>
          </DialogHeader>
          <SyncLogTerminal syncLog={syncLog} syncLogStatus={syncLogStatus} />
          {syncLogStatus !== 'syncing' && (
            <Button variant="outline" className="w-full mt-2" onClick={() => setSyncLogOpen(false)}>
              Fechar
            </Button>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
