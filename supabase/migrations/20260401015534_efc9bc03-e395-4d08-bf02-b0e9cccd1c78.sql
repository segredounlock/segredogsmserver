
-- Tabela para armazenar múltiplas conexões DhruFusion API
CREATE TABLE public.api_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  api_url TEXT NOT NULL,
  username TEXT NOT NULL,
  api_key TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_sync_at TIMESTAMP WITH TIME ZONE,
  last_error TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela para armazenar serviços sincronizados de todas as APIs
CREATE TABLE public.cached_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  connection_id UUID REFERENCES public.api_connections(id) ON DELETE CASCADE NOT NULL,
  service_type TEXT NOT NULL CHECK (service_type IN ('imei', 'file')),
  external_id TEXT NOT NULL,
  name TEXT NOT NULL,
  credit NUMERIC,
  group_name TEXT,
  extra_data JSONB DEFAULT '{}'::jsonb,
  synced_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(connection_id, service_type, external_id)
);

-- RLS
ALTER TABLE public.api_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cached_services ENABLE ROW LEVEL SECURITY;

-- Somente admins podem ver/gerenciar conexões API
CREATE POLICY "Admins can manage api_connections" ON public.api_connections
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Serviços sincronizados: admins gerenciam, todos autenticados podem ler
CREATE POLICY "Admins can manage cached_services" ON public.cached_services
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Authenticated can read cached_services" ON public.cached_services
  FOR SELECT TO authenticated
  USING (true);

-- Trigger para updated_at
CREATE TRIGGER update_api_connections_updated_at
  BEFORE UPDATE ON public.api_connections
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
