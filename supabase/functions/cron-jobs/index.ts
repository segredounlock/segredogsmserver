/**
 * Edge Function: cron-jobs
 * 
 * Executa tarefas agendadas automaticamente via pg_cron:
 * - sync_services: Sincroniza serviços IMEI/File de todas as conexões ativas
 * - check_orders: Verifica status de pedidos pendentes
 * 
 * Autenticação via SUPABASE_SERVICE_ROLE_KEY (chamado pelo pg_cron, não por usuário).
 */
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

const callProviderBackend = async (endpoint: string, payload: Record<string, any>) => {
  const backendUrl = Deno.env.get('PROVIDER_BACKEND_URL');
  const backendToken = Deno.env.get('PROVIDER_BACKEND_TOKEN');
  if (!backendUrl || !backendToken) throw new Error('Backend não configurado');

  const url = `${backendUrl.replace(/\/+$/, '')}${endpoint}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60000);

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Provider-Token': backendToken,
        'X-Request-ID': crypto.randomUUID(),
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    const data = await res.json();
    if (!data.success) throw new Error(data.message || 'Erro do backend');
    return data.data;
  } catch (err: any) {
    clearTimeout(timeout);
    if (err.name === 'AbortError') throw new Error('Timeout');
    throw err;
  }
};

const extractServices = (data: any): any[] => {
  const success = data?.SUCCESS;
  const entries = Array.isArray(success) ? success : success ? [success] : [];
  const all: any[] = [];

  const collectFromList = (list: any) => {
    if (!list || typeof list !== 'object') return;
    for (const groupName of Object.keys(list)) {
      const group = list[groupName];
      if (!group || typeof group !== 'object') continue;
      const services = group.SERVICES || group.services;
      if (services && typeof services === 'object') {
        for (const key of Object.keys(services)) {
          const item = services[key];
          if (item && typeof item === 'object') {
            all.push({ ...item, GROUPNAME: item.GROUPNAME || group.GROUPNAME || groupName });
          }
        }
      }
      if (group.SERVICEID || group.ID) {
        all.push({ ...group, GROUPNAME: group.GROUPNAME || groupName });
      }
    }
  };

  for (const entry of entries) {
    if (!entry || typeof entry !== 'object') continue;
    if (entry.LIST && typeof entry.LIST === 'object') { collectFromList(entry.LIST); continue; }
    if (entry.SERVICEID || entry.ID) all.push(entry);
  }

  if (all.length) return all;
  if (typeof success === 'object' && !Array.isArray(success)) {
    const values = Object.values(success);
    if (values.length && values.every((v: any) => v && typeof v === 'object')) return values as any[];
  }
  return [];
};

// ─── Sync all active connections ───
async function syncServices(adminClient: any): Promise<any> {
  const { data: connections } = await adminClient
    .from('api_connections')
    .select('*')
    .eq('is_active', true);

  if (!connections?.length) return { message: 'Nenhuma conexão ativa', synced: 0 };

  const results: any[] = [];

  for (const conn of connections) {
    const creds = { api_url: conn.api_url, username: conn.username, api_key: conn.api_key };
    const result: any = { connectionId: conn.id, name: conn.name, imei: 0, file: 0, errors: [] };

    // Sync IMEI services
    try {
      const imeiData = await callProviderBackend('/get-services', { ...creds, action: 'imeiservicelist' });
      const imeiList = extractServices(imeiData);
      if (imeiList.length) {
        await adminClient.from('cached_services').delete().eq('connection_id', conn.id).eq('service_type', 'imei');
        const rows = imeiList.map((s: any) => ({
          connection_id: conn.id,
          service_type: 'imei',
          external_id: String(s.SERVICEID || s.ID || s.id),
          name: s.SERVICENAME || s.NAME || s.name || 'Unknown',
          credit: s.CREDIT != null ? Number(s.CREDIT) : null,
          group_name: s.GROUPNAME || s.GROUP || null,
          extra_data: s,
        }));
        await adminClient.from('cached_services').insert(rows);
        result.imei = rows.length;
      }
    } catch (e: any) {
      result.errors.push(`IMEI: ${e.message}`);
    }

    // Sync File services
    try {
      const fileData = await callProviderBackend('/get-services', { ...creds, action: 'fileservicelist' });
      const fileList = extractServices(fileData);
      if (fileList.length) {
        await adminClient.from('cached_services').delete().eq('connection_id', conn.id).eq('service_type', 'file');
        const rows = fileList.map((s: any) => ({
          connection_id: conn.id,
          service_type: 'file',
          external_id: String(s.SERVICEID || s.ID || s.id),
          name: s.SERVICENAME || s.NAME || s.name || 'Unknown',
          credit: s.CREDIT != null ? Number(s.CREDIT) : null,
          group_name: s.GROUPNAME || s.GROUP || null,
          extra_data: s,
        }));
        await adminClient.from('cached_services').insert(rows);
        result.file = rows.length;
      }
    } catch (e: any) {
      result.errors.push(`File: ${e.message}`);
    }

    // Update connection sync timestamp
    await adminClient.from('api_connections').update({
      last_sync_at: new Date().toISOString(),
      last_error: result.errors.length ? result.errors.join('; ') : null,
    }).eq('id', conn.id);

    results.push(result);
  }

  // Log the cron execution
  await adminClient.from('system_logs').insert({
    user_id: '00000000-0000-0000-0000-000000000000',
    action_type: 'CRON_SYNC_SERVICES',
    entity: 'cron',
    status: results.some(r => r.errors.length) ? 'PARTIAL' : 'SUCCESS',
    response_payload: { connections: results.length, results },
  });

  return { synced: results.length, results };
}

// ─── Check pending orders ───
async function checkOrders(adminClient: any): Promise<any> {
  // Get all pending orders
  const { data: pendingOrders } = await adminClient
    .from('orders')
    .select('*, user_id')
    .in('status', ['pending', 'processing'])
    .not('dhrufusion_order_id', 'is', null)
    .order('created_at', { ascending: true })
    .limit(50);

  if (!pendingOrders?.length) return { message: 'Nenhum pedido pendente', checked: 0 };

  // Get active connection
  const { data: conn } = await adminClient
    .from('api_connections')
    .select('*')
    .eq('is_active', true)
    .limit(1)
    .single();

  if (!conn) return { message: 'Nenhuma conexão API ativa', checked: 0 };

  const creds = { api_url: conn.api_url, username: conn.username, api_key: conn.api_key };
  let updated = 0;
  let errors = 0;

  for (const order of pendingOrders) {
    try {
      const endpoint = '/check-status';
      const payload = {
        ...creds,
        order_id: order.dhrufusion_order_id,
        order_type: order.order_type || 'imei',
      };

      const data = await callProviderBackend(endpoint, payload);
      const success = data?.SUCCESS;
      if (!success) continue;

      // Extract status from response
      const rawStatus = (
        success[0]?.STATUS ||
        success.STATUS ||
        ''
      ).toString().toLowerCase().trim();

      // Map DhruFusion status to our status
      let newStatus = order.status;
      let result = order.result;

      if (rawStatus.includes('completed') || rawStatus.includes('success')) {
        newStatus = 'completed';
        result = success[0]?.CODE || success[0]?.RESULT || success.CODE || success.RESULT || 'Completed';
      } else if (rawStatus.includes('rejected') || rawStatus.includes('cancelled') || rawStatus.includes('canceled')) {
        newStatus = 'rejected';
        result = success[0]?.CODE || success[0]?.RESULT || success.CODE || success.RESULT || 'Rejected';
      } else if (rawStatus.includes('processing') || rawStatus.includes('in progress')) {
        newStatus = 'processing';
      }

      // Only update if status changed
      if (newStatus !== order.status) {
        await adminClient.from('orders').update({
          status: newStatus,
          result: result,
          updated_at: new Date().toISOString(),
        }).eq('id', order.id);

        // Audit trail
        await adminClient.from('audit_trail').insert({
          entity: 'order',
          entity_id: order.id,
          change_type: 'UPDATE',
          before_value: { status: order.status },
          after_value: { status: newStatus, result },
          changed_by: null,
          description: `Cron: ${order.status} → ${newStatus}`,
        });

        updated++;
      }
    } catch (e: any) {
      console.error(`[cron] Order ${order.id} check failed:`, e.message);
      errors++;
    }

    // Small delay between API calls to avoid rate limiting
    await new Promise(r => setTimeout(r, 500));
  }

  // Log the cron execution
  await adminClient.from('system_logs').insert({
    user_id: '00000000-0000-0000-0000-000000000000',
    action_type: 'CRON_CHECK_ORDERS',
    entity: 'cron',
    status: errors > 0 ? 'PARTIAL' : 'SUCCESS',
    response_payload: { checked: pendingOrders.length, updated, errors },
  });

  return { checked: pendingOrders.length, updated, errors };
}

// ─── Main handler ───
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    // Auth: accept either service_role key in Authorization header or anon key
    // pg_cron calls with anon key in the Authorization header
    const adminClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    // Determine which job to run
    let body: Record<string, any> = {};
    try {
      const ct = req.headers.get('content-type') || '';
      if (ct.includes('application/json')) {
        body = await req.json();
      }
    } catch {}

    const job = (body.job || 'sync_services').toLowerCase();

    console.log(`[cron-jobs] Running job: ${job}`);

    if (job === 'sync_services') {
      const result = await syncServices(adminClient);
      return json({ success: true, job: 'sync_services', ...result });
    }

    if (job === 'check_orders') {
      const result = await checkOrders(adminClient);
      return json({ success: true, job: 'check_orders', ...result });
    }

    return json({ error: `Job desconhecido: ${job}` }, 400);
  } catch (err: any) {
    console.error('[cron-jobs] Fatal error:', err.message);
    return json({ error: err.message }, 500);
  }
});
