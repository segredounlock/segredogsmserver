import http from 'node:http';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync, openSync, closeSync, unlinkSync, rmSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { totalmem, cpus } from 'node:os';
import { execFileSync } from 'node:child_process';
import dns from 'node:dns/promises';

const ROOT = process.env.HOST_PROJECT_DIR || process.cwd();
const SELFHOST = join(ROOT, 'selfhost');
const ENGINE = join(SELFHOST, 'bin/segredo-gsm');
const STATE = join(SELFHOST, 'state');
const BACKUPS = join(SELFHOST, 'backups');
const INSTALLED_FILE = join(STATE, 'installed.json');
const PORT = Number(process.env.MANAGEMENT_PORT || 3000);
const MAX_JSON = 1024 * 1024;
const MAX_UPLOAD = 20 * 1024 * 1024 * 1024;
let installPromise = null;
const failures = new Map();

mkdirSync(STATE, { recursive: true, mode: 0o700 });
mkdirSync(BACKUPS, { recursive: true, mode: 0o700 });
mkdirSync(join(SELFHOST, 'updates'), { recursive: true, mode: 0o700 });

function installed() { return existsSync(INSTALLED_FILE); }
function safeText(value, max = 500) {
  return String(value || '').replace(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g, '[segredo]').replace(/sk_[A-Za-z0-9]+/g, '[segredo]').slice(0, max);
}
function send(res, status, data, headers = {}) {
  const body = typeof data === 'string' ? data : JSON.stringify(data);
  res.writeHead(status, { 'Content-Type': typeof data === 'string' ? 'text/plain; charset=utf-8' : 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers });
  res.end(body);
}
function errorResponse(res, error, fallbackStatus = 400) {
  send(res, fallbackStatus, { error: safeText(error?.message || error, 800) });
}
async function readJson(req, limit = MAX_JSON) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new Error('Conteúdo maior que o permitido');
    chunks.push(chunk);
  }
  if (!chunks.length) return {};
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
function tokenValid(token) {
  const expected = process.env.INSTALL_TOKEN_HASH || '';
  if (!expected || !token) return false;
  const actual = createHash('sha256').update(String(token)).digest('hex');
  return expected.length === actual.length && timingSafeEqual(Buffer.from(expected), Buffer.from(actual));
}
function requireInstallToken(req, body = {}) {
  if (installed()) throw Object.assign(new Error('O instalador já foi bloqueado após a conclusão'), { status: 403 });
  if (!tokenValid(req.headers['x-install-token'] || body.token)) {
    throw Object.assign(new Error('Token de instalação ausente ou inválido'), { status: 401 });
  }
}
function throttle(req) {
  const key = req.socket.remoteAddress || 'local';
  const now = Date.now();
  const row = failures.get(key) || { count: 0, reset: now + 300000 };
  if (now > row.reset) { row.count = 0; row.reset = now + 300000; }
  if (row.count >= 12) throw Object.assign(new Error('Muitas tentativas. Aguarde alguns minutos.'), { status: 429 });
  row.count += 1;
  failures.set(key, row);
}
function clearThrottle(req) { failures.delete(req.socket.remoteAddress || 'local'); }

async function requireAdmin(req) {
  const authorization = req.headers.authorization || '';
  if (!authorization.startsWith('Bearer ')) throw Object.assign(new Error('Sessão de administrador obrigatória'), { status: 401 });
  const base = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
  const anon = process.env.SUPABASE_ANON_KEY || '';
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!base || !anon || !service) throw Object.assign(new Error('Autorização ainda não configurada'), { status: 503 });
  const response = await fetch(`${base}/auth/v1/user`, { headers: { apikey: anon, Authorization: authorization } });
  if (!response.ok) throw Object.assign(new Error('Sessão inválida ou expirada'), { status: 401 });
  const user = await response.json();
  const roles = await fetch(`${base}/rest/v1/user_roles?user_id=eq.${encodeURIComponent(user.id)}&role=eq.admin&select=user_id&limit=1`, {
    headers: { apikey: service, Authorization: `Bearer ${service}` },
  });
  if (!roles.ok) throw Object.assign(new Error('Não foi possível validar a permissão'), { status: 403 });
  if (!(await roles.json()).length) throw Object.assign(new Error('Acesso exclusivo de administrador'), { status: 403 });
  return { id: user.id, email: user.email };
}

function runEngine(args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn('bash', [ENGINE, ...args], {
      cwd: ROOT,
      env: { ...process.env, HOST_PROJECT_DIR: ROOT, ...(options.env || {}) },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => { child.kill('SIGTERM'); reject(new Error('A operação excedeu o tempo limite')); }, options.timeout || 1800000);
    child.stdout.on('data', chunk => { if (stdout.length < 10000000) stdout += chunk; });
    child.stderr.on('data', chunk => { if (stderr.length < 100000) stderr += chunk; });
    child.on('error', error => { clearTimeout(timer); reject(error); });
    child.on('close', code => {
      clearTimeout(timer);
      if (code === 0) resolve(stdout.trim());
      else reject(new Error(safeText(stderr || stdout || `O motor terminou com código ${code}`, 2000)));
    });
  });
}
function jsonOutput(text) {
  if (!text) return null;
  try { return JSON.parse(text); } catch { return { output: safeText(text, 5000) }; }
}
function validId(id) { return /^[A-Za-z0-9-]+$/.test(id); }
function backupPath(id) {
  if (!validId(id)) throw new Error('Identificador inválido');
  const file = join(BACKUPS, `${id}.sgb`);
  if (!existsSync(file)) throw new Error('Backup não encontrado');
  return file;
}
function recreateManagement() {
  const child = spawn('docker', ['compose', '--env-file', join(SELFHOST, '.env'), '-f', join(SELFHOST, 'docker-compose.yml'), 'up', '-d', '--force-recreate', 'management'], { cwd: ROOT, detached: true, stdio: 'ignore' });
  child.unref();
}
function requirements() {
  let docker = false;
  let diskMb = 0;
  try { execFileSync('docker', ['info'], { stdio: 'ignore' }); docker = true; } catch {}
  try { diskMb = Number(execFileSync('df', ['-Pm', ROOT], { encoding: 'utf8' }).split('\n')[1].trim().split(/\s+/)[3]); } catch {}
  return [
    { id: 'docker', label: 'Docker e permissões', ok: docker },
    { id: 'memory', label: 'Memória recomendada (4 GB)', ok: totalmem() >= 3500 * 1024 * 1024, detail: `${Math.round(totalmem() / 1024 / 1024 / 1024)} GB` },
    { id: 'disk', label: 'Disco livre mínimo (2 GB)', ok: diskMb >= 2048, detail: `${diskMb} MB livres` },
    { id: 'cpu', label: 'Processador', ok: cpus().length >= 2, detail: `${cpus().length} núcleos` },
  ];
}
async function verifyConfiguration(body) {
  const domain = String(body.domain || '');
  const checks = requirements();
  const domainOk = domain === 'localhost' || /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain);
  checks.push({ id: 'domain', label: 'Domínio válido', ok: domainOk });
  if (domainOk && domain !== 'localhost') {
    try { const addresses = await dns.lookup(domain); checks.push({ id: 'dns', label: 'DNS responde', ok: true, detail: addresses.address }); }
    catch { checks.push({ id: 'dns', label: 'DNS ainda não responde', ok: false, detail: 'Aponte o domínio para este servidor antes do HTTPS' }); }
  }
  if (body.databaseMode === 'external') {
    try {
      const response = await fetch(`${String(body.publicSupabaseUrl).replace(/\/$/, '')}/rest/v1/`, { headers: { apikey: String(body.publishableKey || '') }, signal: AbortSignal.timeout(10000) });
      checks.push({ id: 'database', label: 'Banco externo acessível', ok: response.ok });
    } catch { checks.push({ id: 'database', label: 'Banco externo acessível', ok: false }); }
  }
  return checks;
}

async function receiveImport(req) {
  const length = Number(req.headers['content-length'] || 0);
  if (length > MAX_UPLOAD) throw new Error('Arquivo excede 20 GB');
  const temporary = join(SELFHOST, 'updates', `import-${randomBytes(12).toString('hex')}.sgb`);
  const fd = openSync(temporary, 'w', 0o600);
  let size = 0;
  try {
    for await (const chunk of req) {
      size += chunk.length;
      if (size > MAX_UPLOAD) throw new Error('Arquivo excede 20 GB');
      writeFileSync(fd, chunk);
    }
  } finally { closeSync(fd); }
  return { temporary, size };
}

async function handle(req, res) {
  const url = new URL(req.url, 'http://local');
  const path = url.pathname.replace(/\/$/, '') || '/';
  if (req.method === 'GET' && path === '/health') return send(res, 200, { ok: true, installed: installed() });
  if (req.method === 'GET' && path === '/install/status') return send(res, 200, { installed: installed(), version: readFileSync(join(SELFHOST, 'VERSION'), 'utf8').trim() });

  if (path.startsWith('/install/')) {
    if (req.method !== 'GET') throttle(req);
    if (req.method === 'POST' && path === '/install/import') {
      requireInstallToken(req);
      clearThrottle(req);
      const { temporary } = await receiveImport(req);
      try { return send(res, 201, jsonOutput(await runEngine(['import', temporary]))); }
      finally { rmSync(temporary, { force: true }); }
    }
    const body = req.method === 'POST' ? await readJson(req) : {};
    requireInstallToken(req        , body);
    clearThrottle(req);
    if (req.method === 'GET' && path === '/install/requirements') return send(res, 200, { checks: requirements() });
    if (req.method === 'POST' && path === '/install/verify') return send(res, 200, { checks: await verifyConfiguration(body) });
    if (req.method === 'POST' && path === '/install') {
      if (installPromise) return send(res, 409, { error: 'Já existe uma instalação em andamento' });
      const config = {
        domain: String(body.domain || ''), databaseMode: body.databaseMode,
        publicSupabaseUrl: String(body.publicSupabaseUrl || ''), publishableKey: String(body.publishableKey || ''), serviceRoleKey: String(body.serviceRoleKey || ''),
        adminName: String(body.adminName || ''), adminEmail: String(body.adminEmail || ''), adminPassword: String(body.adminPassword || ''),
        installMode: body.installMode === 'restore' ? 'restore' : 'clean', restoreFile: '',
        backupPassphrase: String(body.backupPassphrase || ''), externalDatabaseUrl: String(body.externalDatabaseUrl || ''),
        updateRepository: String(body.updateRepository || ''), integrations: body.integrations || {},
      };
      if (config.installMode === 'restore') config.restoreFile = backupPath(String(body.backupId || ''));
      const configFile = join(STATE, 'install-request.json');
      writeFileSync(configFile, JSON.stringify(config), { mode: 0o600 });
      installPromise = runEngine(['install', '--config', configFile, '--from-web'], { timeout: 3600000 });
      try {
        await installPromise;
        send(res, 200, { success: true, loginUrl: '/login' });
        setTimeout(recreateManagement, 1500);
      } finally {
        installPromise = null;
        rmSync(configFile, { force: true });
      }
      return;
    }
    return send(res, 404, { error: 'Operação de instalação não encontrada' });
  }

  await requireAdmin(req);
  if (req.method === 'GET' && path === '/backups') return send(res, 200, jsonOutput(await runEngine(['backups'])) || []);
  if (req.method === 'POST' && path === '/backups') {
    const body = await readJson(req);
    if (!['full', 'database', 'files'].includes(body.scope)) return send(res, 400, { error: 'Tipo de backup inválido' });
    if (body.passphrase && String(body.passphrase).length < 12) return send(res, 400, { error: 'A senha precisa ter pelo menos 12 caracteres' });
    const output = await runEngine(['backup', '--scope', body.scope], { env: body.passphrase ? { BACKUP_PASSPHRASE: String(body.passphrase) } : {} });
    return send(res, 201, jsonOutput(output));
  }
  if (req.method === 'POST' && path === '/backups/import') {
    const { temporary } = await receiveImport(req);
    try { return send(res, 201, jsonOutput(await runEngine(['import', temporary]))); }
    finally { rmSync(temporary, { force: true }); }
  }
  const match = path.match(/^\/backups\/([A-Za-z0-9-]+)(?:\/(download|check|restore))?$/);
  if (match) {
    const id = match[1];
    const action = match[2];
    const file = backupPath(id);
    if (req.method === 'GET' && action === 'download') {
      res.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Length': statSync(file).size, 'Content-Disposition': `attachment; filename="segredo-gsm-${id}.sgb"`, 'Cache-Control': 'no-store' });
      return createReadStream(file).pipe(res);
    }
    if (req.method === 'POST' && (action === 'check' || action === 'restore')) {
      const body = await readJson(req);
      if (action === 'restore' && body.confirmation !== 'RESTAURAR') return send(res, 400, { error: 'Confirmação RESTAURAR obrigatória' });
      const args = ['restore', '--file', id, ...(action === 'check' ? ['--check'] : ['--yes'])];
      const output = await runEngine(args, { env: body.passphrase ? { BACKUP_PASSPHRASE: String(body.passphrase) } : {}, timeout: 3600000 });
      return send(res, 200, jsonOutput(output) || { success: true });
    }
  }
  if (req.method === 'GET' && path === '/schedule') {
    const file = join(STATE, 'schedule.json');
    return send(res, 200, existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { frequency: 'disabled', retention: 7 });
  }
  if (req.method === 'POST' && path === '/schedule') {
    const body = await readJson(req);
    return send(res, 200, jsonOutput(await runEngine(['schedule', String(body.frequency), String(body.retention || 7)])));
  }
  if (req.method === 'GET' && path === '/system/health') return send(res, 200, jsonOutput(await runEngine(['health'])));
  if (req.method === 'POST' && path === '/system/restart') { await runEngine(['restart']); return send(res, 200, { success: true }); }
  if (req.method === 'GET' && path === '/system/logs') return send(res, 200, { logs: safeText(await runEngine(['logs', '100']), 20000) });
  if (req.method === 'GET' && path === '/updates/check') return send(res, 200, jsonOutput(await runEngine(['update', '--check'])));
  if (req.method === 'POST' && path === '/updates') return send(res, 200, { output: safeText(await runEngine(['update', '--yes'], { timeout: 3600000 }), 10000) });
  if (req.method === 'GET' && path === '/config') return send(res, 200, { updateRepository: process.env.UPDATE_REPOSITORY || '', installed: true });
  if (req.method === 'POST' && path === '/config') {
    const body = await readJson(req);
    const repository = String(body.updateRepository || '');
    if (repository && !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repository)) return send(res, 400, { error: 'Repositório inválido' });
    await runEngine(['config', '--set', 'UPDATE_REPOSITORY', repository]);
    return send(res, 200, { success: true });
  }
  return send(res, 404, { error: 'Operação não encontrada' });
}

const server = http.createServer(async (req, res) => {
  try { await handle(req, res); }
  catch (error) { errorResponse(res, error, error?.status || 400); }
});
server.requestTimeout = 3600000;
server.headersTimeout = 65000;
server.listen(PORT, '0.0.0.0', () => console.log(`Gerenciamento Segredo GSM ativo na porta ${PORT}`));

async function schedulerTick() {
  const file = join(STATE, 'schedule.json');
  if (!installed() || !existsSync(file)) return;
  try {
    const schedule = JSON.parse(readFileSync(file, 'utf8'));
    if (schedule.frequency === 'disabled') return;
    const lastFile = join(STATE, 'last-backup');
    const last = existsSync(lastFile) ? Number(readFileSync(lastFile, 'utf8')) : 0;
    const interval = { hourly: 3600000, daily: 86400000, weekly: 604800000 }[schedule.frequency];
    if (!interval || Date.now() - last < interval) return;
    await runEngine(['backup', '--scope', 'full', '--automatic']);
    writeFileSync(lastFile, String(Date.now()), { mode: 0o600 });
    const retention = Number(schedule.retention || 7);
    const cutoff = Date.now() - retention * 86400000;
    for (const row of jsonOutput(await runEngine(['backups'])) || []) {
      if (row.automatic && Date.parse(row.createdAt) < cutoff) {
        for (const suffix of ['.sgb', '.sgb.sha256', '.json']) rmSync(join(BACKUPS, `${row.id}${suffix}`), { force: true });
      }
    }
  } catch (error) { console.error('Backup automático não concluído:', safeText(error?.message)); }
}
setInterval(schedulerTick, 60000).unref();
