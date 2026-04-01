import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const jsonHeaders = {
  ...corsHeaders,
  'Content-Type': 'application/json',
};

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: jsonHeaders });

const normalizeApiUrl = (url: string) => {
  const sanitized = url.trim().replace(/\/+$/, '');
  return sanitized.endsWith('/api/index.php') ? sanitized : `${sanitized}/api/index.php`;
};

const escapeXml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');

const buildParametersXml = (params: Record<string, unknown>) => {
  const entries = Object.entries(params).filter(([, value]) => value !== undefined && value !== null && String(value).trim() !== '');
  if (!entries.length) return null;

  return `<PARAMETERS>${entries
    .map(([key, value]) => `<${key.toUpperCase()}>${escapeXml(String(value))}</${key.toUpperCase()}>`)
    .join('')}</PARAMETERS>`;
};

const getJsonBody = async (req: Request) => {
  if (req.method === 'GET' || req.method === 'HEAD') return {} as Record<string, unknown>;
  const contentType = req.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) return {} as Record<string, unknown>;

  try {
    return (await req.json()) as Record<string, unknown>;
  } catch {
    return {} as Record<string, unknown>;
  }
};

const getParam = (params: Record<string, unknown>, keys: string[]) => {
  for (const key of keys) {
    const value = params[key];
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      return String(value).trim();
    }
  }
  return undefined;
};

const normalizeOrderAction = (action?: string | null) => {
  const value = (action || 'placeimeiorder').toLowerCase();

  switch (value) {
    case 'placeimeiorder':
    case 'placefileorder':
    case 'getimeiorder':
    case 'getfileorder':
      return value;
    default:
      return value;
  }
};

const buildOrderParams = (action: string, params: Record<string, unknown>) => {
  const normalized: Record<string, string> = {};

  if (action === 'placeimeiorder' || action === 'placefileorder') {
    const serviceId = getParam(params, ['ID', 'id', 'serviceId', 'serviceid']);
    if (!serviceId) {
      return { error: 'serviceId required' };
    }
    normalized.ID = serviceId;
  }

  if (action === 'placeimeiorder') {
    const imei = getParam(params, ['IMEI', 'imei']);
    if (!imei) {
      return { error: 'imei required' };
    }

    normalized.IMEI = imei;

    const optionalMap: Record<string, string[]> = {
      MODELID: ['MODELID', 'modelId', 'modelid', 'model'],
      PROVIDERID: ['PROVIDERID', 'providerId', 'providerid', 'provider'],
      MEP: ['MEP', 'mep'],
      PIN: ['PIN', 'pin'],
      KBH: ['KBH', 'kbh'],
      PRD: ['PRD', 'prd'],
      TYPE: ['TYPE', 'type'],
      REFERENCE: ['REFERENCE', 'reference', 'notes'],
      LOCKS: ['LOCKS', 'locks'],
    };

    for (const [targetKey, sourceKeys] of Object.entries(optionalMap)) {
      const value = getParam(params, sourceKeys);
      if (value) normalized[targetKey] = value;
    }
  }

  if (action === 'placefileorder') {
    const optionalMap: Record<string, string[]> = {
      FILENAME: ['FILENAME', 'fileName', 'filename'],
      FILEDATA: ['FILEDATA', 'fileData', 'filedata'],
      REFERENCE: ['REFERENCE', 'reference', 'notes'],
    };

    for (const [targetKey, sourceKeys] of Object.entries(optionalMap)) {
      const value = getParam(params, sourceKeys);
      if (value) normalized[targetKey] = value;
    }
  }

  if (action === 'getimeiorder' || action === 'getfileorder') {
    const orderId = getParam(params, ['ID', 'id', 'orderId', 'orderid']);
    if (!orderId) {
      return { error: 'orderId required' };
    }
    normalized.ID = orderId;
  }

  return { params: normalized };
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return jsonResponse({ error: 'Unauthorized' }, 401);
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return jsonResponse({ error: 'Unauthorized' }, 401);
    }

    const rawApiUrl = Deno.env.get('DHRUFUSION_API_URL');
    const username = Deno.env.get('DHRUFUSION_USERNAME');
    const apiKey = Deno.env.get('DHRUFUSION_API_KEY');

    if (!rawApiUrl || !username || !apiKey) {
      console.error('Missing DhruFusion config:', { hasUrl: !!rawApiUrl, hasUser: !!username, hasKey: !!apiKey });
      return jsonResponse({ error: 'DhruFusion API not configured' }, 500);
    }

    const apiUrl = normalizeApiUrl(rawApiUrl);
    const url = new URL(req.url);
    const body = await getJsonBody(req);
    const payloadSource = req.method === 'POST'
      ? body
      : {
          action: url.searchParams.get('action') || 'getimeiorder',
          orderId: url.searchParams.get('orderId') || url.searchParams.get('orderid') || undefined,
        };

    const action = normalizeOrderAction(typeof payloadSource.action === 'string' ? payloadSource.action : undefined);
    const normalizedPayload = buildOrderParams(action, payloadSource);
    if ('error' in normalizedPayload) {
      return jsonResponse({ error: normalizedPayload.error }, 400);
    }

    const payload = new URLSearchParams();
    payload.set('username', username);
    payload.set('apiaccesskey', apiKey);
    payload.set('action', action);
    payload.set('requestformat', 'JSON');

    const parametersXml = buildParametersXml(normalizedPayload.params);
    if (parametersXml) {
      payload.set('parameters', parametersXml);
    }

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: payload.toString(),
    });

    const text = await response.text();

    let data: any;
    try {
      data = JSON.parse(text);
    } catch {
      console.error('DhruFusion returned non-JSON. Status:', response.status, 'Endpoint:', apiUrl, 'Body preview:', text.slice(0, 200));
      return jsonResponse({ error: 'DhruFusion API returned an invalid response.' }, 502);
    }

    if (data?.ERROR && Array.isArray(data.ERROR)) {
      const msg = data.ERROR[0]?.MESSAGE || 'Unknown DhruFusion error';
      const isAuthError = msg.toLowerCase().includes('authentication') || msg.toLowerCase().includes('ip');
      console.error('DhruFusion API error:', msg);
      return jsonResponse({
        error: msg,
        dhrufusion_error: true,
        ip_issue: isAuthError,
      }, 502);
    }

    if (action === 'placeimeiorder' || action === 'placefileorder') {
      const adminClient = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      );

      const orderRef =
        data?.SUCCESS?.REFERENCEID ||
        data?.SUCCESS?.ID ||
        data?.REFERENCEID ||
        data?.ID ||
        data?.id ||
        null;

      await adminClient.from('orders').insert({
        user_id: user.id,
        service_name: getParam(body, ['serviceName', 'servicename']) || normalizedPayload.params.ID || 'Unknown',
        service_id: normalizedPayload.params.ID || null,
        order_type: action === 'placefileorder' ? 'file' : 'imei',
        imei: normalizedPayload.params.IMEI || null,
        status: 'pending',
        dhrufusion_order_id: orderRef,
        extra_fields: body,
      });
    }

    return jsonResponse(data);
  } catch (error) {
    return jsonResponse({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
  }
});