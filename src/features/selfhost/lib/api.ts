import { supabase } from '@/integrations/supabase/client';

const BASE = import.meta.env.VITE_SELFHOST_API_URL || '/selfhost-api';

export const isSelfHosted = () => import.meta.env.VITE_SELFHOSTED === 'true';

export async function selfhostRequest<T>(
  path: string,
  options: { method?: string; body?: unknown; token?: string; admin?: boolean; raw?: BodyInit } = {},
): Promise<T> {
  const headers: Record<string, string> = {};
  if (options.token) headers['X-Install-Token'] = options.token;
  if (options.admin) {
    const { data } = await supabase.auth.getSession();
    if (data.session) headers.Authorization = `Bearer ${data.session.access_token}`;
  }
  let body: BodyInit | undefined = options.raw;
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(options.body);
  }
  const response = await fetch(`${BASE}${path}`, { method: options.method || 'GET', headers, body });
  const text = await response.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = { error: text }; }
  if (!response.ok) throw new Error(data?.error || `Falha (${response.status})`);
  return data as T;
}

export async function downloadBackup(id: string) {
  const { data } = await supabase.auth.getSession();
  const response = await fetch(`${BASE}/backups/${encodeURIComponent(id)}/download`, {
    headers: data.session ? { Authorization: `Bearer ${data.session.access_token}` } : {},
  });
  if (!response.ok) throw new Error('Não foi possível baixar o backup');
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `segredo-gsm-${id}.sgb`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export interface BackupRow {
  id: string; scope: string; createdAt: string; appVersion: string; file: string;
  sha256: string; bytes: number; encrypted: boolean; automatic?: boolean; imported?: boolean;
}

export interface Check { id: string; label: string; ok: boolean; detail?: string }
