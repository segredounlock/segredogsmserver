import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable/index';

export type OAuthProvider = 'google' | 'apple';
export type OAuthMode = 'supabase' | 'lovable';

export function resolveOAuthMode(selfHostedFlag?: string): OAuthMode {
  return selfHostedFlag === 'true' ? 'supabase' : 'lovable';
}

export async function signInWithOAuthProvider(provider: OAuthProvider) {
  if (resolveOAuthMode(import.meta.env.VITE_SELFHOSTED) === 'supabase') {
    return supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: window.location.origin },
    });
  }
  return lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
}
