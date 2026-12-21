import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Badge } from '@/shared/components/ui/badge';
import { CheckCircle2, XCircle, Loader2, ShieldCheck, Lock, Server } from 'lucide-react';
import { selfhostRequest, type Check } from '../lib/api';

const STEPS = [
  'Requisitos', 'Domínio e HTTPS', 'Banco de dados', 'Armazenamento', 'Integrações',
  'Tipo de instalação', 'Administrador', 'Teste dos serviços', 'Finalização',
];

const INTEGRATIONS = [
  ['DHRUFUSION_API_URL', 'URL da API DhruFusion', false],
  ['DHRUFUSION_USERNAME', 'Usuário DhruFusion', false],
  ['DHRUFUSION_API_KEY', 'Chave DhruFusion', true],
  ['PROVIDER_BACKEND_TOKEN', 'Token do backend do fornecedor', true],
  ['ELEVENLABS_API_KEY', 'Chave ElevenLabs', true],
  ['ELEVENLABS_AGENT_ID', 'Agente ElevenLabs', false],
  ['AI_GATEWAY_URL', 'Endereço do serviço de IA', false],
  ['AI_API_KEY', 'Chave do serviço de IA', true],
  ['AI_MODEL', 'Modelo de IA', false],
  ['SMTP_HOST', 'Servidor de e-mail', false],
  ['SMTP_USER', 'Usuário de e-mail', false],
  ['SMTP_PASS', 'Senha de e-mail', true],
  ['SMTP_FROM', 'Remetente', false],
] as const;

const CheckList = ({ checks }: { checks: Check[] }) => (
  <ul className="space-y-2">
    {checks.map((c) => (
      <li key={c.id} className="flex items-center justify-between rounded-lg border border-border p-3 text-sm">
        <span className="flex items-center gap-2">
          {c.ok ? <CheckCircle2 className="h-4 w-4 text-success" /> : <XCircle className="h-4 w-4 text-destructive" />}
          {c.label}
        </span>
        {c.detail && <span className="text-xs text-muted-foreground">{c.detail}</span>}
      </li>
    ))}
  </ul>
);

const Install = () => {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [status, setStatus] = useState<{ installed: boolean; version: string } | null>(null);
  const [step, setStep] = useState(0);
  const [checks, setChecks] = useState<Check[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [form, setForm] = useState({
    domain: '', databaseMode: 'internal', publicSupabaseUrl: '', publishableKey: '', serviceRoleKey: '',
    externalDatabaseUrl: '', installMode: 'clean', backupId: '', backupPassphrase: '',
    adminName: '', adminEmail: '', adminPassword: '', updateRepository: 'segredounlock/segredogsmserver',
  });
  const [integrations, setIntegrations] = useState<Record<string, string>>({});
  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    selfhostRequest<{ installed: boolean; version: string }>('/install/status')
      .then(setStatus).catch(() => setStatus({ installed: false, version: '?' }));
  }, []);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setError('');
    try { await fn(); } catch (e) { setError(e instanceof Error ? e.message : String(e)); }
    setBusy(false);
  };

  const loadRequirements = () => run(async () => {
    const r = await selfhostRequest<{ checks: Check[] }>('/install/requirements', { token });
    setChecks(r.checks);
  });
  const verify = () => run(async () => {
    const r = await selfhostRequest<{ checks: Check[] }>('/install/verify', { method: 'POST', token, body: form });
    setChecks(r.checks);
  });
  const importBackup = (file: File) => run(async () => {
    const r = await selfhostRequest<{ id: string }>('/install/import', { method: 'POST', token, raw: file });
    set('backupId', r.id);
  });
  const install = () => run(async () => {
    await selfhostRequest('/install', { method: 'POST', token, body: { ...form, integrations } });
    setDone(true);
  });

  const passwordOk = useMemo(() => {
    const p = form.adminPassword;
    return p.length >= 12 && /[A-Z]/.test(p) && /[a-z]/.test(p) && /\d/.test(p);
  }, [form.adminPassword]);

  const canNext = (() => {
    if (step === 0) return checks.length > 0 && checks.every((c) => c.ok);
    if (step === 1) return /^[a-z0-9.-]+$/i.test(form.domain);
    if (step === 2) return form.databaseMode === 'internal' || (!!form.publicSupabaseUrl && !!form.publishableKey && !!form.serviceRoleKey);
    if (step === 5) return form.installMode === 'clean' || !!form.backupId;
    if (step === 6) return form.installMode === 'restore' || (form.adminName.trim().length >= 2 && /\S+@\S+\.\S+/.test(form.adminEmail) && passwordOk);
    return true;
  })();

  const shell = (children: React.ReactNode) => (
    <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl border-0 shadow-lg">{children}</Card>
    </div>
  );

  if (!status) return shell(<CardContent className="p-10 flex justify-center"><Loader2 className="h-6 w-6 animate-spin" /></CardContent>);
  if (status.installed) return shell(
    <CardHeader className="text-center">
      <Lock className="h-10 w-10 mx-auto text-primary mb-2" />
      <CardTitle className="font-heading">Instalação concluída</CardTitle>
      <CardDescription>O instalador foi bloqueado. Acesse o painel pelo login.</CardDescription>
      <Button className="mt-4" onClick={() => (window.location.href = '/login')}>Ir para o login</Button>
    </CardHeader>,
  );
  if (!token) return shell(
    <CardHeader className="text-center">
      <ShieldCheck className="h-10 w-10 mx-auto text-primary mb-2" />
      <CardTitle className="font-heading">Token de instalação necessário</CardTitle>
      <CardDescription>Abra o endereço exibido pelo comando <code>bash install.sh</code> no servidor.</CardDescription>
    </CardHeader>,
  );
  if (done) return shell(
    <CardHeader className="text-center">
      <CheckCircle2 className="h-10 w-10 mx-auto text-success mb-2" />
      <CardTitle className="font-heading">Tudo pronto!</CardTitle>
      <CardDescription>O sistema foi instalado e o instalador foi bloqueado.</CardDescription>
      <Button className="mt-4" onClick={() => (window.location.href = '/login')}>Acessar o painel</Button>
    </CardHeader>,
  );

  return shell(
    <>
      <CardHeader>
        <div className="flex items-center gap-2 text-primary"><Server className="h-5 w-5" /><span className="text-xs uppercase tracking-widest">Segredo GSM Server · v{status.version}</span></div>
        <CardTitle className="font-heading text-2xl">Instalador</CardTitle>
        <CardDescription>Etapa {step + 1} de {STEPS.length}: {STEPS[step]}</CardDescription>
        <div className="flex gap-1 pt-2">{STEPS.map((s, i) => <div key={s} className={`h-1 flex-1 rounded-full ${i <= step ? 'bg-primary' : 'bg-muted'}`} />)}</div>
      </CardHeader>
      <CardContent className="space-y-4">
        {step === 0 && (<>
          <Button variant="outline" onClick={loadRequirements} disabled={busy}>Verificar servidor</Button>
          <CheckList checks={checks} />
        </>)}
        {step === 1 && (<div className="space-y-2">
          <Label htmlFor="domain">Domínio</Label>
          <Input id="domain" placeholder="painel.seudominio.com" value={form.domain} onChange={(e) => set('domain', e.target.value.trim().toLowerCase())} />
          <p className="text-xs text-muted-foreground">Aponte o DNS para este servidor. O certificado HTTPS é emitido automaticamente. Use "localhost" para testes.</p>
        </div>)}
        {step === 2 && (<div className="space-y-3">
          <div className="flex gap-2">
            <Button variant={form.databaseMode === 'internal' ? 'default' : 'outline'} onClick={() => set('databaseMode', 'internal')}>Banco neste servidor</Button>
            <Button variant={form.databaseMode === 'external' ? 'default' : 'outline'} onClick={() => set('databaseMode', 'external')}>Supabase externo</Button>
          </div>
          {form.databaseMode === 'external' && (<>
            <Label htmlFor="sburl">Endereço do Supabase</Label>
            <Input id="sburl" value={form.publicSupabaseUrl} onChange={(e) => set('publicSupabaseUrl', e.target.value)} />
            <Label htmlFor="sbpub">Chave pública</Label>
            <Input id="sbpub" value={form.publishableKey} onChange={(e) => set('publishableKey', e.target.value)} />
            <Label htmlFor="sbsrv">Chave de serviço</Label>
            <Input id="sbsrv" type="password" value={form.serviceRoleKey} onChange={(e) => set('serviceRoleKey', e.target.value)} />
            <Label htmlFor="sbdb">Conexão PostgreSQL para backups</Label>
            <Input id="sbdb" type="password" value={form.externalDatabaseUrl} onChange={(e) => set('externalDatabaseUrl', e.target.value)} />
          </>)}
        </div>)}
        {step === 3 && (<>
          <p className="text-sm text-muted-foreground">Os arquivos (avatares e banners) ficam em um volume persistente {form.databaseMode === 'internal' ? 'neste servidor' : 'no Supabase externo'}.</p>
          <Button variant="outline" onClick={verify} disabled={busy}>Testar domínio, disco e banco</Button>
          <CheckList checks={checks} />
        </>)}
        {step === 4 && (<div className="grid gap-3 sm:grid-cols-2">
          {INTEGRATIONS.map(([key, label, secret]) => (
            <div key={key} className="space-y-1">
              <Label htmlFor={key}>{label}</Label>
              <Input id={key} type={secret ? 'password' : 'text'} value={integrations[key] || ''} onChange={(e) => setIntegrations((s) => ({ ...s, [key]: e.target.value }))} />
            </div>
          ))}
          <div className="space-y-1 sm:col-span-2">
            <Label htmlFor="repo">Repositório GitHub para atualizações (opcional)</Label>
            <Input id="repo" placeholder="dono/repositorio" value={form.updateRepository} onChange={(e) => set('updateRepository', e.target.value)} />
          </div>
        </div>)}
        {step === 5 && (<div className="space-y-3">
          <div className="flex gap-2">
            <Button variant={form.installMode === 'clean' ? 'default' : 'outline'} onClick={() => set('installMode', 'clean')}>Instalação limpa</Button>
            <Button variant={form.installMode === 'restore' ? 'default' : 'outline'} onClick={() => set('installMode', 'restore')}>Restaurar backup</Button>
          </div>
          {form.installMode === 'restore' && (<>
            <Label htmlFor="bkfile">Arquivo de backup (.sgb)</Label>
            <Input id="bkfile" type="file" accept=".sgb" onChange={(e) => e.target.files?.[0] && importBackup(e.target.files[0])} />
            {form.backupId && <Badge variant="secondary">Backup recebido: {form.backupId}</Badge>}
            <Label htmlFor="bkpass">Senha do backup</Label>
            <Input id="bkpass" type="password" value={form.backupPassphrase} onChange={(e) => set('backupPassphrase', e.target.value)} />
          </>)}
        </div>)}
        {step === 6 && (form.installMode === 'restore'
          ? <p className="text-sm text-muted-foreground">Os administradores serão restaurados do backup. Nenhuma conta nova será criada.</p>
          : (<div className="space-y-2">
            <Label htmlFor="an">Nome</Label>
            <Input id="an" value={form.adminName} onChange={(e) => set('adminName', e.target.value)} />
            <Label htmlFor="ae">E-mail</Label>
            <Input id="ae" type="email" value={form.adminEmail} onChange={(e) => set('adminEmail', e.target.value)} />
            <Label htmlFor="ap">Senha</Label>
            <Input id="ap" type="password" value={form.adminPassword} onChange={(e) => set('adminPassword', e.target.value)} />
            <p className={`text-xs ${passwordOk ? 'text-success' : 'text-muted-foreground'}`}>Mínimo de 12 caracteres, com maiúscula, minúscula e número.</p>
          </div>))}
        {step === 7 && (<>
          <Button variant="outline" onClick={verify} disabled={busy}>Testar serviços</Button>
          <CheckList checks={checks} />
        </>)}
        {step === 8 && (<div className="space-y-2 text-sm">
          <p>Domínio: <strong>{form.domain}</strong></p>
          <p>Banco: <strong>{form.databaseMode === 'internal' ? 'neste servidor' : 'externo'}</strong></p>
          <p>Modo: <strong>{form.installMode === 'clean' ? 'instalação limpa' : 'restauração de backup'}</strong></p>
          <Button className="w-full mt-2" onClick={install} disabled={busy}>
            {busy ? <><Loader2 className="h-4 w-4 animate-spin mr-2" />Instalando (pode levar alguns minutos)...</> : 'Instalar agora'}
          </Button>
        </div>)}

        {error && <p className="text-sm text-destructive">{error}</p>}
        <div className="flex justify-between pt-2">
          <Button variant="ghost" onClick={() => { setStep((s) => s - 1); setChecks([]); }} disabled={step === 0 || busy}>Voltar</Button>
          {step < STEPS.length - 1 && (
            <Button onClick={() => { setStep((s) => s + 1); setChecks([]); }} disabled={!canNext || busy}>Continuar</Button>
          )}
        </div>
      </CardContent>
    </>,
  );
};

export default Install;
