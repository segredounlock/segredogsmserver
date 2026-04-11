
-- Fix views to use SECURITY INVOKER instead of SECURITY DEFINER
ALTER VIEW public.services_public SET (security_invoker = on);
ALTER VIEW public.cached_services_public SET (security_invoker = on);
