/**
 * Edge Function: dhrufusion-orders
 * 
 * Gerencia pedidos IMEI e File via backend intermediário PHP.
 * NÃO fala diretamente com o DhruFusion.
 * 
 * Ações suportadas:
 *   - placeimeiorder: Cria pedido IMEI
 *   - placefileorder: Cria pedido File
 *   - getimeiorder: Consulta status IMEI
 *   - getfileorder: Consulta status File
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
  if (!backendUrl || !backendToken) throw new Error('Backend intermediário não configurado');

  const url = `${backendUrl.replace(/\/+$/, '')}${endpoint}`;
  const requestId = crypto.randomUUID();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 35000);

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Provider-Token': backendToken, 'X-Request-ID': requestId },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    const data = await res.json();
    if (!data.success) {
      throw Object.assign(new Error(data.message || 'Erro do backend'), {
        errorCode: data.error_code, ipIssue: data.details?.ip_issue, requestId: data.request_id,
      });
    }
    return { data: data.data, requestId: data.request_id };
  } catch (err: any) {
    clearTimeout(timeout);
    if (err.name === 'AbortError') throw Object.assign(new Error('Timeout'), { errorCode: 'TIMEOUT_ERROR' });
    throw err;
  }
};

const pick = (obj: Record<string, any>, keys: string[]): string | undefined => {
  for (const k of keys) { const v = obj[k]; if (v !== undefined && v !== null && String(v).trim()) return String(v).trim(); }
  return undefined;
};

const logAction = async (client: any, params: Record<string, any>) => {
  try { await client.from('system_logs').insert(params); } catch (e) { console.error('[log] Failed:', e); }
};

const auditTrail = async (client: any, params: Record<string, any>) => {
  try { await client.from('audit_trail').insert(params); } catch (e) { console.error('[audit] Failed:', e); }
};

const VALID_ACTIONS = new Set(['placeimeiorder', 'placefileorder', 'getimeiorder', 'getfileorder']);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const ipAddress = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null;
  const adminClient = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return json({ error: 'Unauthorized' }, 401);

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!,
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
    if (!VALID_ACTIONS.has(action)) {
      await logAction(adminClient, {
        user_id: user.id, action_type: action, entity: 'order', status: 'ERROR',
        request_payload: body, error_message: `Ação inválida: ${action}`, error_category: 'VALIDATION_ERROR',
      });
      return json({ error: `Ação inválida: ${action}` }, 400);
    }

    // Busca conexão API
    let conn: any = null;
    const connectionId = body.connectionId || body.connection_id;
    if (connectionId) {
      const { data } = await adminClient.from('api_connections').select('*').eq('id', connectionId).single();
      conn = data;
    } else {
      const { data } = await adminClient.from('api_connections').select('*').eq('is_active', true).limit(1).single();
      conn = data;
    }
    if (!conn) {
      await logAction(adminClient, {
        user_id: user.id, action_type: action, entity: 'order', status: 'ERROR',
        error_message: 'Nenhuma conexão API configurada', error_category: 'SYSTEM_ERROR',
      });
      return json({ error: 'Nenhuma conexão API configurada' }, 500);
    }

    const credentials = { api_url: conn.api_url, username: conn.username, api_key: conn.api_key };

    // Determina endpoint e payload
    let endpoint: string;
    let payload: Record<string, any>;
    const isCreate = action.startsWith('place');
    const startTime = Date.now();

    // Rate limiting for order creation: max 5 per minute
    if (isCreate) {
      const windowStart = new Date(Date.now() - 60_000).toISOString();
      const { count } = await adminClient
        .from('system_logs')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('action_type', 'CREATE_ORDER')
        .gte('created_at', windowStart);
      if ((count ?? 0) >= 5) {
        return json({ error: 'Limite de pedidos excedido. Aguarde 1 minuto.' }, 429);
      }
    }

    if (isCreate) {
      endpoint = '/create-order';
      const orderParams: Record<string, string> = {};
      orderParams.order_type = action === 'placefileorder' ? 'file' : 'imei';

      if (action === 'placeimeiorder') {
        const serviceId = pick(body, ['ID', 'id', 'serviceId', 'serviceid']);
        const imei = pick(body, ['IMEI', 'imei']);
        if (!serviceId || !imei) {
          return json({ error: `${!serviceId ? 'serviceId' : 'IMEI'} é obrigatório` }, 400);
        }
        orderParams.ID = serviceId;
        orderParams.IMEI = imei;
        for (const [t, s] of [['MODELID',['MODELID','modelId']],['PROVIDERID',['PROVIDERID','providerId']],['MEP',['MEP','mep']],['PIN',['PIN','pin']],['KBH',['KBH','kbh']],['PRD',['PRD','prd']],['TYPE',['TYPE','type']],['REFERENCE',['REFERENCE','reference','notes']],['LOCKS',['LOCKS','locks']]] as [string,string[]][]) {
          const v = pick(body, s); if (v) orderParams[t] = v;
        }
      } else {
        const serviceId = pick(body, ['ID', 'id', 'serviceId', 'serviceid']);
        if (!serviceId) return json({ error: 'serviceId é obrigatório' }, 400);
        orderParams.ID = serviceId;
        const fn = pick(body, ['FILENAME','fileName','filename']); if (fn) orderParams.FILENAME = fn;
        const fd = pick(body, ['FILEDATA','fileData','filedata']); if (fd) orderParams.FILEDATA = fd;
        const rf = pick(body, ['REFERENCE','reference','notes']); if (rf) orderParams.REFERENCE = rf;
      }
      payload = { ...credentials, order_params: orderParams };
    } else {
      endpoint = '/check-status';
      const orderId = pick(body, ['ID', 'id', 'orderId', 'orderid']);
      if (!orderId) return json({ error: 'orderId é obrigatório' }, 400);
      payload = { ...credentials, order_id: orderId, order_type: action === 'getfileorder' ? 'file' : 'imei' };
    }

    // Chama backend PHP
    const { data, requestId } = await callProviderBackend(endpoint, payload);
    const elapsed = Date.now() - startTime;

    // Log
    await logAction(adminClient, {
      user_id: user.id, action_type: isCreate ? 'CREATE_ORDER' : 'QUERY_ORDER', entity: 'order',
      entity_id: data?.SUCCESS?.REFERENCEID || data?.SUCCESS?.ID || null,
      status: 'SUCCESS', request_payload: { action }, response_payload: { request_id: requestId },
      response_time_ms: elapsed, ip_address: ipAddress,
    });

    // Salvar pedido no DB + audit trail
    if (isCreate) {
      try {
        const orderRef = data?.SUCCESS?.REFERENCEID || data?.SUCCESS?.ID || null;
        const orderData = {
          user_id: user.id,
          service_name: pick(body, ['serviceName','servicename']) || payload.order_params?.ID || 'Unknown',
          service_id: payload.order_params?.ID || null,
          order_type: action === 'placefileorder' ? 'file' : 'imei',
          imei: payload.order_params?.IMEI || null,
          status: 'pending',
          dhrufusion_order_id: orderRef,
          extra_fields: body,
        };
        const { data: inserted } = await adminClient.from('orders').insert(orderData).select('id').single();
        await auditTrail(adminClient, {
          entity: 'order', entity_id: inserted?.id || orderRef || 'unknown',
          change_type: 'CREATE', after_value: orderData, changed_by: user.id,
          description: `${action}: ${payload.order_params?.IMEI || payload.order_params?.ID}`,
        });
      } catch (dbErr: any) {
        console.error('[dhrufusion-orders] DB error:', dbErr);
      }
    }

    return json(data);
  } catch (err: any) {
    console.error('[dhrufusion-orders] Error:', err.message);
    if (err.ipIssue) return json({ error: err.message, dhrufusion_error: true, ip_issue: true }, 502);
    if (err.errorCode) return json({ error: err.message, error_code: err.errorCode }, 502);
    return json({ error: err.message || 'Erro interno' }, 500);
  }
});
