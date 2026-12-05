const chunks = [];
for await (const chunk of process.stdin) chunks.push(chunk);
const input = JSON.parse(Buffer.concat(chunks).toString('utf8'));

const email = String(input.email || '').trim().toLowerCase();
const password = String(input.password || '');
const name = String(input.name || '').trim();
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('E-mail inválido');
if (password.length < 12 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
  throw new Error('Senha fora da política mínima');
}
if (name.length < 2 || name.length > 100) throw new Error('Nome inválido');

const internal = input.databaseMode === 'internal';
const base = String(input.supabaseUrl || '').replace(/\/$/, '');
const authUrl = internal ? 'http://auth:9999' : `${base}/auth/v1`;
const restUrl = internal ? 'http://rest:3000' : `${base}/rest/v1`;
const serviceKey = String(input.serviceRoleKey || '');
const anonKey = String(input.anonKey || serviceKey);
if (!serviceKey || (!internal && !base)) throw new Error('Configuração Supabase incompleta');

async function request(url, options = {}) {
  return fetch(url, {
    ...options,
    headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
}

const existing = await request(`${restUrl}/user_roles?role=eq.admin&select=user_id&limit=1`);
if (!existing.ok) throw new Error(`Falha ao verificar administradores: ${existing.status}`);
const admins = await existing.json();
if (admins.length) throw new Error('Já existe um administrador; o instalador não criará outro');

let userId = null;
try {
  const created = await request(`${authUrl}/admin/users`, {
    method: 'POST',
    body: JSON.stringify({ email, password, email_confirm: true, user_metadata: { full_name: name } }),
  });
  if (!created.ok) throw new Error(`Falha ao criar usuário: ${created.status} ${await created.text()}`);
  const user = await created.json();
  userId = user.id;
  if (!userId) throw new Error('Auth não retornou o ID do administrador');

  const promoted = await request(`${restUrl}/user_roles?user_id=eq.${userId}`, {
    method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ role: 'admin' }),
  });
  if (!promoted.ok) throw new Error(`Falha ao promover administrador: ${promoted.status}`);
  const roles = await promoted.json();
  if (!roles.length) {
    const inserted = await request(`${restUrl}/user_roles`, {
      method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ user_id: userId, role: 'admin' }),
    });
    if (!inserted.ok) throw new Error(`Falha ao gravar papel administrativo: ${inserted.status}`);
  }
  console.log(JSON.stringify({ success: true, id: userId, email }));
} catch (error) {
  if (userId) await request(`${authUrl}/admin/users/${userId}`, { method: 'DELETE' }).catch(() => {});
  throw error;
}
