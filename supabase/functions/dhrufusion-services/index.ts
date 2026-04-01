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

const normalizeServiceAction = (action?: string | null) => {
  const value = (action || 'imeiservicelist').toLowerCase();

  switch (value) {
    case 'getimeiservicelist':
    case 'imeiservicelist':
      return 'imeiservicelist';
    case 'getfileservicelist':
    case 'fileservicelist':
      return 'fileservicelist';
    case 'getimeiservicedetails':
    case 'imeiservicedetails':
      return 'getimeiservicedetails';
    case 'modellist':
      return 'modellist';
    case 'providerlist':
      return 'providerlist';
    case 'meplist':
      return 'meplist';
    default:
      return value;
  }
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
    const action = normalizeServiceAction(
      typeof body.action === 'string' ? body.action : url.searchParams.get('action')
    );
    const serviceId =
      (typeof body.serviceId === 'string' && body.serviceId) ||
      (typeof body.serviceid === 'string' && body.serviceid) ||
      url.searchParams.get('serviceId') ||
      url.searchParams.get('serviceid') ||
      undefined;

    const requestParams: Record<string, string> = {};
    if (serviceId) {
      requestParams.ID = serviceId;
    }

    const payload = new URLSearchParams();
    payload.set('username', username);
    payload.set('apiaccesskey', apiKey);
    payload.set('action', action);
    payload.set('requestformat', 'JSON');

    const parametersXml = buildParametersXml(requestParams);
    if (parametersXml) {
      payload.set('parameters', parametersXml);
    }

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: payload.toString(),
    });

    const text = await response.text();

    try {
      const data = JSON.parse(text);

      // Check for DhruFusion-level errors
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

      return jsonResponse(data);
    } catch {
      console.error('DhruFusion returned non-JSON. Status:', response.status, 'Endpoint:', apiUrl, 'Body preview:', text.slice(0, 200));
      return jsonResponse({ error: 'DhruFusion API returned an invalid response. Check the API URL configuration.' }, 502);
    }
  } catch (error) {
    return jsonResponse({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
  }
});