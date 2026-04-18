-- Recreate services_public WITHOUT security_invoker so anon can read it
-- (the view only exposes safe public columns: id, name, sell_price, group_name, image_url, etc.)
DROP VIEW IF EXISTS public.services_public CASCADE;

CREATE VIEW public.services_public AS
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

COMMENT ON VIEW public.services_public IS
'Public-safe view of active services. Excludes extra_data (provider raw payloads) and credit (wholesale cost). Runs as view owner so anon can read without RLS on base table.';
