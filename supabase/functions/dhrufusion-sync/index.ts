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
    throw new Error(`Resposta inválida (status ${res.status})`);
  }

  if (data?.ERROR && Array.isArray(data.ERROR)) {
    const msg = data.ERROR[0]?.MESSAGE || 'Erro desconhecido';
    const lower = msg.toLowerCase();
    throw Object.assign(new Error(msg), {
      dhrufusion: true,
      ipIssue: lower.includes('authentication') || lower.includes('ip') || lower.includes('not authorized'),
    });
  }

  return data;
};

/** Remove emojis de strings */
const stripEmoji = (str: string) =>
  str.replace(/[\u{1F600}-\u{1F9FF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}\u{1F000}-\u{1FAFF}\u{200D}\u{20E3}\u{E0020}-\u{E007F}]/gu, '').trim();

const delay = (ms: number) => ms > 0 ? new Promise(r => setTimeout(r, ms)) : Promise.resolve();

/**
 * Extrai lista flat de serviços da resposta DhruFusion.
 * Formato pode ser:
 *   SUCCESS = [ {SERVICEID, ...}, ... ]           — array direto
 *   SUCCESS = { LIST: { "Group": { SERVICES: [ ... ] } } } — aninhado
 */
const extractServices = (data: any): any[] => {
  const success = data?.SUCCESS;
  if (!success) return [];

  // Formato 1: array direto
  if (Array.isArray(success)) return success;

  // Formato 2: aninhado SUCCESS.LIST.{group}.SERVICES
  if (success?.LIST && typeof success.LIST === 'object') {
    const all: any[] = [];
    for (const groupName of Object.keys(success.LIST)) {
      const group = success.LIST[groupName];
      const services = group?.SERVICES || group?.services;
      if (Array.isArray(services)) {
        for (const svc of services) {
          all.push({ ...svc, GROUPNAME: svc.GROUPNAME || groupName });
        }
      } else if (typeof group === 'object' && !Array.isArray(group)) {
        // Pode ser que cada entrada no group seja um serviço
        for (const key of Object.keys(group)) {
          const item = group[key];
          if (item && typeof item === 'object' && (item.SERVICEID || item.ID)) {
            all.push({ ...item, GROUPNAME: item.GROUPNAME || groupName });
          }
        }
      }
    }
    if (all.length) return all;
  }

  // Formato 3: SUCCESS é um objeto com chaves numéricas
  if (typeof success === 'object') {
    const values = Object.values(success);
    if (values.length && values.every((v: any) => v && typeof v === 'object' && (v.SERVICEID || v.ID))) {
      return values as any[];
    }
  }

  return [];
};

/** Registra log no sistema via service_role */
const logAction = async (client: any, params: {
  userId: string; actionType: string; entity: string; entityId?: string;
  status: string; requestPayload?: any; responsePayload?: any;
  errorMessage?: string; errorCategory?: string; ipAddress?: string; responseTimeMs?: number;
}) => {
  try {
    await client.from('system_logs').insert({
      user_id: params.userId, action_type: params.actionType, entity: params.entity,
      entity_id: params.entityId || null, status: params.status,
      request_payload: params.requestPayload || {}, response_payload: params.responsePayload || {},
      error_message: params.errorMessage || null, error_category: params.errorCategory || null,
      ip_address: params.ipAddress || null, response_time_ms: params.responseTimeMs || null,
    });
  } catch (e) { console.error('[logAction] Failed:', e); }
};

/**
 * Edge function para sincronizar serviços de uma conexão API.
 * Todas as operações geram logs em system_logs.
 */
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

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

    // Admin only
    const { data: role } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .maybeSingle();
    if (!role) return json({ error: 'Forbidden' }, 403);

    // Parse body
    let body: Record<string, any> = {};
    try { body = await req.json(); } catch { /* ok */ }

    const adminClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const action = body.action || 'sync';

    // TEST: testa uma conexão específica (accountinfo)
    if (action === 'test' && body.connectionId) {
      const { data: conn } = await adminClient
        .from('api_connections')
        .select('*')
        .eq('id', body.connectionId)
        .single();
      if (!conn) return json({ error: 'Conexão não encontrada' }, 404);

      const apiUrl = normalizeUrl(conn.api_url);
      const startTime = Date.now();
      const data = await callDhruApi(apiUrl, conn.username, conn.api_key, 'accountinfo');
      await logAction(adminClient, {
        userId: user.id, actionType: 'TEST_API_CONNECTION', entity: 'api',
        entityId: body.connectionId, status: 'SUCCESS',
        requestPayload: { connectionId: body.connectionId, connName: conn.name },
        responsePayload: { balance: data?.SUCCESS?.[0]?.BALANCE },
        responseTimeMs: Date.now() - startTime,
      });
      return json({ success: true, data });
    }

    // TEST with inline credentials (for new connections not yet saved)
    if (action === 'test_inline') {
      const { apiUrl, username, apiKey } = body;
      if (!apiUrl || !username || !apiKey) {
        return json({ error: 'apiUrl, username e apiKey são obrigatórios' }, 400);
      }
      const url = normalizeUrl(apiUrl);
      const data = await callDhruApi(url, username, apiKey, 'accountinfo');
      return json({ success: true, data });
    }

    // SYNC: sincroniza serviços de uma conexão
    if (action === 'sync' && body.connectionId) {
      const { data: conn } = await adminClient
        .from('api_connections')
        .select('*')
        .eq('id', body.connectionId)
        .single();
      if (!conn) return json({ error: 'Conexão não encontrada' }, 404);

      const apiUrl = normalizeUrl(conn.api_url);
      const syncOptions = body.options || { imei: true, file: true, model: false, provider: false, mep: false };
      const deleteBeforeSync = body.deleteBeforeSync || {};
      const advancedOptions = body.advancedOptions || { skipFraudCheck: false, removeEmoji: false, slowSync: false };
      const SLOW_DELAY = advancedOptions.slowSync ? 1500 : 0;
      const results: Record<string, number> & { errors: string[]; services: { type: string; name: string; credit: number | null }[] } = { imei: 0, file: 0, model: 0, provider: 0, mep: 0, errors: [], services: [] };

      // Sync IMEI services
      if (syncOptions.imei) try {
        const imeiData = await callDhruApi(apiUrl, conn.username, conn.api_key, 'imeiservicelist');
        const imeiList = extractServices(imeiData);
        if (imeiList.length) {
          await adminClient.from('cached_services').delete().eq('connection_id', conn.id).eq('service_type', 'imei');
          const rows = imeiList.map((s: any) => ({
            connection_id: conn.id,
            service_type: 'imei',
            external_id: String(s.SERVICEID || s.ID || s.id),
            name: advancedOptions.removeEmoji ? stripEmoji(s.SERVICENAME || s.NAME || s.name || 'Unknown') : (s.SERVICENAME || s.NAME || s.name || 'Unknown'),
            credit: s.CREDIT != null ? Number(s.CREDIT) : null,
            group_name: s.GROUPNAME || s.GROUP || null,
            extra_data: s,
          }));

          await adminClient.from('cached_services').insert(rows);
          results.imei = rows.length;
          for (const r of rows) results.services.push({ type: 'IMEI', name: r.name, credit: r.credit });
        }
      } catch (e: any) {
        if (!advancedOptions.skipFraudCheck || !e.dhrufusion) results.errors.push(`IMEI: ${e.message}`);
      }
      if (SLOW_DELAY) await delay(SLOW_DELAY);

      // Sync File services
      if (syncOptions.file) try {
        const fileData = await callDhruApi(apiUrl, conn.username, conn.api_key, 'fileservicelist');
        const fileList = extractServices(fileData);
        if (fileList.length) {
          await adminClient.from('cached_services').delete().eq('connection_id', conn.id).eq('service_type', 'file');
          const rows = fileList.map((s: any) => ({
            connection_id: conn.id,
            service_type: 'file',
            external_id: String(s.SERVICEID || s.ID || s.id),
            name: advancedOptions.removeEmoji ? stripEmoji(s.SERVICENAME || s.NAME || s.name || 'Unknown') : (s.SERVICENAME || s.NAME || s.name || 'Unknown'),
            credit: s.CREDIT != null ? Number(s.CREDIT) : null,
            group_name: s.GROUPNAME || s.GROUP || null,
            extra_data: s,
          }));

          await adminClient.from('cached_services').insert(rows);
          results.file = rows.length;
          for (const r of rows) results.services.push({ type: 'File', name: r.name, credit: r.credit });
        }
      } catch (e: any) {
        if (!advancedOptions.skipFraudCheck || !e.dhrufusion) results.errors.push(`File: ${e.message}`);
      }
      if (SLOW_DELAY) await delay(SLOW_DELAY);

      // Sync Brand / Model list
      if (syncOptions.model) try {
        if (deleteBeforeSync.model) {
          await adminClient.from('cached_services').delete().eq('connection_id', conn.id).eq('service_type', 'model');
        }
        // modellist requires a SERVICEID — we fetch for each cached IMEI service
        const { data: imeiServices } = await adminClient.from('cached_services')
          .select('external_id').eq('connection_id', conn.id).eq('service_type', 'imei');
        let modelCount = 0;
        for (const svc of (imeiServices || []).slice(0, 50)) {
          try {
            const xml = `<PARAMETERS><ID>${svc.external_id}</ID></PARAMETERS>`;
            const modelData = await callDhruApi(apiUrl, conn.username, conn.api_key, 'modellist', xml);
            const models = extractServices(modelData);
            if (models.length) {
              const rows = models.map((m: any) => ({
                connection_id: conn.id,
                service_type: 'model',
                external_id: String(m.MODELID || m.ID || m.id || `${svc.external_id}_${modelCount}`),
                name: advancedOptions.removeEmoji ? stripEmoji(m.MODELNAME || m.NAME || m.name || 'Unknown') : (m.MODELNAME || m.NAME || m.name || 'Unknown'),
                group_name: `service_${svc.external_id}`,
                extra_data: { ...m, parent_service_id: svc.external_id },
              }));
              await adminClient.from('cached_services').insert(rows);
              modelCount += rows.length;
              for (const r of rows) results.services.push({ type: 'Model', name: r.name, credit: null });
            }
          } catch { /* skip individual service errors */ }
          if (SLOW_DELAY) await delay(SLOW_DELAY);
        }
        results.model = modelCount;
      } catch (e: any) {
        if (!advancedOptions.skipFraudCheck || !e.dhrufusion) results.errors.push(`Model: ${e.message}`);
      }

      // Sync Country / Provider Network list
      if (syncOptions.provider) try {
        if (deleteBeforeSync.provider) {
          await adminClient.from('cached_services').delete().eq('connection_id', conn.id).eq('service_type', 'provider');
        }
        const { data: imeiServices } = await adminClient.from('cached_services')
          .select('external_id').eq('connection_id', conn.id).eq('service_type', 'imei');
        let providerCount = 0;
        for (const svc of (imeiServices || []).slice(0, 50)) {
          try {
            const xml = `<PARAMETERS><ID>${svc.external_id}</ID></PARAMETERS>`;
            const provData = await callDhruApi(apiUrl, conn.username, conn.api_key, 'providerlist', xml);
            const providers = extractServices(provData);
            if (providers.length) {
              const rows = providers.map((p: any) => ({
                connection_id: conn.id,
                service_type: 'provider',
                external_id: String(p.PROVIDERID || p.ID || p.id || `${svc.external_id}_${providerCount}`),
                name: advancedOptions.removeEmoji ? stripEmoji(p.PROVIDERNAME || p.NAME || p.name || 'Unknown') : (p.PROVIDERNAME || p.NAME || p.name || 'Unknown'),
                group_name: `service_${svc.external_id}`,
                extra_data: { ...p, parent_service_id: svc.external_id },
              }));
              await adminClient.from('cached_services').insert(rows);
              providerCount += rows.length;
              for (const r of rows) results.services.push({ type: 'Provider', name: r.name, credit: null });
            }
          } catch { /* skip */ }
          if (SLOW_DELAY) await delay(SLOW_DELAY);
        }
        results.provider = providerCount;
      } catch (e: any) {
        if (!advancedOptions.skipFraudCheck || !e.dhrufusion) results.errors.push(`Provider: ${e.message}`);
      }

      // Sync MEP list
      if (syncOptions.mep) try {
        if (deleteBeforeSync.mep) {
          await adminClient.from('cached_services').delete().eq('connection_id', conn.id).eq('service_type', 'mep');
        }
        const mepData = await callDhruApi(apiUrl, conn.username, conn.api_key, 'meplist');
        const mepList = extractServices(mepData);
        if (mepList.length) {
          await adminClient.from('cached_services').delete().eq('connection_id', conn.id).eq('service_type', 'mep');
          const rows = mepList.map((m: any) => ({
            connection_id: conn.id,
            service_type: 'mep',
            external_id: String(m.MEPID || m.ID || m.id),
            name: advancedOptions.removeEmoji ? stripEmoji(m.MEPNAME || m.NAME || m.name || 'Unknown') : (m.MEPNAME || m.NAME || m.name || 'Unknown'),
            extra_data: m,
          }));
          await adminClient.from('cached_services').insert(rows);
          results.mep = rows.length;
          for (const r of rows) results.services.push({ type: 'MEP', name: r.name, credit: null });
        }
      } catch (e: any) {
        if (!advancedOptions.skipFraudCheck || !e.dhrufusion) results.errors.push(`MEP: ${e.message}`);
      }

      // Setup services (copiar cached → services)
      const setupServices = body.setupServices || { imei: false, server: false, remote: false };
      const setupResults: Record<string, number> = { imei: 0, server: 0, remote: 0 };

      const copyToServices = async (serviceType: string, setupKey: string) => {
        if (!setupServices[setupKey]) return;
        try {
          // Buscar cached desse tipo
          const { data: cached } = await adminClient
            .from('cached_services')
            .select('*')
            .eq('connection_id', conn.id)
            .eq('service_type', serviceType);
          if (!cached?.length) return;

          // Deletar serviços existentes desse tipo/conexão
          await adminClient
            .from('services')
            .delete()
            .eq('connection_id', conn.id)
            .eq('service_type', serviceType);

          // Inserir novos
          const rows = cached.map((s: any) => ({
            connection_id: conn.id,
            service_type: serviceType,
            external_id: s.external_id,
            name: s.name,
            credit: s.credit,
            group_name: s.group_name,
            is_active: true,
            extra_data: s.extra_data,
          }));
          await adminClient.from('services').insert(rows);
          setupResults[setupKey] = rows.length;
          for (const r of rows) results.services.push({ type: `Setup ${setupKey}`, name: r.name, credit: r.credit });
        } catch (e: any) {
          results.errors.push(`Setup ${setupKey}: ${e.message}`);
        }
      };

      await copyToServices('imei', 'imei');
      await copyToServices('file', 'server');
      // "remote" não tem equivalente direto no DhruFusion padrão, mas mapeia para file também
      await copyToServices('file', 'remote');

      // Update last_sync
      await adminClient
        .from('api_connections')
        .update({
          last_sync_at: new Date().toISOString(),
          last_error: results.errors.length ? results.errors.join('; ') : null,
        })
        .eq('id', conn.id);

      await logAction(adminClient, {
        userId: user.id, actionType: 'SYNC_API_SERVICES', entity: 'api',
        entityId: conn.id, status: results.errors.length ? 'ERROR' : 'SUCCESS',
        requestPayload: { connectionId: conn.id },
        responsePayload: results,
        errorMessage: results.errors.length ? results.errors.join('; ') : undefined,
        errorCategory: results.errors.length ? 'API_ERROR' : undefined,
      });

      return json({ success: true, results });
    }

    // SYNC ALL: sincroniza todas as conexões ativas
    if (action === 'sync_all') {
      const { data: connections } = await adminClient
        .from('api_connections')
        .select('id')
        .eq('is_active', true);

      if (!connections?.length) return json({ success: true, message: 'Nenhuma conexão ativa' });

      // We invoke this same function for each connection
      const allResults = [];
      for (const conn of connections) {
        try {
          // Recursive call inline
          const { data: connData } = await adminClient
            .from('api_connections')
            .select('*')
            .eq('id', conn.id)
            .single();
          if (!connData) continue;

          const apiUrl = normalizeUrl(connData.api_url);
          const result: any = { connectionId: conn.id, imei: 0, file: 0, errors: [] };

          try {
            const imeiData = await callDhruApi(apiUrl, connData.username, connData.api_key, 'imeiservicelist');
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
              await adminClient.from('cached_services').insert(rows); result.imei = rows.length;
            }
          } catch (e: any) { result.errors.push(`IMEI: ${e.message}`); }

          try {
            const fileData = await callDhruApi(apiUrl, connData.username, connData.api_key, 'fileservicelist');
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
              await adminClient.from('cached_services').insert(rows); result.file = rows.length;
            }
          } catch (e: any) { result.errors.push(`File: ${e.message}`); }

          await adminClient.from('api_connections').update({
            last_sync_at: new Date().toISOString(),
            last_error: result.errors.length ? result.errors.join('; ') : null,
          }).eq('id', conn.id);

          allResults.push(result);
        } catch (e: any) {
          allResults.push({ connectionId: conn.id, error: e.message });
        }
      }

      return json({ success: true, results: allResults });
    }

    return json({ error: 'Ação inválida. Use: test, test_inline, sync, sync_all' }, 400);
  } catch (err: any) {
    console.error('[dhrufusion-sync] Error:', err.message);
    if (err.dhrufusion) {
      return json({ error: err.message, dhrufusion_error: true, ip_issue: err.ipIssue }, 502);
    }
    return json({ error: err.message || 'Erro interno' }, 500);
  }
});
