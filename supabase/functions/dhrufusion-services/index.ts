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

/**
 * Monta XML de parâmetros no formato DhruFusion.
 * PHP: $request->appendChild($this->xmlData->createElement($key, $val))
 */
const buildXml = (params: Record<string, string>) => {
  const entries = Object.entries(params).filter(([, v]) => v);
  if (!entries.length) return '';
  const inner = entries.map(([k, v]) => `<${k.toUpperCase()}>${v}</${k.toUpperCase()}>`).join('');
  return `<PARAMETERS>${inner}</PARAMETERS>`;
};

/**
 * Ações suportadas (baseadas nos PHPs de referência):
 *   imeiservicelist      — get_imeiservice_list.php
 *   fileservicelist      — get_fileservice_list.php
 *   getimeiservicedetails — get_single_imei_service_details.php (param: ID)
 *   modellist            — get_model_list.php (param: ID = SERVICEID)
 *   providerlist         — get_provider_list.php (param: ID = SERVICEID)
 *   meplist              — get_mep_list.php (sem parâmetro)
 */
const VALID_ACTIONS = new Set([
  'imeiservicelist',
  'fileservicelist',
  'getimeiservicedetails',
  'modellist',
  'providerlist',
  'meplist',
]);

const normalizeAction = (raw?: string): string => {
  const v = (raw || 'imeiservicelist').toLowerCase().trim();
  // Aceita com ou sem prefixo "get"
  if (v === 'getimeiservicelist') return 'imeiservicelist';
  if (v === 'getfileservicelist') return 'fileservicelist';
  if (v === 'imeiservicedetails') return 'getimeiservicedetails';
  return v;
};

const callDhruApi = async (
  apiUrl: string,
  username: string,
  apiKey: string,
  action: string,
  parametersXml = '',
) => {
  const form = new FormData();
  form.append('username', username);
  form.append('apiaccesskey', apiKey);
  form.append('action', action);
  form.append('requestformat', 'JSON');
  form.append('parameters', parametersXml);

  const res = await fetch(apiUrl, { method: 'POST', body: form });
  const text = await res.text();

  let data: any;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`DhruFusion retornou resposta inválida (status ${res.status}).`);
  }

  if (data?.ERROR && Array.isArray(data.ERROR)) {
    const msg = data.ERROR[0]?.MESSAGE || 'Erro desconhecido do DhruFusion';
    const lower = msg.toLowerCase();
    const isIp = lower.includes('authentication') || lower.includes('ip') || lower.includes('not authorized');
    throw Object.assign(new Error(msg), { dhrufusion: true, ipIssue: isIp });
  }

  return data;
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Auth
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return json({ error: 'Unauthorized' }, 401);

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } },
    );

    const { data: { user }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !user) return json({ error: 'Unauthorized' }, 401);

    // Credenciais
    const rawUrl = Deno.env.get('DHRUFUSION_API_URL');
    const username = Deno.env.get('DHRUFUSION_USERNAME');
    const apiKey = Deno.env.get('DHRUFUSION_API_KEY');
    if (!rawUrl || !username || !apiKey) {
      return json({ error: 'DhruFusion API não configurada' }, 500);
    }

    // Parse body
    let body: Record<string, any> = {};
    if (req.method === 'POST') {
      try {
        const ct = req.headers.get('content-type') || '';
        if (ct.includes('application/json')) body = await req.json();
      } catch { /* empty body ok */ }
    }

    const action = normalizeAction(body.action || new URL(req.url).searchParams.get('action'));
    if (!VALID_ACTIONS.has(action)) {
      return json({ error: `Ação inválida: ${action}` }, 400);
    }

    // Monta parâmetros XML
    const xmlParams: Record<string, string> = {};
    const id = body.serviceId || body.serviceid || body.ID || body.id ||
      new URL(req.url).searchParams.get('serviceId') || '';

    // meplist não recebe ID (conforme PHP get_mep_list.php)
    // imeiservicelist e fileservicelist não recebem ID
    if (id && !['imeiservicelist', 'fileservicelist', 'meplist'].includes(action)) {
      xmlParams.ID = id;
    }

    const apiUrl = normalizeUrl(rawUrl);
    console.log('[dhrufusion-services]', { action, params: xmlParams });

    const data = await callDhruApi(apiUrl, username, apiKey, action, buildXml(xmlParams));
    return json(data);
  } catch (err: any) {
    console.error('[dhrufusion-services] Error:', err.message);
    if (err.dhrufusion) {
      return json({ error: err.message, dhrufusion_error: true, ip_issue: err.ipIssue }, 502);
    }
    return json({ error: err.message || 'Erro interno' }, 500);
  }
});
