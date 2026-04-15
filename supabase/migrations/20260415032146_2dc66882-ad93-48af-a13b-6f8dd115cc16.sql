
-- 1. Install pgcrypto
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 2. Fix orders RLS: drop public policies, recreate as authenticated
DROP POLICY IF EXISTS "Users can view their own orders" ON public.orders;
DROP POLICY IF EXISTS "Users can create their own orders" ON public.orders;

CREATE POLICY "Users can view their own orders" ON public.orders
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own orders" ON public.orders
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- 3. Fix cached_services duplicate SELECT policy (identical to admin ALL)
DROP POLICY IF EXISTS "Authenticated can read cached_services without cost" ON public.cached_services;
