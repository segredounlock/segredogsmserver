import { supabase } from '@/integrations/supabase/client';

export const EXPORT_TABLES = ['profiles', 'orders', 'services', 'user_balances', 'balance_transactions'] as const;
type ExportTable = typeof EXPORT_TABLES[number];
const LABELS: Record<ExportTable, string> = {
  profiles: 'Clientes', orders: 'Pedidos', services: 'Serviços',
  user_balances: 'Saldos', balance_transactions: 'Transações',
};

export async function collectCurrentData(
  client = supabase,
  onProgress?: (message: string) => void,
) {
  const { data: auth, error: authError } = await client.auth.getUser();
  if (authError || !auth.user) throw new Error('Entre novamente para exportar os dados.');
  const { data: admin, error: roleError } = await client.rpc('has_role', {
    _user_id: auth.user.id, _role: 'admin',
  });
  if (roleError || admin !== true) throw new Error('Somente administradores podem exportar os dados.');

  const startedAt = new Date().toISOString();
  const tables = {} as Record<ExportTable, unknown[]>;
  for (const table of EXPORT_TABLES) {
    const rows: unknown[] = [];
    let offset = 0;
    let total: number | null = null;
    while (true) {
      onProgress?.(`${LABELS[table]}: ${rows.length} registros carregados`);
      const { data, error, count } = await client.from(table)
        .select('*', { count: 'exact' }).order('id', { ascending: true }).range(offset, offset + 499);
      if (error || !data || count === null) {
        throw new Error(`Falha ao exportar ${LABELS[table].toLowerCase()}. Nenhum arquivo foi gerado; tente novamente.`);
      }
      if (total !== null && total !== count) {
        throw new Error('Os dados mudaram durante a exportação. Tente novamente.');
      }
      total = count;
      rows.push(...data);
      offset += data.length;
      if (rows.length === total) break;
      if (data.length === 0 || rows.length > total) {
        throw new Error(`A exportação de ${LABELS[table].toLowerCase()} ficou incompleta. Tente novamente.`);
      }
    }
    tables[table] = rows;
  }
  return {
    format: 'segredo-gsm-data', version: 1, started_at: startedAt,
    exported_at: new Date().toISOString(),
    counts: Object.fromEntries(EXPORT_TABLES.map((table) => [table, tables[table].length])),
    notice: 'Exportação de registros, não um backup restaurável. Não inclui senhas, chaves, arquivos de imagem/vídeo ou contas de autenticação. As tabelas são lidas em sequência, sem uma fotografia transacional única.',
    tables,
  };
}

export async function downloadCurrentData(onProgress?: (message: string) => void) {
  const data = await collectCurrentData(supabase, onProgress);
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `segredo-gsm-dados-${data.exported_at.replace(/[:.]/g, '-')}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
  return Object.values(data.counts).reduce((sum, count) => sum + count, 0);
}