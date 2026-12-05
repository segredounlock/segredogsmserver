import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const url = process.env.PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) throw new Error('Armazenamento externo não configurado');
const headers = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` };
function safeObjectPath(path) {
  if (!path || path.startsWith('/') || path.split('/').includes('..')) throw new Error('Caminho de objeto inválido');
  return path;
}

async function request(path, options = {}) {
  const response = await fetch(`${url.replace(/\/$/, '')}${path}`, { ...options, headers: { ...headers, ...(options.headers || {}) } });
  if (!response.ok) throw new Error(`Armazenamento respondeu ${response.status}: ${await response.text()}`);
  return response;
}

async function listFiles(bucket, prefix = '') {
  const result = [];
  const response = await request(`/storage/v1/object/list/${bucket}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prefix, limit: 1000, offset: 0, sortBy: { column: 'name', order: 'asc' } }),
  });
  for (const item of await response.json()) {
    const path = prefix ? `${prefix}/${item.name}` : item.name;
    if (item.id) result.push(path);
    else result.push(...await listFiles(bucket, path));
  }
  return result;
}

async function exportStorage() {
  const directory = mkdtempSync(join(tmpdir(), 'segredo-storage-'));
  try {
    const buckets = await (await request('/storage/v1/bucket')).json();
    const inventory = [];
    for (const bucket of buckets) {
      const files = await listFiles(bucket.name);
      for (const path of files) {
        safeObjectPath(path);
        const target = join(directory, bucket.name, path);
        mkdirSync(join(target, '..'), { recursive: true });
        const response = await request(`/storage/v1/object/authenticated/${bucket.name}/${path.split('/').map(encodeURIComponent).join('/')}`);
        writeFileSync(target, Buffer.from(await response.arrayBuffer()));
        inventory.push({ bucket: bucket.name, path });
      }
    }
    writeFileSync(join(directory, 'inventory.json'), JSON.stringify(inventory, null, 2));
    const archived = spawnSync('tar', ['-C', directory, '-czf', '-', '.'], { stdio: ['ignore', 'inherit', 'inherit'] });
    if (archived.status !== 0) throw new Error('Falha ao compactar o armazenamento');
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

async function importStorage() {
  const directory = mkdtempSync(join(tmpdir(), 'segredo-restore-'));
  try {
    const chunks = [];
    for await (const chunk of process.stdin) chunks.push(chunk);
    execFileSync('tar', ['-xzf', '-', '-C', directory], { input: Buffer.concat(chunks) });
    const inventory = JSON.parse(readFileSync(join(directory, 'inventory.json'), 'utf8'));
    for (const item of inventory) {
      safeObjectPath(item.path);
      if (!/^[a-zA-Z0-9_-]+$/.test(item.bucket)) throw new Error('Bucket inválido');
      const content = readFileSync(join(directory, item.bucket, item.path));
      const encoded = item.path.split('/').map(encodeURIComponent).join('/');
      await request(`/storage/v1/object/${item.bucket}/${encoded}`, {
        method: 'POST', headers: { 'Content-Type': 'application/octet-stream', 'x-upsert': 'true' }, body: content,
      });
    }
    console.error(`${inventory.length} arquivos restaurados`);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

const action = process.argv[2];
if (action === 'export') await exportStorage();
else if (action === 'import') await importStorage();
else throw new Error('Use export ou import');
