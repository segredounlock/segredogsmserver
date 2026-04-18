import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Separator } from '@/shared/components/ui/separator';
import { Activity, CheckCircle, XCircle, Loader2, RefreshCw, Clock, Server, Wifi, Copy } from 'lucide-react';
import { useToast } from '@/shared/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';

interface TestResult {
  label: string;
  status: 'success' | 'error' | 'pending';
  httpStatus?: number;
  requestId?: string;
  elapsed?: number;
  message?: string;
  details?: Record<string, any>;
  raw?: any;
}

export const AdminDiagnostics = () => {
  const { toast } = useToast();
  const [results, setResults] = useState<TestResult[]>([]);
  const [running, setRunning] = useState(false);

  // Fetch active connection to use in tests
  const { data: activeConnection } = useQuery({
    queryKey: ['active_connection_diag'],
    queryFn: async () => {
      const { data } = await supabase
        .from('api_connections')
        .select('id, name')
        .eq('is_active', true)
        .limit(1)
        .maybeSingle();
      return data;
    },
  });

  const addResult = (r: TestResult) => setResults(prev => [...prev, r]);

  const copy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: 'Copiado!' });
  };

  const runDiagnostics = async () => {
    setRunning(true);
    setResults([]);

    // Test 1: Edge function reachability
    const t1Start = performance.now();
    addResult({ label: 'Edge Function (dhrufusion-account)', status: 'pending', message: 'Testando...' });
    try {
      const { data, error } = await supabase.functions.invoke('dhrufusion-account', {
        body: {},
      });
      const elapsed = Math.round(performance.now() - t1Start);

      if (error) {
        // Parse the error context if available
        let errorBody: any = null;
        try {
          if (error.context && typeof error.context.json === 'function') {
            errorBody = await error.context.json();
          }
        } catch {}

        setResults(prev => prev.map((r, i) => i === 0 ? {
          ...r,
          status: 'error' as const,
          elapsed,
          httpStatus: errorBody?.status || error.context?.status,
          message: errorBody?.error || error.message,
          requestId: errorBody?.request_id,
          details: {
            error_code: errorBody?.error_code,
            ip_issue: errorBody?.ip_issue,
            dhrufusion_error: errorBody?.dhrufusion_error,
          },
          raw: errorBody || error.message,
        } : r));
      } else {
        setResults(prev => prev.map((r, i) => i === 0 ? {
          ...r,
          status: data?.error ? 'error' as const : 'success' as const,
          elapsed,
          httpStatus: 200,
          message: data?.error || 'Conexão OK',
          requestId: data?.request_id,
          details: {
            error_code: data?.error_code,
            ip_issue: data?.ip_issue,
          },
          raw: data,
        } : r));
      }
    } catch (err: any) {
      const elapsed = Math.round(performance.now() - t1Start);
      setResults(prev => prev.map((r, i) => i === 0 ? {
        ...r,
        status: 'error' as const,
        elapsed,
        message: err.message || 'Erro desconhecido',
        raw: err,
      } : r));
    }

    // Test 2: dhrufusion-sync test action
    const t2Start = performance.now();
    addResult({ label: 'Backend PHP via dhrufusion-sync (test)', status: 'pending', message: 'Testando...' });
    try {
      if (!activeConnection?.id) {
        const elapsed = Math.round(performance.now() - t2Start);
        setResults(prev => prev.map((r, i) => i === prev.length - 1 ? {
          ...r,
          status: 'error' as const,
          elapsed,
          message: 'Nenhuma conexão API ativa encontrada. Configure uma em API & Conexões.',
        } : r));
        setRunning(false);
        return;
      }

      const { data, error } = await supabase.functions.invoke('dhrufusion-sync', {
        body: { action: 'test', connectionId: activeConnection.id },
      });
      const elapsed = Math.round(performance.now() - t2Start);

      if (error) {
        let errorBody: any = null;
        try {
          if (error.context && typeof error.context.json === 'function') {
            errorBody = await error.context.json();
          }
        } catch {}

        setResults(prev => prev.map((r, i) => i === prev.length - 1 ? {
          ...r,
          status: 'error' as const,
          elapsed,
          httpStatus: errorBody?.status || error.context?.status,
          message: errorBody?.error || error.message,
          requestId: errorBody?.request_id,
          details: errorBody,
          raw: errorBody || error.message,
        } : r));
      } else {
        setResults(prev => prev.map((r, i) => i === prev.length - 1 ? {
          ...r,
          status: data?.success ? 'success' as const : 'error' as const,
          elapsed,
          httpStatus: 200,
          message: data?.success ? 'Backend PHP respondeu com sucesso' : (data?.error || 'Falha'),
          requestId: data?.request_id,
          details: data?.success ? { keys: Object.keys(data.data || {}) } : data,
          raw: data,
        } : r));
      }
    } catch (err: any) {
      const elapsed = Math.round(performance.now() - t2Start);
      setResults(prev => prev.map((r, i) => i === prev.length - 1 ? {
        ...r,
        status: 'error' as const,
        elapsed,
        message: err.message || 'Erro desconhecido',
        raw: err,
      } : r));
    }

    setRunning(false);
  };

  const statusIcon = (s: TestResult['status']) => {
    if (s === 'pending') return <Loader2 className="h-4 w-4 animate-spin text-yellow-400" />;
    if (s === 'success') return <CheckCircle className="h-4 w-4 text-emerald-400" />;
    return <XCircle className="h-4 w-4 text-red-400" />;
  };

  const statusBadge = (s: TestResult['status']) => {
    if (s === 'pending') return <Badge variant="outline" className="text-yellow-400 border-yellow-400/30 bg-yellow-400/10">Testando</Badge>;
    if (s === 'success') return <Badge variant="outline" className="text-emerald-400 border-emerald-400/30 bg-emerald-400/10">OK</Badge>;
    return <Badge variant="outline" className="text-red-400 border-red-400/30 bg-red-400/10">Erro</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold md:text-3xl flex items-center gap-2">
            <Activity className="h-7 w-7 text-red-500" />
            Diagnóstico do Backend
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Teste a conexão Edge Function → Backend PHP → DhruFusion
          </p>
        </div>
        <Button onClick={runDiagnostics} disabled={running} className="gap-2">
          {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          {running ? 'Testando...' : 'Executar Diagnóstico'}
        </Button>
      </div>

      {/* Pipeline visual */}
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Server className="h-4 w-4 text-muted-foreground" />
            Pipeline de Conexão
          </CardTitle>
          <CardDescription>
            Frontend → Edge Function → Backend PHP (IP fixo) → DhruFusion API
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 text-xs font-mono flex-wrap">
            <span className="px-2 py-1 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">Frontend</span>
            <Wifi className="h-3 w-3 text-muted-foreground" />
            <span className="px-2 py-1 rounded bg-purple-500/20 text-purple-400 border border-purple-500/30">Edge Function</span>
            <Wifi className="h-3 w-3 text-muted-foreground" />
            <span className="px-2 py-1 rounded bg-orange-500/20 text-orange-400 border border-orange-500/30">Backend PHP</span>
            <Wifi className="h-3 w-3 text-muted-foreground" />
            <span className="px-2 py-1 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">DhruFusion</span>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {results.length > 0 && (
        <div className="space-y-4">
          {results.map((r, i) => (
            <Card key={i} className={`border-border/50 ${r.status === 'error' ? 'border-red-500/30' : r.status === 'success' ? 'border-emerald-500/30' : ''}`}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm flex items-center gap-2">
                    {statusIcon(r.status)}
                    {r.label}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    {r.elapsed && (
                      <Badge variant="outline" className="text-muted-foreground gap-1">
                        <Clock className="h-3 w-3" />
                        {r.elapsed}ms
                      </Badge>
                    )}
                    {r.httpStatus && (
                      <Badge variant="outline" className={r.httpStatus >= 200 && r.httpStatus < 300 ? 'text-emerald-400' : 'text-red-400'}>
                        HTTP {r.httpStatus}
                      </Badge>
                    )}
                    {statusBadge(r.status)}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className={`text-sm ${r.status === 'error' ? 'text-red-400' : 'text-muted-foreground'}`}>
                  {r.message}
                </p>

                {r.requestId && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Request ID:</span>
                    <code className="text-xs bg-muted/50 px-2 py-0.5 rounded font-mono">{r.requestId}</code>
                    <button onClick={() => copy(r.requestId!)} className="text-muted-foreground hover:text-foreground">
                      <Copy className="h-3 w-3" />
                    </button>
                  </div>
                )}

                {r.details && Object.keys(r.details).length > 0 && (
                  <>
                    <Separator className="opacity-30" />
                    <div className="space-y-1">
                      <span className="text-xs font-medium text-muted-foreground">Detalhes:</span>
                      <div className="bg-[#0d1117] rounded-lg p-3 font-mono text-xs overflow-x-auto">
                        {Object.entries(r.details).filter(([, v]) => v !== undefined && v !== null).map(([k, v]) => (
                          <div key={k}>
                            <span className="text-cyan-400">{k}</span>
                            <span className="text-muted-foreground">: </span>
                            <span className="text-emerald-300">{typeof v === 'object' ? JSON.stringify(v) : String(v)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {r.raw && (
                  <>
                    <Separator className="opacity-30" />
                    <details className="text-xs">
                      <summary className="cursor-pointer text-muted-foreground hover:text-foreground">Resposta completa (JSON)</summary>
                      <pre className="bg-[#0d1117] rounded-lg p-3 mt-2 font-mono overflow-x-auto max-h-[300px] overflow-y-auto text-muted-foreground">
                        {JSON.stringify(r.raw, null, 2)}
                      </pre>
                    </details>
                  </>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {results.length === 0 && (
        <Card className="border-dashed border-border/50">
          <CardContent className="py-12 text-center text-muted-foreground">
            <Activity className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">Clique em "Executar Diagnóstico" para testar a conexão</p>
            <p className="text-xs mt-1 opacity-70">Será testado: autenticação, token do backend, e comunicação com a API do fornecedor</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};