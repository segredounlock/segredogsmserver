
-- Tabela de serviços próprios da loja (catálogo local)
CREATE TABLE public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  connection_id uuid REFERENCES public.api_connections(id) ON DELETE CASCADE NOT NULL,
  service_type text NOT NULL DEFAULT 'imei',
  external_id text NOT NULL,
  name text NOT NULL,
  credit numeric DEFAULT NULL,
  sell_price numeric DEFAULT NULL,
  group_name text DEFAULT NULL,
  is_active boolean NOT NULL DEFAULT true,
  extra_data jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage services"
  ON public.services FOR ALL
  TO authenticated
  USING (has_role(auth.uid(), 'admin'))
  WITH CHECK (has_role(auth.uid(), 'admin'));

CREATE POLICY "Authenticated can read active services"
  ON public.services FOR SELECT
  TO authenticated
  USING (is_active = true);

-- Trigger updated_at
CREATE TRIGGER update_services_updated_at
  BEFORE UPDATE ON public.services
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
