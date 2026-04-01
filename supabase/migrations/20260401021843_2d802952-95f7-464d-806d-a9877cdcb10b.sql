-- 1. Add reseller role
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'reseller';

-- 2. System Logs table
CREATE TABLE public.system_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  user_id uuid,
  action_type text NOT NULL,
  entity text NOT NULL,
  entity_id text,
  status text NOT NULL DEFAULT 'SUCCESS',
  request_payload jsonb DEFAULT '{}'::jsonb,
  response_payload jsonb DEFAULT '{}'::jsonb,
  error_message text,
  error_category text,
  ip_address text,
  user_agent text,
  response_time_ms integer
);

ALTER TABLE public.system_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view all logs"
  ON public.system_logs FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can view own logs"
  ON public.system_logs FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Service role can insert logs"
  ON public.system_logs FOR INSERT TO service_role
  WITH CHECK (true);

CREATE POLICY "Authenticated can insert own logs"
  ON public.system_logs FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_system_logs_user ON public.system_logs(user_id);
CREATE INDEX idx_system_logs_action ON public.system_logs(action_type);
CREATE INDEX idx_system_logs_entity ON public.system_logs(entity);
CREATE INDEX idx_system_logs_created ON public.system_logs(created_at DESC);

-- 3. Audit Trail table
CREATE TABLE public.audit_trail (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  entity text NOT NULL,
  entity_id text NOT NULL,
  change_type text NOT NULL,
  before_value jsonb,
  after_value jsonb,
  changed_by uuid,
  description text
);

ALTER TABLE public.audit_trail ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view audit trail"
  ON public.audit_trail FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Service role can insert audit"
  ON public.audit_trail FOR INSERT TO service_role
  WITH CHECK (true);

CREATE INDEX idx_audit_entity ON public.audit_trail(entity, entity_id);
CREATE INDEX idx_audit_created ON public.audit_trail(created_at DESC);

-- 4. User Balances table
CREATE TABLE public.user_balances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  balance numeric(12,2) NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'USD',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.user_balances ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own balance"
  ON public.user_balances FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all balances"
  ON public.user_balances FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Service role can manage balances"
  ON public.user_balances FOR ALL TO service_role
  USING (true) WITH CHECK (true);

-- 5. Balance Transactions table
CREATE TABLE public.balance_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  amount numeric(12,2) NOT NULL,
  type text NOT NULL,
  description text,
  reference_id text,
  balance_before numeric(12,2) NOT NULL,
  balance_after numeric(12,2) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.balance_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own transactions"
  ON public.balance_transactions FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all transactions"
  ON public.balance_transactions FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Service role can insert transactions"
  ON public.balance_transactions FOR INSERT TO service_role
  WITH CHECK (true);

CREATE INDEX idx_balance_tx_user ON public.balance_transactions(user_id);
CREATE INDEX idx_balance_tx_created ON public.balance_transactions(created_at DESC);

-- 6. Atomic balance adjustment function (with row lock + audit)
CREATE OR REPLACE FUNCTION public.adjust_balance(
  p_user_id uuid,
  p_amount numeric,
  p_type text,
  p_description text DEFAULT NULL,
  p_reference_id text DEFAULT NULL,
  p_changed_by uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  v_current_balance numeric;
  v_new_balance numeric;
  v_balance_id uuid;
BEGIN
  -- Validate type
  IF p_type NOT IN ('credit', 'debit') THEN
    RAISE EXCEPTION 'Invalid type: %. Must be credit or debit', p_type;
  END IF;

  IF p_amount <= 0 THEN
    RAISE EXCEPTION 'Amount must be positive: %', p_amount;
  END IF;

  -- Create balance record if not exists
  INSERT INTO public.user_balances (user_id)
  VALUES (p_user_id)
  ON CONFLICT (user_id) DO NOTHING;

  -- Lock the row to prevent double-spend
  SELECT id, balance INTO v_balance_id, v_current_balance
  FROM public.user_balances
  WHERE user_id = p_user_id
  FOR UPDATE;

  -- Calculate new balance
  IF p_type = 'credit' THEN
    v_new_balance := v_current_balance + p_amount;
  ELSE
    IF v_current_balance < p_amount THEN
      RAISE EXCEPTION 'Insufficient balance. Current: %, Required: %', v_current_balance, p_amount;
    END IF;
    v_new_balance := v_current_balance - p_amount;
  END IF;

  -- Update balance
  UPDATE public.user_balances
  SET balance = v_new_balance, updated_at = now()
  WHERE id = v_balance_id;

  -- Record transaction
  INSERT INTO public.balance_transactions (user_id, amount, type, description, reference_id, balance_before, balance_after)
  VALUES (p_user_id, p_amount, p_type, p_description, p_reference_id, v_current_balance, v_new_balance);

  -- Audit trail
  INSERT INTO public.audit_trail (entity, entity_id, change_type, before_value, after_value, changed_by, description)
  VALUES (
    'balance',
    p_user_id::text,
    'UPDATE',
    jsonb_build_object('balance', v_current_balance),
    jsonb_build_object('balance', v_new_balance),
    COALESCE(p_changed_by, auth.uid()),
    COALESCE(p_description, p_type || ' ' || p_amount)
  );

  RETURN jsonb_build_object(
    'success', true,
    'balance_before', v_current_balance,
    'balance_after', v_new_balance,
    'amount', p_amount,
    'type', p_type
  );
END;
$$;

-- 7. Helper: log_action function for edge functions
CREATE OR REPLACE FUNCTION public.log_action(
  p_user_id uuid,
  p_action_type text,
  p_entity text,
  p_entity_id text DEFAULT NULL,
  p_status text DEFAULT 'SUCCESS',
  p_request_payload jsonb DEFAULT NULL,
  p_response_payload jsonb DEFAULT NULL,
  p_error_message text DEFAULT NULL,
  p_error_category text DEFAULT NULL,
  p_ip_address text DEFAULT NULL,
  p_response_time_ms integer DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  v_id uuid;
BEGIN
  INSERT INTO public.system_logs (
    user_id, action_type, entity, entity_id, status,
    request_payload, response_payload, error_message, error_category,
    ip_address, response_time_ms
  ) VALUES (
    p_user_id, p_action_type, p_entity, p_entity_id, p_status,
    p_request_payload, p_response_payload, p_error_message, p_error_category,
    p_ip_address, p_response_time_ms
  )
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

-- 8. Auto-create balance on new user
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, email, display_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email));
  
  INSERT INTO public.user_balances (user_id)
  VALUES (NEW.id);
  
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user');
  
  RETURN NEW;
END;
$$;
