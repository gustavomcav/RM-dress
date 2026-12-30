CREATE TABLE IF NOT EXISTS roupas (
  id TEXT PRIMARY KEY,
  tipo TEXT NOT NULL CHECK (tipo IN ('top', 'calcinha', 'maio', 'saida')),
  nome TEXT NOT NULL,
  preco_centavos INTEGER NOT NULL CHECK (preco_centavos > 0),
  cor TEXT NOT NULL,
  vendido BOOLEAN NOT NULL DEFAULT FALSE,
  reservado BOOLEAN NOT NULL DEFAULT FALSE,
  estampa BOOLEAN NOT NULL DEFAULT FALSE,
  tamanho TEXT NOT NULL CHECK (tamanho IN ('PP', 'P', 'M', 'G', 'GG')),
  marca TEXT NOT NULL,
  foto TEXT NOT NULL,
  data_lancamento DATE NOT NULL,
  quantidade_parcelas INTEGER NOT NULL CHECK (quantidade_parcelas BETWEEN 1 AND 12)
);
