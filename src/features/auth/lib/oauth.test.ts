import { describe, expect, it } from 'vitest';
import { resolveOAuthMode } from './oauth';

describe('modo de autenticação social', () => {
  it('usa o Supabase próprio na instalação independente', () => {
    expect(resolveOAuthMode('true')).toBe('supabase');
  });

  it('preserva o fluxo atual fora da instalação independente', () => {
    expect(resolveOAuthMode(undefined)).toBe('lovable');
    expect(resolveOAuthMode('false')).toBe('lovable');
  });
});
