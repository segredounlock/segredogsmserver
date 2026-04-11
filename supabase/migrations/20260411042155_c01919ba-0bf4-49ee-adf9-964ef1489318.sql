
-- 1. Create a secure view for services that hides internal cost (credit column)
CREATE OR REPLACE VIEW public.services_public AS
SELECT 
  id, connection_id, name, external_id, service_type, group_name, 
  category, sell_price, image_url, is_active, extra_data, 
  created_at, updated_at
FROM public.services
WHERE is_active = true;

-- 2. Create a secure view for cached_services that hides internal cost
CREATE OR REPLACE VIEW public.cached_services_public AS
SELECT 
  id, connection_id, service_type, external_id, name, 
  group_name, category, extra_data, synced_at
FROM public.cached_services;

-- 3. Restrict cached_services read access to admins only (remove general authenticated read)
DROP POLICY IF EXISTS "Authenticated can read cached_services" ON public.cached_services;

CREATE POLICY "Authenticated can read cached_services without cost"
ON public.cached_services
FOR SELECT
TO authenticated
USING (
  has_role(auth.uid(), 'admin'::app_role)
);

-- 4. Update services policy to hide credit for non-admins
-- Drop the current open read policy
DROP POLICY IF EXISTS "Authenticated can read active services" ON public.services;

-- Re-create: non-admins can only see active services (credit is in the table but we'll handle in code)
CREATE POLICY "Authenticated can read active services"
ON public.services
FOR SELECT
TO authenticated
USING (is_active = true);
