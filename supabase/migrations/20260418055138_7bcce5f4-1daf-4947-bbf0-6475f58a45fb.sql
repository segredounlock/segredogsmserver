-- ============================================================
-- FASE 1: Correção de vazamento de credenciais em services.extra_data
-- ============================================================

-- 1) SANITIZAÇÃO RETROATIVA: remover campos sensíveis do extra_data
--    Campos a remover: ACCOUNTINFO (contém email + saldo da conta DhruFusion),
--    LIST (estrutura inteira da resposta crua), mail, creditraw, currency
UPDATE public.services
SET extra_data = (extra_data - 'ACCOUNTINFO' - 'LIST' - 'mail' - 'creditraw' - 'currency' - 'ACCOUNT' - 'BALANCE')
WHERE extra_data IS NOT NULL
  AND (
    extra_data ? 'ACCOUNTINFO'
    OR extra_data ? 'LIST'
    OR extra_data ? 'mail'
    OR extra_data ? 'creditraw'
    OR extra_data ? 'currency'
    OR extra_data ? 'ACCOUNT'
    OR extra_data ? 'BALANCE'
  );

UPDATE public.cached_services
SET extra_data = (extra_data - 'ACCOUNTINFO' - 'LIST' - 'mail' - 'creditraw' - 'currency' - 'ACCOUNT' - 'BALANCE')
WHERE extra_data IS NOT NULL
  AND (
    extra_data ? 'ACCOUNTINFO'
    OR extra_data ? 'LIST'
    OR extra_data ? 'mail'
    OR extra_data ? 'creditraw'
    OR extra_data ? 'currency'
    OR extra_data ? 'ACCOUNT'
    OR extra_data ? 'BALANCE'
  );

-- 2) REMOVER POLICIES PÚBLICAS de services que expõem extra_data inteiro
DROP POLICY IF EXISTS "Public can read active services" ON public.services;
DROP POLICY IF EXISTS "Authenticated can read active services" ON public.services;

-- 3) RECRIAR VIEW services_public com SECURITY INVOKER e SEM extra_data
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

-- Permitir leitura pública da view (sem extra_data, sem credit/cost)
GRANT SELECT ON public.services_public TO anon, authenticated;

-- 4) Manter policies de admin na tabela services (já existem) e adicionar
--    policy mínima para authenticated lerem extra_data via tabela direta
--    APENAS quando precisarem dos campos extras de formulário (CUSTOM, MAXQNT, etc)
--    — mas SEM ACCOUNTINFO/LIST que já foram removidos do dado em si.
CREATE POLICY "Authenticated can read active services for orders"
ON public.services
FOR SELECT
TO authenticated
USING (is_active = true);

-- Comentário para auditoria
COMMENT ON VIEW public.services_public IS
'Public-safe view of services. Excludes extra_data (which may contain provider response payloads) and credit (wholesale cost). Use this for landing page / unauthenticated browsing.';
