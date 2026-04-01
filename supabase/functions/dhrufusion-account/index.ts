import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

const normalizeUrl = (raw: string) => {
  let base = raw.trim().replace(/\/+$/, '');
  if (!/^https?:\/\//i.test(base)) base = `https://${base}`;
  return base.endsWith('/api/index.php') ? base : `${base}/api/index.php`;
};

const callDhruApi = async (apiUrl: string, username: string, apiKey: string, action: string, xml = '') => {
  const form = new FormData();
  form.append('username', username);
  form.append('apiaccesskey', apiKey);
  form.append('action', action);
  form.append('requestformat', 'JSON');
  form.append('parameters', xml);
  const res = await fetch(apiUrl, { method: 'POST', body: form });
  const text = await res.text();
  let data: any;
  try { data = JSON.parse(text); } catch { throw new Error(`Resposta inválida (status ${res.status})`); }
  if (data?.ERROR && Array.isArray(data.ERROR)) {
    const msg = data.ERROR[0]?.MESSAGE || 'Erro desconhecido';
    const lower = msg.toLowerCase();
    throw Object.assign(new Error(msg), { dhrufusion: true, ipIssue: lower.includes('authentication') || lower.includes('ip') || lower.includes('not authorized') });
  }
  return data;
};

/**
 * Busca accountinfo de uma conexão específica ou da primeira ativa.
 * POST body: { connectionId?: string }
 */
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return json({ error: 'Unauthorized' }, 401);

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } },
    );
    const { data: { user }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !user) return json({ error: 'Unauthorized' }, 401);

    const { data: role } = await supabase.from('user_roles').select('role').eq('user_id', user.id).eq('role', 'admin').maybeSingle();
    if (!role) return json({ error: 'Forbidden' }, 403);

    let body: Record<string, any> = {};
    try { if (req.method === 'POST') body = await req.json(); } catch {}

    const adminClient = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    let conn: any = null;

    if (body.connectionId) {
      const { data } = await adminClient.from('api_connections').select('*').eq('id', body.connectionId).single();
      conn = data;
    } else {
      // Fallback: env vars then first active DB connection
      const envUrl = Deno.env.get('DHRUFUSION_API_URL');
      const envUser = Deno.env.get('DHRUFUSION_USERNAME');
      const envKey = Deno.env.get('DHRUFUSION_API_KEY');
      if (envUrl && envUser && envKey) {
        conn = { api_url: envUrl, username: envUser, api_key: envKey };
      } else {
        const { data } = await adminClient.from('api_connections').select('*').eq('is_active', true).limit(1).single();
        conn = data;
      }
    }

    if (!conn) return json({ error: 'Nenhuma conexão API configurada' }, 500);

    const apiUrl = normalizeUrl(conn.api_url);
    console.log('[dhrufusion-account] Calling:', apiUrl);
    const data = await callDhruApi(apiUrl, conn.username, conn.api_key, 'accountinfo');
    return json(data);
  } catch (err: any) {
    console.error('[dhrufusion-account] Error:', err.message);
    if (err.dhrufusion) return json({ error: err.message, dhrufusion_error: true, ip_issue: err.ipIssue }, 502);
    return json({ error: err.message || 'Erro interno' }, 500);
  }
});
