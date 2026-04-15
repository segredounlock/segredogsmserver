-- Fix: inserir saldo para o admin que não foi criado pelo trigger
INSERT INTO public.user_balances (user_id, balance, currency)
VALUES ('78d1a410-dea1-431c-be64-b77b3e2bad49', 0, 'USD')
ON CONFLICT (user_id) DO NOTHING;