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
  const base = raw.trim().replace(/\/+$/, '');
  return base.endsWith('/api/index.php') ? base : `${base}/api/index.php`;
};

const buildXml = (params: Record<string, string>) => {
  const entries = Object.entries(params).filter(([, v]) => v);
  if (!entries.length) return '';
  const inner = entries.map(([k, v]) => `<${k.toUpperCase()}>${v}</${k.toUpperCase()}>`).join('');
  return `<PARAMETERS>${inner}</PARAMETERS>`;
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

const pick = (obj: Record<string, any>, keys: string[]): string | undefined => {
  for (const k of keys) {
    const v = obj[k];
    if (v !== undefined && v !== null && String(v).trim()) return String(v).trim();
  }
  return undefined;
};

/**
 * Ações suportadas (baseadas nos PHPs):
 *
 * placeimeiorder — place_imei_order.php
 *   Obrigatório: ID (SERVICEID), IMEI
 *   Opcionais: MODELID, PROVIDERID, MEP, PIN, KBH, PRD, TYPE, REFERENCE, LOCKS
 *
 * placefileorder — place_file_order.php
 *   Obrigatório: ID (SERVICEID)
 *   Opcionais: FILENAME, FILEDATA (base64!), REFERENCE
 *
 * getimeiorder — get_imei_orders_details.php
 *   Obrigatório: ID (order reference do placeimeiorder)
 *
 * getfileorder — get_file_order_details.php
 *   Obrigatório: ID (order reference do placefileorder)
 */
const VALID_ACTIONS = new Set(['placeimeiorder', 'placefileorder', 'getimeiorder', 'getfileorder']);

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
      } catch { /* ok */ }
    } else {
      const params = new URL(req.url).searchParams;
      body = Object.fromEntries(params.entries());
    }

    const action = (body.action || 'getimeiorder').toLowerCase().trim();
    if (!VALID_ACTIONS.has(action)) {
      return json({ error: `Ação inválida: ${action}` }, 400);
    }

    // Monta parâmetros XML conforme ação
    const xmlParams: Record<string, string> = {};

    if (action === 'placeimeiorder') {
      const serviceId = pick(body, ['ID', 'id', 'serviceId', 'serviceid']);
      const imei = pick(body, ['IMEI', 'imei']);
      if (!serviceId) return json({ error: 'serviceId é obrigatório' }, 400);
      if (!imei) return json({ error: 'IMEI é obrigatório' }, 400);

      xmlParams.ID = serviceId;
      xmlParams.IMEI = imei;

      // Campos opcionais do place_imei_order.php
      const optionals: [string, string[]][] = [
        ['MODELID', ['MODELID', 'modelId', 'modelid']],
        ['PROVIDERID', ['PROVIDERID', 'providerId', 'providerid']],
        ['MEP', ['MEP', 'mep']],
        ['PIN', ['PIN', 'pin']],
        ['KBH', ['KBH', 'kbh']],
        ['PRD', ['PRD', 'prd']],
        ['TYPE', ['TYPE', 'type']],
        ['REFERENCE', ['REFERENCE', 'reference', 'notes']],
        ['LOCKS', ['LOCKS', 'locks']],
      ];
      for (const [target, sources] of optionals) {
        const v = pick(body, sources);
        if (v) xmlParams[target] = v;
      }
    } else if (action === 'placefileorder') {
      const serviceId = pick(body, ['ID', 'id', 'serviceId', 'serviceid']);
      if (!serviceId) return json({ error: 'serviceId é obrigatório' }, 400);

      xmlParams.ID = serviceId;

      // FILENAME e FILEDATA (base64) — conforme place_file_order.php
      const filename = pick(body, ['FILENAME', 'fileName', 'filename']);
      const filedata = pick(body, ['FILEDATA', 'fileData', 'filedata']);
      const reference = pick(body, ['REFERENCE', 'reference', 'notes']);
      if (filename) xmlParams.FILENAME = filename;
      if (filedata) xmlParams.FILEDATA = filedata;
      if (reference) xmlParams.REFERENCE = reference;
    } else {
      // getimeiorder / getfileorder — param: ID (referência do pedido)
      const orderId = pick(body, ['ID', 'id', 'orderId', 'orderid']);
      if (!orderId) return json({ error: 'orderId é obrigatório' }, 400);
      xmlParams.ID = orderId;
    }

    const apiUrl = normalizeUrl(rawUrl);
    console.log('[dhrufusion-orders]', { action, params: Object.keys(xmlParams) });

    const data = await callDhruApi(apiUrl, username, apiKey, action, buildXml(xmlParams));

    // Salva pedido no banco após place*order
    if (action === 'placeimeiorder' || action === 'placefileorder') {
      try {
        const adminClient = createClient(
          Deno.env.get('SUPABASE_URL')!,
          Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
        );

        const orderRef =
          data?.SUCCESS?.REFERENCEID ||
          data?.SUCCESS?.ID ||
          data?.REFERENCEID ||
          data?.ID ||
          null;

        await adminClient.from('orders').insert({
          user_id: user.id,
          service_name: pick(body, ['serviceName', 'servicename']) || xmlParams.ID || 'Unknown',
          service_id: xmlParams.ID || null,
          order_type: action === 'placefileorder' ? 'file' : 'imei',
          imei: xmlParams.IMEI || null,
          status: 'pending',
          dhrufusion_order_id: orderRef,
          extra_fields: body,
        });
      } catch (dbErr) {
        console.error('[dhrufusion-orders] DB insert error:', dbErr);
        // Não falha a resposta — o pedido foi feito no DhruFusion
      }
    }

    return json(data);
  } catch (err: any) {
    console.error('[dhrufusion-orders] Error:', err.message);
    if (err.dhrufusion) {
      return json({ error: err.message, dhrufusion_error: true, ip_issue: err.ipIssue }, 502);
    }
    return json({ error: err.message || 'Erro interno' }, 500);
  }
});
