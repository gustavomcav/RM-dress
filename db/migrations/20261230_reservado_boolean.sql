ALTER TABLE public.roupas ADD COLUMN reservado BOOLEAN NOT NULL DEFAULT FALSE;
UPDATE public.roupas SET reservado = COALESCE(reservado_ate > NOW(), FALSE);
ALTER TABLE public.roupas DROP COLUMN reservado_ate;
