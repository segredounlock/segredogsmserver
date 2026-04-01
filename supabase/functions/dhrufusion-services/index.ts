import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    );
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const apiUrl = Deno.env.get('DHRUFUSION_API_URL');
    const username = Deno.env.get('DHRUFUSION_USERNAME');
    const apiKey = Deno.env.get('DHRUFUSION_API_KEY');

    if (!apiUrl || !username || !apiKey) {
      console.error('Missing DhruFusion config:', { hasUrl: !!apiUrl, hasUser: !!username, hasKey: !!apiKey });
      return new Response(JSON.stringify({ error: 'DhruFusion API not configured' }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const url = new URL(req.url);
    const action = url.searchParams.get('action') || 'getimeiservicelist';
    const serviceId = url.searchParams.get('serviceId');

    const formData = new FormData();
    formData.append('username', username);
    formData.append('apiaccesskey', apiKey);
    formData.append('action', action);

    if (serviceId) {
      formData.append('serviceid', serviceId);
    }

    const response = await fetch(apiUrl, { method: 'POST', body: formData });
    const text = await response.text();

    // Try to parse as JSON; if it fails the API returned HTML (wrong URL or error page)
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      console.error('DhruFusion returned non-JSON. Status:', response.status, 'Body preview:', text.slice(0, 200));
      return new Response(JSON.stringify({ error: 'DhruFusion API returned an invalid response. Check the API URL configuration.' }), {
        status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
