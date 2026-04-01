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

const buildXml = (params: Record<string, string>) => {
  const entries = Object.entries(params).filter(([, v]) => v);
  if (!entries.length) return '';
  const inner = entries.map(([k, v]) => `<${k.toUpperCase()}>${v}</${k.toUpperCase()}>`).join('');
  return `<PARAMETERS>${inner}</PARAMETERS>`;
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

const pick = (obj: Record<string, any>, keys: string[]): string | undefined => {
  for (const k of keys) {
    const v = obj[k];
    if (v !== undefined && v !== null && String(v).trim()) return String(v).trim();
  }
  return undefined;
};

const VALID_ACTIONS = new Set(['placeimeiorder', 'placefileorder', 'getimeiorder', 'getfileorder']);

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

    let body: Record<string, any> = {};
    if (req.method === 'POST') {
      try { const ct = req.headers.get('content-type') || ''; if (ct.includes('application/json')) body = await req.json(); } catch {}
    } else {
      body = Object.fromEntries(new URL(req.url).searchParams.entries());
    }

    const action = (body.action || 'getimeiorder').toLowerCase().trim();
    if (!VALID_ACTIONS.has(action)) return json({ error: `Ação inválida: ${action}` }, 400);

    // Get API credentials - prefer connectionId from body, otherwise use first active connection
    const adminClient = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

    let conn: any = null;
    const connectionId = body.connectionId || body.connection_id;

    if (connectionId) {
      const { data } = await adminClient.from('api_connections').select('*').eq('id', connectionId).single();
      conn = data;
    } else {
      // Fallback: try env vars first, then first active DB connection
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

    const xmlParams: Record<string, string> = {};

    if (action === 'placeimeiorder') {
      const serviceId = pick(body, ['ID', 'id', 'serviceId', 'serviceid']);
      const imei = pick(body, ['IMEI', 'imei']);
      if (!serviceId) return json({ error: 'serviceId é obrigatório' }, 400);
      if (!imei) return json({ error: 'IMEI é obrigatório' }, 400);
      xmlParams.ID = serviceId;
      xmlParams.IMEI = imei;
      for (const [t, s] of [['MODELID',['MODELID','modelId','modelid']],['PROVIDERID',['PROVIDERID','providerId','providerid']],['MEP',['MEP','mep']],['PIN',['PIN','pin']],['KBH',['KBH','kbh']],['PRD',['PRD','prd']],['TYPE',['TYPE','type']],['REFERENCE',['REFERENCE','reference','notes']],['LOCKS',['LOCKS','locks']]] as [string,string[]][]) {
        const v = pick(body, s); if (v) xmlParams[t] = v;
      }
    } else if (action === 'placefileorder') {
      const serviceId = pick(body, ['ID', 'id', 'serviceId', 'serviceid']);
      if (!serviceId) return json({ error: 'serviceId é obrigatório' }, 400);
      xmlParams.ID = serviceId;
      const fn = pick(body, ['FILENAME','fileName','filename']); if (fn) xmlParams.FILENAME = fn;
      const fd = pick(body, ['FILEDATA','fileData','filedata']); if (fd) xmlParams.FILEDATA = fd;
      const rf = pick(body, ['REFERENCE','reference','notes']); if (rf) xmlParams.REFERENCE = rf;
    } else {
      const orderId = pick(body, ['ID', 'id', 'orderId', 'orderid']);
      if (!orderId) return json({ error: 'orderId é obrigatório' }, 400);
      xmlParams.ID = orderId;
    }

    const apiUrl = normalizeUrl(conn.api_url);
    console.log('[dhrufusion-orders]', { action, params: Object.keys(xmlParams) });
    const data = await callDhruApi(apiUrl, conn.username, conn.api_key, action, buildXml(xmlParams));

    if (action === 'placeimeiorder' || action === 'placefileorder') {
      try {
        const orderRef = data?.SUCCESS?.REFERENCEID || data?.SUCCESS?.ID || data?.REFERENCEID || data?.ID || null;
        await adminClient.from('orders').insert({
          user_id: user.id,
          service_name: pick(body, ['serviceName','servicename']) || xmlParams.ID || 'Unknown',
          service_id: xmlParams.ID || null,
          order_type: action === 'placefileorder' ? 'file' : 'imei',
          imei: xmlParams.IMEI || null,
          status: 'pending',
          dhrufusion_order_id: orderRef,
          extra_fields: body,
        });
      } catch (dbErr) { console.error('[dhrufusion-orders] DB error:', dbErr); }
    }

    return json(data);
  } catch (err: any) {
    console.error('[dhrufusion-orders] Error:', err.message);
    if (err.dhrufusion) return json({ error: err.message, dhrufusion_error: true, ip_issue: err.ipIssue }, 502);
    return json({ error: err.message || 'Erro interno' }, 500);
  }
});
