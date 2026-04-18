DROP VIEW IF EXISTS public.services_public CASCADE;

CREATE VIEW public.services_public
WITH (security_invoker = true)
AS
SELECT
  id,
  service_type,
  external_id,
  name,
  sell_price,
  group_name,
  image_url,
  category,
  is_active,
  connection_id,
  created_at,
  updated_at
FROM public.services
WHERE is_active = true;

GRANT SELECT ON public.services_public TO anon, authenticated;

-- Re-add public read policy on base table so the security-invoker view works for anon.
-- The view only EXPOSES safe columns; even if someone queries `services` directly,
-- extra_data was already sanitized in the previous migration.
DROP POLICY IF EXISTS "Public can read active services" ON public.services;
CREATE POLICY "Public can read active services"
ON public.services
FOR SELECT
TO anon
USING (is_active = true);
