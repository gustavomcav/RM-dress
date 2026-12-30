CREATE TABLE IF NOT EXISTS roupas (
  id TEXT PRIMARY KEY,
  tipo TEXT NOT NULL CHECK (tipo IN ('top', 'calcinha', 'maio', 'saida')),
  nome TEXT NOT NULL,
  preco_centavos INTEGER NOT NULL CHECK (preco_centavos > 0),
  cor TEXT NOT NULL,
  vendido BOOLEAN NOT NULL DEFAULT FALSE,
  reservado BOOLEAN NOT NULL DEFAULT FALSE,
  reserva_checkout_id TEXT,
  estampa BOOLEAN NOT NULL DEFAULT FALSE,
  tamanho TEXT NOT NULL CHECK (tamanho IN ('PP', 'P', 'M', 'G', 'GG')),
  marca TEXT NOT NULL,
  foto TEXT NOT NULL,
  data_lancamento DATE NOT NULL,
  quantidade_parcelas INTEGER NOT NULL CHECK (quantidade_parcelas BETWEEN 1 AND 12)
);

CREATE TABLE IF NOT EXISTS checkout_reservas (
  checkout_id TEXT PRIMARY KEY,
  roupa_ids TEXT[] NOT NULL,
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'PAID', 'CANCELED', 'EXPIRED')),
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS asaas_webhook_eventos (
  event_id TEXT PRIMARY KEY,
  checkout_id TEXT NOT NULL,
  evento TEXT NOT NULL,
  recebido_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
