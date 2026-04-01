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
      Deno.env.get('SUPABASE_PUBLISHABLE_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    );
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const apiUrl = Deno.env.get('DHRUFUSION_API_URL')!;
    const username = Deno.env.get('DHRUFUSION_USERNAME')!;
    const apiKey = Deno.env.get('DHRUFUSION_API_KEY')!;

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
    const data = await response.json();

    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
