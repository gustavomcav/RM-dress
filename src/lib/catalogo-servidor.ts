import "server-only";

import { neon } from "@neondatabase/serverless";
import { formatarPreco, tamanhos, type DadosRoupa, type RoupaDaApi, type TipoRoupa } from "@/models/roupa";

const tipos: TipoRoupa[] = ["top", "calcinha", "maio", "saida"];

function banco() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL não configurada.");
  return neon(process.env.DATABASE_URL);
}

function mapearRoupa(row: Record<string, unknown>): DadosRoupa {
  return {
    id: String(row.id),
    tipo: row.tipo as TipoRoupa,
    nome: String(row.nome),
    precoCentavos: Number(row.preco_centavos),
    cor: String(row.cor),
    vendido: Boolean(row.vendido),
    reservado: Boolean(row.reservado),
    estampa: Boolean(row.estampa),
    tamanho: row.tamanho as DadosRoupa["tamanho"],
    marca: String(row.marca),
    foto: String(row.foto),
    dataLancamento: row.data_lancamento instanceof Date
      ? row.data_lancamento.toISOString().slice(0, 10)
      : String(row.data_lancamento).slice(0, 10),
    quantidadeParcelas: Number(row.quantidade_parcelas),
  };
}

export async function lerTodas(): Promise<DadosRoupa[]> {
  const rows = await banco()`SELECT id, tipo, nome, preco_centavos, cor, vendido, reservado, estampa,
    tamanho, marca, foto, data_lancamento, quantidade_parcelas
    FROM roupas ORDER BY data_lancamento DESC, id DESC`;
  return rows.map(mapearRoupa);
}

export async function salvarRoupa(roupa: DadosRoupa): Promise<DadosRoupa[]> {
  await banco()`INSERT INTO roupas (id, tipo, nome, preco_centavos, cor, vendido, reservado, estampa,
    tamanho, marca, foto, data_lancamento, quantidade_parcelas)
    VALUES (${roupa.id}, ${roupa.tipo}, ${roupa.nome}, ${roupa.precoCentavos}, ${roupa.cor},
    ${roupa.vendido}, ${roupa.reservado}, ${roupa.estampa}, ${roupa.tamanho}, ${roupa.marca}, ${roupa.foto},
    ${roupa.dataLancamento}, ${roupa.quantidadeParcelas})
    ON CONFLICT (id) DO UPDATE SET tipo = EXCLUDED.tipo, nome = EXCLUDED.nome,
    preco_centavos = EXCLUDED.preco_centavos, cor = EXCLUDED.cor, vendido = EXCLUDED.vendido,
    reservado = EXCLUDED.reservado,
    reserva_checkout_id = CASE WHEN EXCLUDED.reservado THEN roupas.reserva_checkout_id ELSE NULL END,
    estampa = EXCLUDED.estampa, tamanho = EXCLUDED.tamanho, marca = EXCLUDED.marca,
    foto = EXCLUDED.foto, data_lancamento = EXCLUDED.data_lancamento,
    quantidade_parcelas = EXCLUDED.quantidade_parcelas`;
  return lerTodas();
}

export async function excluirRoupa(id: string): Promise<DadosRoupa[]> {
  await banco()`DELETE FROM roupas WHERE id = ${id}`;
  return lerTodas();
}

export async function excluirRoupasVendidas(): Promise<number> {
  const excluidas = await banco()`DELETE FROM roupas WHERE vendido = TRUE RETURNING id`;
  return excluidas.length;
}

export function validarRoupas(valor: unknown): valor is DadosRoupa[] {
  if (!Array.isArray(valor)) return false;
  const ids = new Set<string>();
  return valor.every((roupa) => {
    if (!roupa || typeof roupa !== "object") return false;
    const item = roupa as Record<string, unknown>;
    if (typeof item.id !== "string" || !item.id || ids.has(item.id)) return false;
    ids.add(item.id);
    return tipos.includes(item.tipo as TipoRoupa) &&
      typeof item.nome === "string" && !!item.nome.trim() &&
      Number.isSafeInteger(item.precoCentavos) && (item.precoCentavos as number) > 0 &&
      typeof item.cor === "string" && typeof item.marca === "string" &&
      typeof item.reservado === "boolean" &&
      typeof item.foto === "string" && !!item.foto &&
      typeof item.dataLancamento === "string" &&
      typeof item.vendido === "boolean" && !(item.vendido && item.reservado) &&
      typeof item.estampa === "boolean" &&
      tamanhos.includes(item.tamanho as typeof tamanhos[number]) &&
      Number.isInteger(item.quantidadeParcelas) && (item.quantidadeParcelas as number) >= 1 && (item.quantidadeParcelas as number) <= 12;
  });
}

export function calcularParcelamento(precoCentavos: number, quantidadeParcelas: number): string {
  const parcelas = Math.max(1, Math.floor(quantidadeParcelas));
  const valorParcelaCentavos = Math.round(precoCentavos / parcelas);
  return `ou ${parcelas}x de ${formatarPreco(valorParcelaCentavos)} sem juros`;
}

export function apresentar(roupa: DadosRoupa): RoupaDaApi {
  return { ...roupa, parcelamentoTexto: calcularParcelamento(roupa.precoCentavos, roupa.quantidadeParcelas) };
}

export async function listarNovidades(limite: number): Promise<RoupaDaApi[]> {
  return (await lerTodas()).filter((roupa) => !roupa.vendido && !roupa.reservado)
    .sort((a, b) => b.dataLancamento.localeCompare(a.dataLancamento) || b.id.localeCompare(a.id))
    .slice(0, limite).map(apresentar);
}

export async function listarDestaques(limite: number): Promise<RoupaDaApi[]> {
  return (await lerTodas()).filter((roupa) => !roupa.vendido && !roupa.reservado)
    .sort((a, b) => b.precoCentavos - a.precoCentavos || b.dataLancamento.localeCompare(a.dataLancamento) || b.id.localeCompare(a.id))
    .slice(0, limite).map(apresentar);
}

export async function cotar(ids: string[]): Promise<{ precoCentavos: number; parcelamentoTexto: string } | null> {
  if (!ids.length || new Set(ids).size !== ids.length) return null;
  const catalogo = await lerTodas();
  const roupas = ids.map((id) => catalogo.find((roupa) => roupa.id === id));
  if (roupas.some((roupa) => !roupa || roupa.vendido || roupa.reservado)) return null;
  const validas = roupas as DadosRoupa[];
  const precoCentavos = validas.reduce((total, roupa) => total + roupa.precoCentavos, 0);
  const parcelas = Math.min(...validas.map((roupa) => roupa.quantidadeParcelas));
  return { precoCentavos, parcelamentoTexto: calcularParcelamento(precoCentavos, parcelas) };
}

export async function reservarRoupas(checkoutId: string, roupas: DadosRoupa[]): Promise<boolean> {
  if (!roupas.length || new Set(roupas.map((roupa) => roupa.id)).size !== roupas.length) return false;
  const esperado = JSON.stringify(roupas.map(({ id, nome, precoCentavos, tamanho, marca }) => ({
    id, nome, preco_centavos: precoCentavos, tamanho, marca,
  })));
  const [resultado] = await banco()`
    WITH disponiveis AS MATERIALIZED (
      SELECT r.id FROM roupas r
      JOIN jsonb_to_recordset(${esperado}::jsonb)
        AS e(id text, nome text, preco_centavos integer, tamanho text, marca text)
        ON r.id = e.id AND r.nome = e.nome AND r.preco_centavos = e.preco_centavos
          AND r.tamanho = e.tamanho AND r.marca = e.marca
      WHERE r.vendido = FALSE AND r.reservado = FALSE
      ORDER BY r.id
      FOR UPDATE OF r
    ), atualizadas AS (
      UPDATE roupas SET reservado = TRUE, reserva_checkout_id = ${checkoutId}
      WHERE id IN (SELECT id FROM disponiveis)
        AND (SELECT count(*) FROM disponiveis) = ${roupas.length}
      RETURNING id
    ), registro AS (
      INSERT INTO checkout_reservas (checkout_id, roupa_ids)
      SELECT ${checkoutId}, array_agg(id) FROM atualizadas
      HAVING count(*) = ${roupas.length}
      RETURNING checkout_id
    )
    SELECT count(*)::int AS total FROM registro`;
  return Number(resultado.total) === 1;
}

export async function checkoutEstaAtivo(checkoutId: string): Promise<boolean> {
  const [resultado] = await banco()`SELECT EXISTS (
    SELECT 1 FROM checkout_reservas WHERE checkout_id = ${checkoutId} AND status = 'ACTIVE'
  ) AS ativo`;
  return Boolean(resultado.ativo);
}

export async function aplicarEventoCheckout(eventId: string, checkoutId: string, evento: "CHECKOUT_PAID" | "CHECKOUT_CANCELED" | "CHECKOUT_EXPIRED") {
  const status = evento === "CHECKOUT_PAID" ? "PAID" : evento === "CHECKOUT_CANCELED" ? "CANCELED" : "EXPIRED";
  const [resultado] = await banco()`
    WITH novo_evento AS (
      INSERT INTO asaas_webhook_eventos (event_id, checkout_id, evento)
      VALUES (${eventId}, ${checkoutId}, ${evento})
      ON CONFLICT (event_id) DO NOTHING
      RETURNING event_id
    ), transicao AS (
      UPDATE checkout_reservas SET status = ${status}
      WHERE checkout_id = ${checkoutId} AND status = 'ACTIVE'
        AND EXISTS (SELECT 1 FROM novo_evento)
      RETURNING roupa_ids
    ), atualizadas AS (
      UPDATE roupas
      SET vendido = CASE WHEN ${status} = 'PAID' THEN TRUE ELSE vendido END,
          reservado = FALSE, reserva_checkout_id = NULL
      WHERE reserva_checkout_id = ${checkoutId}
        AND id IN (SELECT unnest(roupa_ids) FROM transicao)
      RETURNING id
    )
    SELECT (SELECT count(*)::int FROM novo_evento) AS novo,
           (SELECT count(*)::int FROM atualizadas) AS roupas_atualizadas`;
  return { novo: Number(resultado.novo) === 1, roupasAtualizadas: Number(resultado.roupas_atualizadas) };
}
