import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Badge } from '@/shared/components/ui/badge';
import { Archive, Download, Loader2, RotateCcw, ShieldCheck, Upload, RefreshCw, CloudOff } from 'lucide-react';
import { toast } from 'sonner';
import { downloadBackup, isSelfHosted, selfhostRequest, type BackupRow } from '../lib/api';
import { downloadCurrentData } from '../lib/data-export';

const SCOPES = { full: 'Completo', database: 'Somente banco', files: 'Somente arquivos' } as const;
const formatBytes = (b: number) => (b > 1e9 ? `${(b / 1e9).toFixed(2)} GB` : `${(b / 1e6).toFixed(1)} MB`);

export const AdminBackups = () => {
  const [backups, setBackups] = useState<BackupRow[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [passphrase, setPassphrase] = useState('');
  const [schedule, setSchedule] = useState({ frequency: 'disabled', retention: 7 });
  const [update, setUpdate] = useState<{ current: string; latest: string; updateAvailable: boolean } | null>(null);
  const [repo, setRepo] = useState('');
  const [exportProgress, setExportProgress] = useState('');

  const refresh = async () => {
    try {
      setBackups(await selfhostRequest<BackupRow[]>('/backups', { admin: true }) || []);
      setSchedule(await selfhostRequest('/schedule', { admin: true }));
      const cfg = await selfhostRequest<{ updateRepository: string }>('/config', { admin: true });
      setRepo(cfg.updateRepository);
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Falha ao carregar'); }
  };
  useEffect(() => { if (isSelfHosted()) refresh(); }, []);

  const act = async (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    try { await fn(); } catch (e) { toast.error(e instanceof Error ? e.message : String(e)); }
    setBusy(null);
  };

  const dataExportCard = (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading">Baixar dados atuais</CardTitle>
        <CardDescription>Clientes, pedidos, serviços, saldos e transações em um único arquivo JSON.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button className="w-full sm:w-auto" disabled={!!busy} onClick={() => act('json', async () => {
          try {
            const total = await downloadCurrentData(setExportProgress);
            toast.success(`Download iniciado: ${total} registros exportados.`);
          } finally { setExportProgress(''); }
        })}>
          {busy === 'json' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
          {busy === 'json' ? 'Preparando arquivo…' : 'Baixar Dados Atuais (JSON)'}
        </Button>
        {exportProgress && <p role="status" className="text-sm text-muted-foreground">{exportProgress}</p>}
        <p className="text-sm text-muted-foreground">Não inclui senhas, chaves ou fotos e vídeos; somente seus endereços quando presentes nos registros. Não substitui um backup completo para restauração. Os dados são lidos em sequência.</p>
        <p className="text-sm text-muted-foreground">O arquivo contém dados pessoais e financeiros. Guarde-o em local seguro.</p>
      </CardContent>
    </Card>
  );

  if (!isSelfHosted()) {
    return (
      <div className="space-y-6">
      {dataExportCard}
      <Card>
        <CardHeader>
          <CloudOff className="h-8 w-8 text-muted-foreground" />
          <CardTitle className="font-heading">Central de Backup</CardTitle>
          <CardDescription>
            O backup completo para restauração está disponível na instalação independente. Aqui, use o botão acima para baixar os registros atuais.
            Para instalar no seu servidor, execute <code>bash install.sh</code> (veja docs/portabilidade/README.md).
          </CardDescription>
        </CardHeader>
      </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Backup e Restauração</h1>
        <p className="text-sm text-muted-foreground">Backups criptografados com verificação de integridade SHA-256.</p>
      </div>

      {dataExportCard}

      <Card>
        <CardHeader><CardTitle className="font-heading text-lg flex items-center gap-2"><Archive className="h-5 w-5" />Novo backup</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <Label htmlFor="pp">Senha de criptografia (opcional, mínimo 12 caracteres)</Label>
          <Input id="pp" type="password" value={passphrase} onChange={(e) => setPassphrase(e.target.value)} placeholder="Vazio usa a chave protegida do servidor" />
          <div className="flex flex-wrap gap-2">
            {(Object.keys(SCOPES) as Array<keyof typeof SCOPES>).map((scope) => (
              <Button key={scope} disabled={!!busy} onClick={() => act(scope, async () => {
                await selfhostRequest('/backups', { method: 'POST', admin: true, body: { scope, passphrase: passphrase || undefined } });
                toast.success('Backup criado'); await refresh();
              })}>
                {busy === scope && <Loader2 className="h-4 w-4 animate-spin mr-2" />}{SCOPES[scope]}
              </Button>
            ))}
            <Label className="inline-flex items-center gap-2 cursor-pointer rounded-md border border-border px-3 py-2 text-sm">
              <Upload className="h-4 w-4" />Importar backup
              <input type="file" accept=".sgb" className="hidden" onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) act('import', async () => { await selfhostRequest('/backups/import', { method: 'POST', admin: true, raw: f }); toast.success('Backup importado'); await refresh(); });
              }} />
            </Label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="font-heading text-lg">Backup automático</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap items-end gap-3">
          <div className="space-y-1">
            <Label htmlFor="freq">Frequência</Label>
            <select id="freq" className="h-10 rounded-md border border-input bg-background px-3 text-sm" value={schedule.frequency} onChange={(e) => setSchedule((s) => ({ ...s, frequency: e.target.value }))}>
              <option value="disabled">Desativado</option><option value="hourly">A cada hora</option><option value="daily">Diário</option><option value="weekly">Semanal</option>
            </select>
          </div>
          <div className="space-y-1">
            <Label htmlFor="ret">Manter por (dias)</Label>
            <Input id="ret" type="number" min={1} max={365} className="w-28" value={schedule.retention} onChange={(e) => setSchedule((s) => ({ ...s, retention: Number(e.target.value) }))} />
          </div>
          <Button variant="outline" disabled={!!busy} onClick={() => act('schedule', async () => { await selfhostRequest('/schedule', { method: 'POST', admin: true, body: schedule }); toast.success('Agendamento salvo'); })}>Salvar</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="font-heading text-lg">Histórico</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {backups.length === 0 && <p className="text-sm text-muted-foreground">Nenhum backup ainda.</p>}
          {backups.map((b) => (
            <div key={b.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3">
              <div className="min-w-0">
                <p className="text-sm font-medium">{new Date(b.createdAt).toLocaleString('pt-BR')} · {SCOPES[b.scope as keyof typeof SCOPES] || 'Importado'}</p>
                <p className="text-xs text-muted-foreground font-mono truncate">SHA-256 {b.sha256.slice(0, 16)}… · {formatBytes(b.bytes)} · v{b.appVersion}</p>
                <div className="flex gap-1 mt-1">{b.automatic && <Badge variant="secondary">Automático</Badge>}{b.imported && <Badge variant="secondary">Importado</Badge>}</div>
              </div>
              <div className="flex gap-1">
                <Button size="sm" variant="outline" disabled={!!busy} onClick={() => act(`d${b.id}`, () => downloadBackup(b.id))}><Download className="h-4 w-4" /></Button>
                <Button size="sm" variant="outline" disabled={!!busy} title="Verificar compatibilidade" onClick={() => act(`c${b.id}`, async () => {
                  await selfhostRequest(`/backups/${b.id}/check`, { method: 'POST', admin: true, body: { passphrase: passphrase || undefined } });
                  toast.success('Backup íntegro e compatível');
                })}><ShieldCheck className="h-4 w-4" /></Button>
                <Button size="sm" variant="destructive" disabled={!!busy} title="Restaurar" onClick={() => {
                  const c = window.prompt('Isso substitui os dados atuais (um backup de segurança é criado antes). Digite RESTAURAR para confirmar:');
                  if (c === 'RESTAURAR') act(`r${b.id}`, async () => {
                    await selfhostRequest(`/backups/${b.id}/restore`, { method: 'POST', admin: true, body: { confirmation: c, passphrase: passphrase || undefined } });
                    toast.success('Restauração concluída');
                  });
                }}>{busy === `r${b.id}` ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCcw className="h-4 w-4" />}</Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="font-heading text-lg flex items-center gap-2"><RefreshCw className="h-5 w-5" />Atualizações</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2 items-end">
            <div className="flex-1 space-y-1">
              <Label htmlFor="repo">Repositório GitHub</Label>
              <Input id="repo" placeholder="dono/repositorio" value={repo} onChange={(e) => setRepo(e.target.value)} />
            </div>
            <Button variant="outline" disabled={!!busy} onClick={() => act('repo', async () => { await selfhostRequest('/config', { method: 'POST', admin: true, body: { updateRepository: repo } }); toast.success('Repositório salvo'); })}>Salvar</Button>
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <Button variant="outline" disabled={!!busy || !repo} onClick={() => act('check', async () => setUpdate(await selfhostRequest('/updates/check', { admin: true })))}>Verificar versão</Button>
            {update && <span className="text-sm">Atual {update.current} · Disponível {update.latest}</span>}
            {update?.updateAvailable && (
              <Button disabled={!!busy} onClick={() => window.confirm('Atualizar agora? Um backup completo é feito antes e há reversão automática em caso de falha.') && act('update', async () => {
                await selfhostRequest('/updates', { method: 'POST', admin: true }); toast.success('Sistema atualizado');
              })}>{busy === 'update' && <Loader2 className="h-4 w-4 animate-spin mr-2" />}Atualizar</Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
