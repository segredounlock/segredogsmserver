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

    const { data: roleData } = await supabase.from('user_roles').select('role').eq('user_id', user.id).eq('role', 'admin').maybeSingle();
    if (!roleData) {
      return jsonResponse({ error: 'Forbidden' }, 403);
    }

    const rawApiUrl = Deno.env.get('DHRUFUSION_API_URL');
    const username = Deno.env.get('DHRUFUSION_USERNAME');
    const apiKey = Deno.env.get('DHRUFUSION_API_KEY');

    if (!rawApiUrl || !username || !apiKey) {
      return jsonResponse({ error: 'DhruFusion API not configured' }, 500);
    }

    const apiUrl = normalizeApiUrl(rawApiUrl);
    const payload = new URLSearchParams();
    payload.set('username', username);
    payload.set('apiaccesskey', apiKey);
    payload.set('action', 'accountinfo');
    payload.set('requestformat', 'JSON');

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: payload.toString(),
    });

    const text = await response.text();

    try {
      const data = JSON.parse(text);
      return jsonResponse(data);
    } catch {
      console.error('DhruFusion returned non-JSON. Status:', response.status, 'Endpoint:', apiUrl, 'Body preview:', text.slice(0, 200));
      return jsonResponse({ error: 'DhruFusion API returned an invalid response. Check the API URL.' }, 502);
    }
  } catch (error) {
    return jsonResponse({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
  }
});