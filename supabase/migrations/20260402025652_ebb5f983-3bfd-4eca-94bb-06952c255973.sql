-- Fix: Profiles readable by ALL authenticated → restrict to own profile only
DROP POLICY IF EXISTS "Authenticated can view profiles" ON public.profiles;

CREATE POLICY "Users can view their own profile"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all profiles"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Fix: system_logs INSERT open to any authenticated → restrict to service_role only
DROP POLICY IF EXISTS "Authenticated can insert own logs" ON public.system_logs;

-- Fix: system_logs SELECT by users exposes sensitive payloads → remove user access
DROP POLICY IF EXISTS "Users can view own logs" ON public.system_logs;