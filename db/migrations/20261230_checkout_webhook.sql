ALTER TABLE public.roupas ADD COLUMN IF NOT EXISTS reserva_checkout_id TEXT;
CREATE TABLE IF NOT EXISTS public.checkout_reservas (
  checkout_id TEXT PRIMARY KEY,
  roupa_ids TEXT[] NOT NULL,
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'PAID', 'CANCELED', 'EXPIRED')),
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS public.asaas_webhook_eventos (
  event_id TEXT PRIMARY KEY,
  checkout_id TEXT NOT NULL,
  evento TEXT NOT NULL,
  recebido_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
