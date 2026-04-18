/**
 * Edge Function: dhrufusion-sync
 * 
 * Sincroniza serviços de uma conexão API via backend intermediário PHP.
 * NÃO fala diretamente com o DhruFusion.
 * 
 * Ações: test, test_inline, sync, sync_all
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
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60000); // sync pode demorar

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Provider-Token': backendToken, 'X-Request-ID': crypto.randomUUID() },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    const data = await res.json();
    if (!data.success) {
      throw Object.assign(new Error(data.message || 'Erro do backend'), {
        dhrufusion: true, errorCode: data.error_code,
        ipIssue: data.error_code === 'PROVIDER_IP_ERROR' || data.details?.ip_issue,
      });
    }
    return data.data;
  } catch (err: any) {
    clearTimeout(timeout);
    if (err.name === 'AbortError') throw Object.assign(new Error('Timeout: backend não respondeu'), { errorCode: 'TIMEOUT_ERROR' });
    throw err;
  }
};

const stripEmoji = (str: string) =>
  str.replace(/[\u{1F600}-\u{1F9FF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}\u{1F000}-\u{1FAFF}\u{200D}\u{20E3}\u{E0020}-\u{E007F}]/gu, '').trim();

const delay = (ms: number) => ms > 0 ? new Promise(r => setTimeout(r, ms)) : Promise.resolve();

/**
 * Strip sensitive provider account fields from extra_data before persisting.
 * The DhruFusion API sometimes returns ACCOUNTINFO (email, balance, currency)
 * embedded in service payloads — these MUST NEVER reach a row that may be
 * read publicly. Also drops nested LIST/ACCOUNT trees that hold raw responses.
 */
const SENSITIVE_KEYS = new Set([
  'ACCOUNTINFO', 'LIST', 'ACCOUNT', 'BALANCE',
  'mail', 'email', 'creditraw', 'currency',
  'API_KEY', 'APIKEY', 'apikey', 'api_key',
  'USERNAME', 'username', 'PASSWORD', 'password',
]);
const sanitizeExtra = (obj: any): any => {
  if (obj == null || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(sanitizeExtra);
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (SENSITIVE_KEYS.has(k)) continue;
    out[k] = sanitizeExtra(v);
  }
  return out;
};

const extractServices = (data: any): any[] => {
  const success = data?.SUCCESS;
  const entries = Array.isArray(success)
    ? success
    : success
      ? [success]
      : [];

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

      if (group.SERVICEID || group.ID || group.MODELID || group.PROVIDERID || group.MEPID) {
        all.push({ ...group, GROUPNAME: group.GROUPNAME || groupName });
      }
    }
  };

  for (const entry of entries) {
    if (!entry || typeof entry !== 'object') continue;

    if (entry.LIST && typeof entry.LIST === 'object') {
      collectFromList(entry.LIST);
      continue;
    }

    if (entry.SERVICEID || entry.ID || entry.MODELID || entry.PROVIDERID || entry.MEPID) {
      all.push(entry);
    }
  }

  if (all.length) return all;

  if (typeof success === 'object' && !Array.isArray(success)) {
    const values = Object.values(success);
    if (values.length && values.every((v: any) => v && typeof v === 'object')) return values as any[];
  }

  return [];
};

const logAction = async (client: any, params: Record<string, any>) => {
  try { await client.from('system_logs').insert(params); } catch (e) { console.error('[logAction] Failed:', e); }
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return json({ error: 'Unauthorized' }, 401);

    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: authHeader } } });
    const { data: { user }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !user) return json({ error: 'Unauthorized' }, 401);

    const { data: role } = await supabase.from('user_roles').select('role').eq('user_id', user.id).eq('role', 'admin').maybeSingle();
    if (!role) return json({ error: 'Forbidden' }, 403);

    let body: Record<string, any> = {};
    try { body = await req.json(); } catch {}

    const adminClient = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const action = body.action || 'sync';

    // TEST: testa conexão via backend PHP
    if (action === 'test' && body.connectionId) {
      const { data: conn } = await adminClient.from('api_connections').select('*').eq('id', body.connectionId).single();
      if (!conn) return json({ error: 'Conexão não encontrada' }, 404);

      const startTime = Date.now();
      const data = await callProviderBackend('/account-info', {
        api_url: conn.api_url, username: conn.username, api_key: conn.api_key,
      });
      await logAction(adminClient, {
        user_id: user.id, action_type: 'TEST_API_CONNECTION', entity: 'api',
        entity_id: body.connectionId, status: 'SUCCESS',
        request_payload: { connectionId: body.connectionId, connName: conn.name },
        response_payload: { balance: data?.SUCCESS?.[0]?.BALANCE },
        response_time_ms: Date.now() - startTime,
      });
      return json({ success: true, data });
    }

    // TEST INLINE: testa com credenciais avulsas
    if (action === 'test_inline') {
      const { apiUrl, username, apiKey } = body;
      if (!apiUrl || !username || !apiKey) return json({ error: 'apiUrl, username e apiKey são obrigatórios' }, 400);
      const data = await callProviderBackend('/account-info', {
        api_url: apiUrl, username, api_key: apiKey,
      });
      return json({ success: true, data });
    }

    // SYNC: sincroniza serviços de uma conexão
    if (action === 'sync' && body.connectionId) {
      const { data: conn } = await adminClient.from('api_connections').select('*').eq('id', body.connectionId).single();
      if (!conn) return json({ error: 'Conexão não encontrada' }, 404);

      const credentials = { api_url: conn.api_url, username: conn.username, api_key: conn.api_key };
      const syncOptions = body.options || { imei: true, file: true, model: false, provider: false, mep: false };
      const advancedOptions = body.advancedOptions || { skipFraudCheck: false, removeEmoji: false, slowSync: false };
      const SLOW_DELAY = advancedOptions.slowSync ? 1500 : 0;
      const results: Record<string, any> = { imei: 0, file: 0, model: 0, provider: 0, mep: 0, errors: [], services: [] };

      // Sync IMEI
      if (syncOptions.imei) try {
        const imeiData = await callProviderBackend('/get-services', { ...credentials, action: 'imeiservicelist' });
        console.log('[dhrufusion-sync] RAW imeiData:', JSON.stringify(imeiData).substring(0, 2000));
        const imeiList = extractServices(imeiData);
        console.log('[dhrufusion-sync] Extracted IMEI services:', imeiList.length, 'first:', JSON.stringify(imeiList[0]).substring(0, 500));
        if (imeiList.length) {
          await adminClient.from('cached_services').delete().eq('connection_id', conn.id).eq('service_type', 'imei');
          const rows = imeiList.map((s: any) => ({
            connection_id: conn.id, service_type: 'imei',
            external_id: String(s.SERVICEID || s.ID || s.id),
            name: advancedOptions.removeEmoji ? stripEmoji(s.SERVICENAME || s.NAME || s.name || 'Unknown') : (s.SERVICENAME || s.NAME || s.name || 'Unknown'),
            credit: s.CREDIT != null ? Number(s.CREDIT) : null,
            group_name: s.GROUPNAME || s.GROUP || null, extra_data: sanitizeExtra(s),
          }));
          await adminClient.from('cached_services').insert(rows);
          results.imei = rows.length;
          for (const r of rows) results.services.push({ type: 'IMEI', name: r.name, credit: r.credit });
        }
      } catch (e: any) { if (!advancedOptions.skipFraudCheck || !e.dhrufusion) results.errors.push(`IMEI: ${e.message}`); }
      if (SLOW_DELAY) await delay(SLOW_DELAY);

      // Sync File
      if (syncOptions.file) try {
        const fileData = await callProviderBackend('/get-services', { ...credentials, action: 'fileservicelist' });
        const fileList = extractServices(fileData);
        if (fileList.length) {
          await adminClient.from('cached_services').delete().eq('connection_id', conn.id).eq('service_type', 'file');
          const rows = fileList.map((s: any) => ({
            connection_id: conn.id, service_type: 'file',
            external_id: String(s.SERVICEID || s.ID || s.id),
            name: advancedOptions.removeEmoji ? stripEmoji(s.SERVICENAME || s.NAME || s.name || 'Unknown') : (s.SERVICENAME || s.NAME || s.name || 'Unknown'),
            credit: s.CREDIT != null ? Number(s.CREDIT) : null,
            group_name: s.GROUPNAME || s.GROUP || null, extra_data: sanitizeExtra(s),
          }));
          await adminClient.from('cached_services').insert(rows);
          results.file = rows.length;
          for (const r of rows) results.services.push({ type: 'File', name: r.name, credit: r.credit });
        }
      } catch (e: any) { if (!advancedOptions.skipFraudCheck || !e.dhrufusion) results.errors.push(`File: ${e.message}`); }
      if (SLOW_DELAY) await delay(SLOW_DELAY);

      // Sync Models
      if (syncOptions.model) try {
        await adminClient.from('cached_services').delete().eq('connection_id', conn.id).eq('service_type', 'model');
        const { data: imeiSvcs } = await adminClient.from('cached_services').select('external_id').eq('connection_id', conn.id).eq('service_type', 'imei');
        let modelCount = 0;
        for (const svc of (imeiSvcs || []).slice(0, 50)) {
          try {
            const modelData = await callProviderBackend('/get-models', { ...credentials, service_id: svc.external_id });
            console.log('[dhrufusion-sync] RAW modelData:', JSON.stringify(modelData).substring(0, 2000));
            const models = extractServices(modelData);
            console.log('[dhrufusion-sync] Extracted models:', models.length, 'first:', JSON.stringify(models[0]).substring(0, 500));
            if (models.length) {
              const rows = models.map((m: any) => ({
                connection_id: conn.id, service_type: 'model',
                external_id: String(m.MODELID || m.ID || m.id || `${svc.external_id}_${modelCount}`),
                name: advancedOptions.removeEmoji ? stripEmoji(m.MODELNAME || m.NAME || m.name || 'Unknown') : (m.MODELNAME || m.NAME || m.name || 'Unknown'),
                group_name: `service_${svc.external_id}`,
                extra_data: sanitizeExtra({ ...m, parent_service_id: svc.external_id }),
              }));
              await adminClient.from('cached_services').insert(rows);
              modelCount += rows.length;
              for (const r of rows) results.services.push({ type: 'Model', name: r.name, credit: null });
            }
          } catch {}
          if (SLOW_DELAY) await delay(SLOW_DELAY);
        }
        results.model = modelCount;
      } catch (e: any) { if (!advancedOptions.skipFraudCheck || !e.dhrufusion) results.errors.push(`Model: ${e.message}`); }

      // Sync Providers
      if (syncOptions.provider) try {
        await adminClient.from('cached_services').delete().eq('connection_id', conn.id).eq('service_type', 'provider');
        const { data: imeiSvcs } = await adminClient.from('cached_services').select('external_id').eq('connection_id', conn.id).eq('service_type', 'imei');
        let provCount = 0;
        for (const svc of (imeiSvcs || []).slice(0, 50)) {
          try {
            const provData = await callProviderBackend('/get-providers', { ...credentials, service_id: svc.external_id });
            const providers = extractServices(provData);
            if (providers.length) {
              const rows = providers.map((p: any) => ({
                connection_id: conn.id, service_type: 'provider',
                external_id: String(p.PROVIDERID || p.ID || p.id || `${svc.external_id}_${provCount}`),
                name: advancedOptions.removeEmoji ? stripEmoji(p.PROVIDERNAME || p.NAME || p.name || 'Unknown') : (p.PROVIDERNAME || p.NAME || p.name || 'Unknown'),
                group_name: `service_${svc.external_id}`,
                extra_data: sanitizeExtra({ ...p, parent_service_id: svc.external_id }),
              }));
              await adminClient.from('cached_services').insert(rows);
              provCount += rows.length;
              for (const r of rows) results.services.push({ type: 'Provider', name: r.name, credit: null });
            }
          } catch {}
          if (SLOW_DELAY) await delay(SLOW_DELAY);
        }
        results.provider = provCount;
      } catch (e: any) { if (!advancedOptions.skipFraudCheck || !e.dhrufusion) results.errors.push(`Provider: ${e.message}`); }

      // Sync MEP
      if (syncOptions.mep) try {
        await adminClient.from('cached_services').delete().eq('connection_id', conn.id).eq('service_type', 'mep');
        const mepData = await callProviderBackend('/get-mep', credentials);
        const mepList = extractServices(mepData);
        if (mepList.length) {
          const rows = mepList.map((m: any) => ({
            connection_id: conn.id, service_type: 'mep',
            external_id: String(m.MEPID || m.ID || m.id),
            name: advancedOptions.removeEmoji ? stripEmoji(m.MEPNAME || m.NAME || m.name || 'Unknown') : (m.MEPNAME || m.NAME || m.name || 'Unknown'),
            extra_data: sanitizeExtra(m),
          }));
          await adminClient.from('cached_services').insert(rows);
          results.mep = rows.length;
          for (const r of rows) results.services.push({ type: 'MEP', name: r.name, credit: null });
        }
      } catch (e: any) { if (!advancedOptions.skipFraudCheck || !e.dhrufusion) results.errors.push(`MEP: ${e.message}`); }

      // Setup services (cached → services)
      const setupServices = body.setupServices || { imei: false, server: false, remote: false };
      const setupResults: Record<string, number> = { imei: 0, server: 0, remote: 0 };

      const copyToServices = async (serviceType: string, setupKey: string) => {
        if (!setupServices[setupKey]) return;
        try {
          const { data: cached } = await adminClient.from('cached_services').select('*').eq('connection_id', conn.id).eq('service_type', serviceType);
          if (!cached?.length) return;
          await adminClient.from('services').delete().eq('connection_id', conn.id).eq('service_type', serviceType);
          const rows = cached.map((s: any) => ({
            connection_id: conn.id, service_type: serviceType, external_id: s.external_id,
            name: s.name, credit: s.credit, group_name: s.group_name, is_active: true, extra_data: sanitizeExtra(s.extra_data),
          }));
          await adminClient.from('services').insert(rows);
          setupResults[setupKey] = rows.length;
          for (const r of rows) results.services.push({ type: `Setup ${setupKey}`, name: r.name, credit: r.credit });
        } catch (e: any) { results.errors.push(`Setup ${setupKey}: ${e.message}`); }
      };

      await copyToServices('imei', 'imei');
      await copyToServices('file', 'server');
      await copyToServices('file', 'remote');

      await adminClient.from('api_connections').update({
        last_sync_at: new Date().toISOString(),
        last_error: results.errors.length ? results.errors.join('; ') : null,
      }).eq('id', conn.id);

      await logAction(adminClient, {
        user_id: user.id, action_type: 'SYNC_API_SERVICES', entity: 'api',
        entity_id: conn.id, status: results.errors.length ? 'ERROR' : 'SUCCESS',
        request_payload: { connectionId: conn.id },
        response_payload: results,
        error_message: results.errors.length ? results.errors.join('; ') : null,
        error_category: results.errors.length ? 'API_ERROR' : null,
      });

      return json({ success: true, results });
    }

    // SYNC ALL
    if (action === 'sync_all') {
      const { data: connections } = await adminClient.from('api_connections').select('id').eq('is_active', true);
      if (!connections?.length) return json({ success: true, message: 'Nenhuma conexão ativa' });

      const allResults = [];
      for (const c of connections) {
        try {
          const { data: connData } = await adminClient.from('api_connections').select('*').eq('id', c.id).single();
          if (!connData) continue;
          const creds = { api_url: connData.api_url, username: connData.username, api_key: connData.api_key };
          const result: any = { connectionId: c.id, imei: 0, file: 0, errors: [] };

          try {
            const imeiData = await callProviderBackend('/get-services', { ...creds, action: 'imeiservicelist' });
            const imeiList = extractServices(imeiData);
            if (imeiList.length) {
              await adminClient.from('cached_services').delete().eq('connection_id', c.id).eq('service_type', 'imei');
              const rows = imeiList.map((s: any) => ({
                connection_id: c.id, service_type: 'imei',
                external_id: String(s.SERVICEID || s.ID || s.id),
                name: s.SERVICENAME || s.NAME || s.name || 'Unknown',
                credit: s.CREDIT != null ? Number(s.CREDIT) : null,
                group_name: s.GROUPNAME || s.GROUP || null, extra_data: sanitizeExtra(s),
              }));
              await adminClient.from('cached_services').insert(rows);
              result.imei = rows.length;
            }
          } catch (e: any) { result.errors.push(`IMEI: ${e.message}`); }

          try {
            const fileData = await callProviderBackend('/get-services', { ...creds, action: 'fileservicelist' });
            const fileList = extractServices(fileData);
            if (fileList.length) {
              await adminClient.from('cached_services').delete().eq('connection_id', c.id).eq('service_type', 'file');
              const rows = fileList.map((s: any) => ({
                connection_id: c.id, service_type: 'file',
                external_id: String(s.SERVICEID || s.ID || s.id),
                name: s.SERVICENAME || s.NAME || s.name || 'Unknown',
                credit: s.CREDIT != null ? Number(s.CREDIT) : null,
                group_name: s.GROUPNAME || s.GROUP || null, extra_data: sanitizeExtra(s),
              }));
              await adminClient.from('cached_services').insert(rows);
              result.file = rows.length;
            }
          } catch (e: any) { result.errors.push(`File: ${e.message}`); }

          await adminClient.from('api_connections').update({
            last_sync_at: new Date().toISOString(),
            last_error: result.errors.length ? result.errors.join('; ') : null,
          }).eq('id', c.id);

          allResults.push(result);
        } catch (e: any) { allResults.push({ connectionId: c.id, error: e.message }); }
      }
      return json({ success: true, results: allResults });
    }

    return json({ error: 'Ação inválida. Use: test, test_inline, sync, sync_all' }, 400);
  } catch (err: any) {
    console.error('[dhrufusion-sync] Error:', err.message);
    if (err.dhrufusion || err.ipIssue) return json({ error: err.message, dhrufusion_error: true, ip_issue: !!err.ipIssue }, 502);
    return json({ error: err.message || 'Erro interno' }, 500);
  }
});
