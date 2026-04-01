/**
 * Edge Function: dhrufusion-services
 * 
 * Lista serviços do fornecedor via backend intermediário PHP.
 * NÃO fala diretamente com o DhruFusion.
 * 
 * Ações suportadas: imeiservicelist, fileservicelist, getimeiservicedetails,
 *                   modellist, providerlist, meplist
 */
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

const callProviderBackend = async (endpoint: string, payload: Record<string, any>) => {
  const backendUrl = Deno.env.get('PROVIDER_BACKEND_URL');
  const backendToken = Deno.env.get('PROVIDER_BACKEND_TOKEN');
  if (!backendUrl || !backendToken) {
    throw new Error('Backend intermediário não configurado');
  }

  const url = `${backendUrl.replace(/\/+$/, '')}${endpoint}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 35000);

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Provider-Token': backendToken,
        'X-Request-ID': crypto.randomUUID(),
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    const data = await res.json();
    if (!data.success) {
      throw Object.assign(new Error(data.message || 'Erro do backend'), {
        errorCode: data.error_code, ipIssue: data.error_code === 'PROVIDER_IP_ERROR' || data.details?.ip_issue,
      });
    }
    return data.data;
  } catch (err: any) {
    clearTimeout(timeout);
    if (err.name === 'AbortError') throw Object.assign(new Error('Timeout: backend não respondeu'), { errorCode: 'TIMEOUT_ERROR' });
    throw err;
  }
};

/** Mapeia ação DhruFusion → endpoint PHP + params */
const ACTION_MAP: Record<string, { endpoint: string; needsId: boolean }> = {
  imeiservicelist: { endpoint: '/get-services', needsId: false },
  fileservicelist: { endpoint: '/get-services', needsId: false },
  getimeiservicedetails: { endpoint: '/get-service-details', needsId: true },
  modellist: { endpoint: '/get-models', needsId: true },
  providerlist: { endpoint: '/get-providers', needsId: true },
  meplist: { endpoint: '/get-mep', needsId: false },
};

const normalizeAction = (raw?: string): string => {
  const v = (raw || 'imeiservicelist').toLowerCase().trim();
  if (v === 'getimeiservicelist') return 'imeiservicelist';
  if (v === 'getfileservicelist') return 'fileservicelist';
  if (v === 'imeiservicedetails') return 'getimeiservicedetails';
  return v;
};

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

    // Parse body
    let body: Record<string, any> = {};
    if (req.method === 'POST') {
      try { const ct = req.headers.get('content-type') || ''; if (ct.includes('application/json')) body = await req.json(); } catch {}
    }

    const action = normalizeAction(body.action || new URL(req.url).searchParams.get('action'));
    const mapping = ACTION_MAP[action];
    if (!mapping) return json({ error: `Ação inválida: ${action}` }, 400);

    // Credenciais — buscar do env ou banco
    const rawUrl = Deno.env.get('DHRUFUSION_API_URL');
    const username = Deno.env.get('DHRUFUSION_USERNAME');
    const apiKey = Deno.env.get('DHRUFUSION_API_KEY');

    let apiUrlVal = rawUrl || '';
    let usernameVal = username || '';
    let apiKeyVal = apiKey || '';

    if (!apiUrlVal || !usernameVal || !apiKeyVal) {
      const adminClient = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
      const { data: conn } = await adminClient.from('api_connections').select('*').eq('is_active', true).limit(1).single();
      if (conn) {
        apiUrlVal = conn.api_url;
        usernameVal = conn.username;
        apiKeyVal = conn.api_key;
      }
    }

    if (!apiUrlVal || !usernameVal || !apiKeyVal) {
      return json({ error: 'DhruFusion API não configurada' }, 500);
    }

    // Monta payload para o backend PHP
    const payload: Record<string, any> = {
      api_url: apiUrlVal,
      username: usernameVal,
      api_key: apiKeyVal,
    };

    // Ações que precisam de action específica
    if (action === 'imeiservicelist' || action === 'fileservicelist') {
      payload.action = action;
    }

    // Ações que precisam de serviceId
    if (mapping.needsId) {
      const id = body.serviceId || body.serviceid || body.ID || body.id || new URL(req.url).searchParams.get('serviceId') || '';
      if (!id) return json({ error: 'serviceId é obrigatório para esta ação' }, 400);
      payload.service_id = id;
    }

    console.log('[dhrufusion-services]', { action, endpoint: mapping.endpoint });
    const data = await callProviderBackend(mapping.endpoint, payload);
    return json(data);
  } catch (err: any) {
    console.error('[dhrufusion-services] Error:', err.message);
    if (err.ipIssue) return json({ error: err.message, dhrufusion_error: true, ip_issue: true }, 502);
    if (err.errorCode) return json({ error: err.message, error_code: err.errorCode }, 502);
    return json({ error: err.message || 'Erro interno' }, 500);
  }
});
