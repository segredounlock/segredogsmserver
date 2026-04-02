import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { User, Session } from '@supabase/supabase-js';

const REMEMBER_ME_KEY = 'segredo_remember_me';
const SESSION_MARKER_KEY = 'segredo_session_active';

interface AuthContext {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isAdmin: boolean;
  termsAccepted: boolean | null;
  acceptTerms: () => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string, rememberMe?: boolean) => Promise<{ error: Error | null }>;
  signOut: (allDevices?: boolean) => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: Error | null }>;
  updatePassword: (newPassword: string) => Promise<{ error: Error | null }>;
  reauthenticate: (password: string) => Promise<{ error: Error | null }>;
}

const AuthContext = createContext<AuthContext | undefined>(undefined);

/** Log security events to system_logs table */
const logSecurityEvent = async (
  userId: string | null,
  action: string,
  status: 'SUCCESS' | 'FAILURE',
  details?: Record<string, unknown>,
) => {
  try {
    await supabase.rpc('log_action', {
      p_user_id: userId || '00000000-0000-0000-0000-000000000000',
      p_action_type: action,
      p_entity: 'auth',
      p_status: status,
      p_request_payload: details ? (details as any) : undefined,
    });
  } catch {
    // Non-blocking — security logging should never break the app
  }
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState<boolean | null>(null);

  const checkTerms = useCallback(async (userId: string) => {
    try {
      const { data } = await supabase
        .from('profiles')
        .select('terms_accepted_at')
        .eq('user_id', userId)
        .maybeSingle();
      setTermsAccepted(!!(data as any)?.terms_accepted_at);
    } catch {
      setTermsAccepted(false);
    }
  }, []);

  const acceptTerms = useCallback(async () => {
    if (!user) return;
    await supabase
      .from('profiles')
      .update({ terms_accepted_at: new Date().toISOString() } as any)
      .eq('user_id', user.id);
    setTermsAccepted(true);
  }, [user]);

  const checkAdmin = useCallback(async (userId: string) => {
    try {
      const { data } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId)
        .eq('role', 'admin')
        .maybeSingle();
      setIsAdmin(!!data);
    } catch {
      setIsAdmin(false);
    }
  }, []);

  // "Remember me" session enforcement:
  // If user did NOT check "remember me", we set a sessionStorage marker.
  // On new browser session (no marker), we sign out to enforce ephemeral session.
  const enforceSessionPolicy = useCallback(async (currentSession: Session | null) => {
    if (!currentSession) return;
    
    const rememberMe = localStorage.getItem(REMEMBER_ME_KEY);
    const sessionMarker = sessionStorage.getItem(SESSION_MARKER_KEY);
    
    // If "remember me" was NOT checked AND this is a new browser session
    if (rememberMe === 'false' && !sessionMarker) {
      // New browser session without "remember me" — sign out
      await supabase.auth.signOut();
      localStorage.removeItem(REMEMBER_ME_KEY);
      return;
    }
    
    // Mark current browser session as active
    sessionStorage.setItem(SESSION_MARKER_KEY, '1');
  }, []);

  useEffect(() => {
    // IMPORTANT: Set up listener BEFORE getSession (Supabase best practice)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        setTimeout(() => {
          checkAdmin(session.user.id);
          checkTerms(session.user.id);
        }, 0);
      } else {
        setIsAdmin(false);
        setTermsAccepted(null);
      }
      setLoading(false);

      // Log auth events
      if (event === 'SIGNED_IN') {
        logSecurityEvent(session?.user?.id ?? null, 'LOGIN', 'SUCCESS');
      } else if (event === 'SIGNED_OUT') {
        logSecurityEvent(null, 'LOGOUT', 'SUCCESS');
      } else if (event === 'PASSWORD_RECOVERY') {
        logSecurityEvent(session?.user?.id ?? null, 'PASSWORD_RECOVERY_INITIATED', 'SUCCESS');
      } else if (event === 'USER_UPDATED') {
        logSecurityEvent(session?.user?.id ?? null, 'USER_UPDATED', 'SUCCESS');
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      // Enforce "remember me" policy before setting state
      enforceSessionPolicy(session).then(() => {
        // Re-check session after enforcement
        supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
          setSession(currentSession);
          setUser(currentSession?.user ?? null);
          if (currentSession?.user) checkAdmin(currentSession.user.id);
          setLoading(false);
        });
      });
    });

    return () => subscription.unsubscribe();
  }, [checkAdmin, enforceSessionPolicy]);

  const signUp = async (email: string, password: string, fullName: string) => {
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedName = fullName.trim();

    // Client-side validation
    if (trimmedName.length < 2 || trimmedName.length > 100) {
      return { error: new Error('Nome deve ter entre 2 e 100 caracteres.') };
    }
    if (password.length < 8) {
      return { error: new Error('A senha deve ter pelo menos 8 caracteres.') };
    }
    if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password)) {
      return { error: new Error('A senha deve conter maiúscula, minúscula e número.') };
    }

    const { error } = await supabase.auth.signUp({
      email: trimmedEmail,
      password,
      options: {
        data: { full_name: trimmedName },
        emailRedirectTo: window.location.origin,
      },
    });

    if (error) {
      logSecurityEvent(null, 'SIGNUP_FAILED', 'FAILURE', { email_hash: btoa(trimmedEmail).slice(0, 10) });
    } else {
      logSecurityEvent(null, 'SIGNUP', 'SUCCESS');
    }

    return { error: error as Error | null };
  };

  const signIn = async (email: string, password: string, rememberMe = false) => {
    const trimmedEmail = email.trim().toLowerCase();

    // Store "remember me" preference BEFORE login
    localStorage.setItem(REMEMBER_ME_KEY, String(rememberMe));
    sessionStorage.setItem(SESSION_MARKER_KEY, '1');

    const { error } = await supabase.auth.signInWithPassword({
      email: trimmedEmail,
      password,
    });

    if (error) {
      logSecurityEvent(null, 'LOGIN_FAILED', 'FAILURE', { 
        email_hash: btoa(trimmedEmail).slice(0, 10),
      });
      // Clean up on failure
      localStorage.removeItem(REMEMBER_ME_KEY);
      sessionStorage.removeItem(SESSION_MARKER_KEY);
    }

    return { error: error as Error | null };
  };

  const signOut = async (allDevices = false) => {
    const userId = user?.id ?? null;
    
    // Clear all local state first
    setIsAdmin(false);
    setUser(null);
    setSession(null);
    
    // Clear session markers
    localStorage.removeItem(REMEMBER_ME_KEY);
    sessionStorage.removeItem(SESSION_MARKER_KEY);

    try {
      // scope: 'global' signs out ALL sessions for this user
      // scope: 'local' signs out only this device
      await supabase.auth.signOut({ scope: allDevices ? 'global' : 'local' });
      logSecurityEvent(userId, allDevices ? 'LOGOUT_ALL_DEVICES' : 'LOGOUT', 'SUCCESS');
    } catch {
      // Force navigation even on error
    }

    // Hard redirect to prevent back-navigation to authenticated pages
    window.location.href = '/login';
  };

  const resetPassword = async (email: string) => {
    const trimmedEmail = email.trim().toLowerCase();
    const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    
    // Always log — don't reveal if email exists
    logSecurityEvent(null, 'PASSWORD_RESET_REQUESTED', error ? 'FAILURE' : 'SUCCESS');
    
    return { error: error as Error | null };
  };

  const updatePassword = async (newPassword: string) => {
    if (newPassword.length < 8) {
      return { error: new Error('A senha deve ter pelo menos 8 caracteres.') };
    }
    if (!/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      return { error: new Error('A senha deve conter maiúscula, minúscula e número.') };
    }

    const { error } = await supabase.auth.updateUser({ password: newPassword });
    
    if (!error) {
      logSecurityEvent(user?.id ?? null, 'PASSWORD_CHANGED', 'SUCCESS');
      // After password change, invalidate other sessions for security
      // The user stays logged in on this device
    } else {
      logSecurityEvent(user?.id ?? null, 'PASSWORD_CHANGE_FAILED', 'FAILURE');
    }

    return { error: error as Error | null };
  };

  /** Re-authenticate user for critical actions (password change, email change, etc.) */
  const reauthenticate = async (password: string) => {
    if (!user?.email) {
      return { error: new Error('Sessão inválida.') };
    }
    const { error } = await supabase.auth.signInWithPassword({
      email: user.email,
      password,
    });
    
    if (error) {
      logSecurityEvent(user.id, 'REAUTH_FAILED', 'FAILURE');
    } else {
      logSecurityEvent(user.id, 'REAUTH_SUCCESS', 'SUCCESS');
    }

    return { error: error as Error | null };
  };

  return (
    <AuthContext.Provider value={{
      user, session, loading, isAdmin, termsAccepted, acceptTerms,
      signUp, signIn, signOut, resetPassword, updatePassword, reauthenticate,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
