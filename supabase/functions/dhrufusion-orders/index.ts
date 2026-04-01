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

    if (req.method === 'POST') {
      const body = await req.json();
      const { action, ...params } = body;

      const formData = new FormData();
      formData.append('username', username);
      formData.append('apiaccesskey', apiKey);
      formData.append('action', action || 'placeimeiorder');

      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null) {
          formData.append(key, String(value));
        }
      }

      const response = await fetch(apiUrl, { method: 'POST', body: formData });
      const data = await response.json();

      if (action === 'placeimeiorder' || action === 'placefileorder') {
        const adminClient = createClient(
          Deno.env.get('SUPABASE_URL')!,
          Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
        );
        await adminClient.from('orders').insert({
          user_id: user.id,
          service_name: params.servicename || params.serviceid || 'Unknown',
          service_id: params.serviceid,
          order_type: action === 'placefileorder' ? 'file' : 'imei',
          imei: params.imei,
          status: 'pending',
          dhrufusion_order_id: data?.ID || data?.id || null,
          extra_fields: params,
        });
      }

      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // GET — check order status
    const url = new URL(req.url);
    const orderId = url.searchParams.get('orderId');
    const action = url.searchParams.get('action') || 'getimeiorder';

    if (!orderId) {
      return new Response(JSON.stringify({ error: 'orderId required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const formData = new FormData();
    formData.append('username', username);
    formData.append('apiaccesskey', apiKey);
    formData.append('action', action);
    formData.append('orderid', orderId);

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
