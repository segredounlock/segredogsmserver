/**
 * Edge Function: dhrufusion-account
 * 
 * Consulta informações da conta (saldo) via backend intermediário PHP.
 * NÃO fala diretamente com o DhruFusion — passa pelo backend com IP fixo.
 * 
 * Fluxo: Frontend → Esta Edge Function → Backend PHP → DhruFusion
 * 
 * POST body: { connectionId?: string }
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

/**
 * Chama o backend intermediário PHP
 * 
 * @param endpoint Caminho do endpoint (ex: '/account-info')
 * @param payload Dados a enviar (inclui credenciais do fornecedor)
 * @returns Resposta padronizada do backend
 */
const callProviderBackend = async (endpoint: string, payload: Record<string, any>) => {
  const backendUrl = Deno.env.get('PROVIDER_BACKEND_URL');
  const backendToken = Deno.env.get('PROVIDER_BACKEND_TOKEN');

  if (!backendUrl || !backendToken) {
    throw new Error('Backend intermediário não configurado (PROVIDER_BACKEND_URL / PROVIDER_BACKEND_TOKEN)');
  }

  const url = `${backendUrl.replace(/\/+$/, '')}${endpoint}`;
  const requestId = crypto.randomUUID();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 90000);

  try {
    console.info('[dhrufusion-account] Backend request', {
      requestId,
      url,
      endpoint,
      hasBackendUrl: Boolean(backendUrl),
      hasBackendToken: Boolean(backendToken),
      payloadKeys: Object.keys(payload),
    });

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Provider-Token': backendToken,
        'X-Request-ID': requestId,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    const rawText = await res.text();
    let data: any = null;

    try {
      data = rawText ? JSON.parse(rawText) : {};
    } catch {
      console.error('[dhrufusion-account] Backend returned invalid JSON', {
        requestId,
        status: res.status,
        statusText: res.statusText,
        bodyPreview: rawText.slice(0, 500),
      });
      throw Object.assign(new Error('Backend retornou JSON inválido'), {
        errorCode: 'PROVIDER_PARSE_ERROR',
        requestId,
      });
    }

    if (!res.ok) {
      console.error('[dhrufusion-account] Backend HTTP error', {
        requestId,
        status: res.status,
        statusText: res.statusText,
        backendResponse: data,
      });
    }
    
    if (!data.success) {
      console.error('[dhrufusion-account] Backend business error', {
        requestId,
        status: res.status,
        errorCode: data.error_code,
        message: data.message,
        details: data.details,
      });
      throw Object.assign(new Error(data.message || 'Erro do backend'), {
        errorCode: data.error_code || 'PROVIDER_ERROR',
        requestId: data.request_id,
        details: data.details,
        ipIssue: data.error_code === 'PROVIDER_IP_ERROR' || data.details?.ip_issue,
      });
    }

    return data.data;
  } catch (err: any) {
    clearTimeout(timeout);
    if (err.name === 'AbortError') {
      throw Object.assign(new Error('O servidor do fornecedor demorou muito para responder (90s). Verifique se o IP do backend está liberado no DhruFusion.'), { errorCode: 'TIMEOUT_ERROR' });
    }
    throw err;
  }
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

    const { data: role } = await supabase.from('user_roles').select('role').eq('user_id', user.id).eq('role', 'admin').maybeSingle();
    if (!role) return json({ error: 'Forbidden' }, 403);

    let body: Record<string, any> = {};
    try { if (req.method === 'POST') body = await req.json(); } catch {}

    // Busca credenciais da conexão API no banco
    const adminClient = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    let conn: any = null;

    if (body.connectionId) {
      const { data } = await adminClient.from('api_connections').select('*').eq('id', body.connectionId).single();
      conn = data;
    } else {
      const { data } = await adminClient.from('api_connections').select('*').eq('is_active', true).limit(1).single();
      conn = data;
    }

    if (!conn) return json({ error: 'Nenhuma conexão API configurada' }, 500);

    // Chama backend PHP — envia credenciais no body (protegido pelo token)
    console.log('[dhrufusion-account] Calling provider backend for connection:', conn.name, {
      connectionId: conn.id,
      hasApiUrl: Boolean(conn.api_url),
      hasUsername: Boolean(conn.username),
      hasApiKey: Boolean(conn.api_key),
    });
    const data = await callProviderBackend('/account-info', {
      api_url: conn.api_url,
      username: conn.username,
      api_key: conn.api_key,
    });

    return json(data);
  } catch (err: any) {
    console.error('[dhrufusion-account] Error:', err.message);
    if (err.ipIssue) return json({ error: err.message, dhrufusion_error: true, ip_issue: true }, 502);
    if (err.errorCode) return json({ error: err.message, error_code: err.errorCode }, 502);
    return json({ error: err.message || 'Erro interno' }, 500);
  }
});
