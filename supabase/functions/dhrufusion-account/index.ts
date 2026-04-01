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
 * Normaliza a URL da API DhruFusion.
 * O PHP faz: DHRUFUSION_URL.'/api/index.php'
 */
const normalizeUrl = (raw: string) => {
  const base = raw.trim().replace(/\/+$/, '');
  return base.endsWith('/api/index.php') ? base : `${base}/api/index.php`;
};

/**
 * Chama a API DhruFusion usando FormData (multipart/form-data)
 * — exatamente como o PHP faz com cURL CURLOPT_POSTFIELDS.
 *
 * Formato do PHP:
 *   $posted = array(
 *     'username'      => USERNAME,
 *     'apiaccesskey'  => API_ACCESS_KEY,
 *     'action'        => $action,
 *     'requestformat' => REQUESTFORMAT,   // "JSON"
 *     'parameters'    => $xml,
 *   );
 */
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
    throw new Error(`DhruFusion retornou resposta inválida (status ${res.status}). Verifique a URL da API.`);
  }

  // Erro da API DhruFusion (formato: { ERROR: [{ MESSAGE: "..." }] })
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
    // 1. Auth — verifica JWT
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return json({ error: 'Unauthorized' }, 401);

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } },
    );

    const { data: { user }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !user) return json({ error: 'Unauthorized' }, 401);

    // 2. Verifica admin
    const { data: role } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .maybeSingle();
    if (!role) return json({ error: 'Forbidden' }, 403);

    // 3. Credenciais DhruFusion
    const rawUrl = Deno.env.get('DHRUFUSION_API_URL');
    const username = Deno.env.get('DHRUFUSION_USERNAME');
    const apiKey = Deno.env.get('DHRUFUSION_API_KEY');
    if (!rawUrl || !username || !apiKey) {
      return json({ error: 'DhruFusion API não configurada. Defina URL, Username e API Key.' }, 500);
    }

    // 4. Chama accountinfo — sem parâmetros XML (igual ao PHP get_account_info.php)
    const apiUrl = normalizeUrl(rawUrl);
    console.log('[dhrufusion-account] Calling:', apiUrl);

    const data = await callDhruApi(apiUrl, username, apiKey, 'accountinfo');
    return json(data);
  } catch (err: any) {
    console.error('[dhrufusion-account] Error:', err.message);
    if (err.dhrufusion) {
      return json({ error: err.message, dhrufusion_error: true, ip_issue: err.ipIssue }, 502);
    }
    return json({ error: err.message || 'Erro interno' }, 500);
  }
});
