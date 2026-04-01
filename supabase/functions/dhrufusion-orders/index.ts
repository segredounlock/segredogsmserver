/**
 * Edge Function: dhrufusion-orders
 * 
 * Gerencia pedidos IMEI e File no DhruFusion.
 * 
 * Ações suportadas:
 *   - placeimeiorder: Cria pedido IMEI (params: serviceId, imei, + opcionais)
 *   - placefileorder: Cria pedido File (params: serviceId, fileName, fileData)
 *   - getimeiorder: Consulta status de pedido IMEI (params: orderId)
 *   - getfileorder: Consulta status de pedido File (params: orderId)
 * 
 * Segurança: Requer autenticação. Usa credenciais server-side.
 * Logging: Toda operação gera log em system_logs.
 * Auditoria: Criação de pedidos gera audit_trail.
 * 
 * Erros possíveis:
 *   - VALIDATION_ERROR (400): Parâmetros faltando
 *   - BUSINESS_ERROR (403): Sem permissão
 *   - API_ERROR (502): Erro do DhruFusion
 *   - SYSTEM_ERROR (500): Erro interno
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
  const startTime = Date.now();
  const form = new FormData();
  form.append('username', username);
  form.append('apiaccesskey', apiKey);
  form.append('action', action);
  form.append('requestformat', 'JSON');
  form.append('parameters', xml);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000); // 30s timeout

  try {
    const res = await fetch(apiUrl, { method: 'POST', body: form, signal: controller.signal });
    clearTimeout(timeout);
    const text = await res.text();
    const elapsed = Date.now() - startTime;

    let data: any;
    try { data = JSON.parse(text); } catch {
      throw Object.assign(new Error(`Resposta inválida (status ${res.status})`), { category: 'API_ERROR', elapsed });
    }

    if (data?.ERROR && Array.isArray(data.ERROR)) {
      const msg = data.ERROR[0]?.MESSAGE || 'Erro desconhecido';
      const lower = msg.toLowerCase();
      throw Object.assign(new Error(msg), {
        dhrufusion: true,
        ipIssue: lower.includes('authentication') || lower.includes('ip') || lower.includes('not authorized'),
        category: 'API_ERROR',
        elapsed,
      });
    }

    return { data, elapsed };
  } catch (err: any) {
    clearTimeout(timeout);
    if (err.name === 'AbortError') {
      throw Object.assign(new Error('Timeout: API não respondeu em 30s'), { category: 'API_ERROR', elapsed: 30000 });
    }
    if (!err.category) err.category = 'API_ERROR';
    if (!err.elapsed) err.elapsed = Date.now() - startTime;
    throw err;
  }
};

const pick = (obj: Record<string, any>, keys: string[]): string | undefined => {
  for (const k of keys) {
    const v = obj[k];
    if (v !== undefined && v !== null && String(v).trim()) return String(v).trim();
  }
  return undefined;
};

/** Registra log no sistema via service_role */
const logAction = async (
  adminClient: any,
  params: {
    userId: string;
    actionType: string;
    entity: string;
    entityId?: string;
    status: string;
    requestPayload?: any;
    responsePayload?: any;
    errorMessage?: string;
    errorCategory?: string;
    ipAddress?: string;
    responseTimeMs?: number;
  }
) => {
  try {
    await adminClient.from('system_logs').insert({
      user_id: params.userId,
      action_type: params.actionType,
      entity: params.entity,
      entity_id: params.entityId || null,
      status: params.status,
      request_payload: params.requestPayload || {},
      response_payload: params.responsePayload || {},
      error_message: params.errorMessage || null,
      error_category: params.errorCategory || null,
      ip_address: params.ipAddress || null,
      response_time_ms: params.responseTimeMs || null,
    });
  } catch (e) {
    console.error('[log_action] Failed to write log:', e);
  }
};

/** Registra auditoria via service_role */
const auditTrail = async (
  adminClient: any,
  params: {
    entity: string;
    entityId: string;
    changeType: string;
    beforeValue?: any;
    afterValue?: any;
    changedBy: string;
    description?: string;
  }
) => {
  try {
    await adminClient.from('audit_trail').insert({
      entity: params.entity,
      entity_id: params.entityId,
      change_type: params.changeType,
      before_value: params.beforeValue || null,
      after_value: params.afterValue || null,
      changed_by: params.changedBy,
      description: params.description || null,
    });
  } catch (e) {
    console.error('[audit_trail] Failed to write audit:', e);
  }
};

const VALID_ACTIONS = new Set(['placeimeiorder', 'placefileorder', 'getimeiorder', 'getfileorder']);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const ipAddress = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('cf-connecting-ip') || null;
  const adminClient = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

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

    // Parse body
    let body: Record<string, any> = {};
    if (req.method === 'POST') {
      try { const ct = req.headers.get('content-type') || ''; if (ct.includes('application/json')) body = await req.json(); } catch {}
    } else {
      body = Object.fromEntries(new URL(req.url).searchParams.entries());
    }

    const action = (body.action || 'getimeiorder').toLowerCase().trim();
    if (!VALID_ACTIONS.has(action)) {
      await logAction(adminClient, {
        userId: user.id, actionType: action, entity: 'order',
        status: 'ERROR', requestPayload: body,
        errorMessage: `Ação inválida: ${action}`, errorCategory: 'VALIDATION_ERROR',
        ipAddress: ipAddress || undefined,
      });
      return json({ error: `Ação inválida: ${action}` }, 400);
    }

    // Get API connection
    let conn: any = null;
    const connectionId = body.connectionId || body.connection_id;

    if (connectionId) {
      const { data } = await adminClient.from('api_connections').select('*').eq('id', connectionId).single();
      conn = data;
    } else {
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

    if (!conn) {
      await logAction(adminClient, {
        userId: user.id, actionType: action, entity: 'order',
        status: 'ERROR', requestPayload: body,
        errorMessage: 'Nenhuma conexão API configurada', errorCategory: 'SYSTEM_ERROR',
        ipAddress: ipAddress || undefined,
      });
      return json({ error: 'Nenhuma conexão API configurada' }, 500);
    }

    // Build XML params
    const xmlParams: Record<string, string> = {};

    if (action === 'placeimeiorder') {
      const serviceId = pick(body, ['ID', 'id', 'serviceId', 'serviceid']);
      const imei = pick(body, ['IMEI', 'imei']);
      if (!serviceId || !imei) {
        const missing = !serviceId ? 'serviceId' : 'IMEI';
        await logAction(adminClient, {
          userId: user.id, actionType: 'CREATE_ORDER', entity: 'order',
          status: 'ERROR', requestPayload: body,
          errorMessage: `${missing} é obrigatório`, errorCategory: 'VALIDATION_ERROR',
          ipAddress: ipAddress || undefined,
        });
        return json({ error: `${missing} é obrigatório` }, 400);
      }
      xmlParams.ID = serviceId;
      xmlParams.IMEI = imei;
      for (const [t, s] of [['MODELID',['MODELID','modelId','modelid']],['PROVIDERID',['PROVIDERID','providerId','providerid']],['MEP',['MEP','mep']],['PIN',['PIN','pin']],['KBH',['KBH','kbh']],['PRD',['PRD','prd']],['TYPE',['TYPE','type']],['REFERENCE',['REFERENCE','reference','notes']],['LOCKS',['LOCKS','locks']]] as [string,string[]][]) {
        const v = pick(body, s); if (v) xmlParams[t] = v;
      }
    } else if (action === 'placefileorder') {
      const serviceId = pick(body, ['ID', 'id', 'serviceId', 'serviceid']);
      if (!serviceId) {
        await logAction(adminClient, {
          userId: user.id, actionType: 'CREATE_ORDER', entity: 'order',
          status: 'ERROR', requestPayload: body,
          errorMessage: 'serviceId é obrigatório', errorCategory: 'VALIDATION_ERROR',
          ipAddress: ipAddress || undefined,
        });
        return json({ error: 'serviceId é obrigatório' }, 400);
      }
      xmlParams.ID = serviceId;
      const fn = pick(body, ['FILENAME','fileName','filename']); if (fn) xmlParams.FILENAME = fn;
      const fd = pick(body, ['FILEDATA','fileData','filedata']); if (fd) xmlParams.FILEDATA = fd;
      const rf = pick(body, ['REFERENCE','reference','notes']); if (rf) xmlParams.REFERENCE = rf;
    } else {
      const orderId = pick(body, ['ID', 'id', 'orderId', 'orderid']);
      if (!orderId) {
        await logAction(adminClient, {
          userId: user.id, actionType: 'QUERY_ORDER', entity: 'order',
          status: 'ERROR', requestPayload: body,
          errorMessage: 'orderId é obrigatório', errorCategory: 'VALIDATION_ERROR',
          ipAddress: ipAddress || undefined,
        });
        return json({ error: 'orderId é obrigatório' }, 400);
      }
      xmlParams.ID = orderId;
    }

    // Call DhruFusion API
    const apiUrl = normalizeUrl(conn.api_url);
    const actionType = (action.startsWith('place') ? 'CREATE_ORDER' : 'QUERY_ORDER');
    const { data, elapsed } = await callDhruApi(apiUrl, conn.username, conn.api_key, action, buildXml(xmlParams));

    // Log success
    await logAction(adminClient, {
      userId: user.id, actionType, entity: 'order',
      entityId: data?.SUCCESS?.REFERENCEID || data?.SUCCESS?.ID || xmlParams.ID,
      status: 'SUCCESS',
      requestPayload: { action, params: xmlParams },
      responsePayload: data,
      responseTimeMs: elapsed,
      ipAddress: ipAddress || undefined,
    });

    // Save order to DB + audit trail for place orders
    if (action === 'placeimeiorder' || action === 'placefileorder') {
      try {
        const orderRef = data?.SUCCESS?.REFERENCEID || data?.SUCCESS?.ID || data?.REFERENCEID || data?.ID || null;
        const orderData = {
          user_id: user.id,
          service_name: pick(body, ['serviceName','servicename']) || xmlParams.ID || 'Unknown',
          service_id: xmlParams.ID || null,
          order_type: action === 'placefileorder' ? 'file' : 'imei',
          imei: xmlParams.IMEI || null,
          status: 'pending',
          dhrufusion_order_id: orderRef,
          extra_fields: body,
        };

        const { data: inserted } = await adminClient.from('orders').insert(orderData).select('id').single();

        // Audit trail
        await auditTrail(adminClient, {
          entity: 'order',
          entityId: inserted?.id || orderRef || 'unknown',
          changeType: 'CREATE',
          afterValue: orderData,
          changedBy: user.id,
          description: `${action}: ${xmlParams.IMEI || xmlParams.ID}`,
        });
      } catch (dbErr: any) {
        console.error('[dhrufusion-orders] DB error:', dbErr);
        await logAction(adminClient, {
          userId: user.id, actionType: 'SAVE_ORDER_DB', entity: 'order',
          status: 'ERROR', errorMessage: dbErr.message, errorCategory: 'SYSTEM_ERROR',
        });
      }
    }

    return json(data);
  } catch (err: any) {
    console.error('[dhrufusion-orders] Error:', err.message);

    // Log error
    try {
      const authHeader = req.headers.get('Authorization');
      let userId = null;
      if (authHeader) {
        const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: authHeader } } });
        const { data: { user } } = await supabase.auth.getUser();
        userId = user?.id;
      }
      await logAction(adminClient, {
        userId: userId || '00000000-0000-0000-0000-000000000000',
        actionType: 'API_CALL', entity: 'order',
        status: 'ERROR',
        errorMessage: err.message,
        errorCategory: err.category || 'SYSTEM_ERROR',
        responseTimeMs: err.elapsed,
        ipAddress: ipAddress || undefined,
      });
    } catch {}

    if (err.dhrufusion) return json({ error: err.message, dhrufusion_error: true, ip_issue: err.ipIssue }, 502);
    return json({ error: err.message || 'Erro interno' }, 500);
  }
});
