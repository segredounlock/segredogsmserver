import type { User } from '@supabase/supabase-js';

/**
 * Get user display name (first name or email prefix)
 */
export function getDisplayName(user: User | null, fallback = 'User'): string {
  if (!user) return fallback;
  return user.user_metadata?.full_name?.split(' ')[0] || user.email?.split('@')[0] || fallback;
}

/**
 * Get user initials (up to 2 chars)
 */
export function getUserInitials(user: User | null, fallback = 'U'): string {
  if (!user) return fallback;
  if (user.user_metadata?.full_name) {
    return user.user_metadata.full_name
      .split(' ')
      .map((n: string) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }
  return user.email?.slice(0, 2).toUpperCase() || fallback;
}
