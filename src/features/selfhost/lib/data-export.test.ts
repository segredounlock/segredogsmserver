import { describe, expect, it, vi } from 'vitest';
vi.mock('@/integrations/supabase/client', () => ({ supabase: {} }));
import { collectCurrentData, EXPORT_TABLES } from './data-export';

function mockClient(options: { admin?: boolean; fail?: boolean; cap?: number; empty?: boolean; signedOut?: boolean } = {}) {
  const offsets: number[] = [];
  const from = vi.fn(() => ({
    select: () => ({ order: () => ({ range: async (offset: number) => {
      offsets.push(offset);
      const total = options.empty ? 0 : 5;
      return {
        data: Array.from({ length: Math.max(0, Math.min(options.cap ?? 2, total - offset)) }, (_, i) => ({ id: `${offset + i}` })),
        count: total, error: options.fail ? { message: 'erro' } : null,
      };
    } }) }),
  }));
  return {
    client: { auth: { getUser: async () => ({ data: { user: options.signedOut ? null : { id: 'admin' } }, error: null }) }, rpc: async () => ({ data: options.admin ?? true, error: null }), from } as unknown as Parameters<typeof collectCurrentData>[0],
    from, offsets,
  };
}

describe('exportação dos dados atuais', () => {
  it('exporta todas as cinco tabelas mesmo quando o servidor limita cada página', async () => {
    const { client, from, offsets } = mockClient();
    const result = await collectCurrentData(client);
    expect(Object.keys(result.tables)).toEqual([...EXPORT_TABLES]);
    for (const table of EXPORT_TABLES) {
      expect(result.tables[table]).toHaveLength(5);
      expect(result.counts[table]).toBe(5);
      expect(from).toHaveBeenCalledWith(table);
    }
    expect(offsets).toEqual(EXPORT_TABLES.flatMap(() => [0, 2, 4]));
  });
  it('bloqueia quem não é administrador antes de ler dados', async () => {
    const { client, from } = mockClient({ admin: false });
    await expect(collectCurrentData(client)).rejects.toThrow('Somente administradores');
    expect(from).not.toHaveBeenCalled();
  });
  it('bloqueia sessão ausente', async () => {
    const { client, from } = mockClient({ signedOut: true });
    await expect(collectCurrentData(client)).rejects.toThrow('Entre novamente');
    expect(from).not.toHaveBeenCalled();
  });
  it('não entrega exportação parcial quando uma leitura falha', async () => {
    await expect(collectCurrentData(mockClient({ fail: true }).client)).rejects.toThrow('Nenhum arquivo foi gerado');
  });
  it('aceita tabelas vazias sem inventar registros', async () => {
    const result = await collectCurrentData(mockClient({ empty: true }).client);
    expect(Object.values(result.counts)).toEqual([0, 0, 0, 0, 0]);
  });
  it('rejeita páginas vazias se ainda faltam registros', async () => {
    await expect(collectCurrentData(mockClient({ cap: 0 }).client)).rejects.toThrow('ficou incompleta');
  });
});