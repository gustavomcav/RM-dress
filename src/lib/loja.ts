import { criarRoupa, type DadosRoupa, type Roupa, type Tamanho } from "@/models/roupa";

const CARRINHO_KEY = "rm-dress-carrinho-v3";

function prepararArmazenamento(): void {
  if (window.localStorage.getItem(CARRINHO_KEY) === null) {
    window.localStorage.setItem(CARRINHO_KEY, "[]");
  }
  window.localStorage.removeItem("rm-dress-catalogo-v3");
  window.localStorage.removeItem("rm-dress-servidor-importado-v1");
  window.localStorage.removeItem("rm-dress-catalogo-v1");
  window.localStorage.removeItem("rm-dress-carrinho-v1");
  window.localStorage.removeItem("rm-dress-catalogo-v2");
  window.localStorage.removeItem("rm-dress-carrinho-v2");
}

export interface ItemCarrinho {
  id: string;
  nome: string;
  foto: string;
  precoCentavos: number;
  parcelamentoTexto: string;
  produtos: { id: string; tamanho: Tamanho }[];
}

export const catalogoInicial: DadosRoupa[] = [];

async function buscarCatalogo(url: string): Promise<Roupa[]> {
  const resposta = await fetch(url, { cache: "no-store" });
  if (!resposta.ok) throw new Error("Não foi possível carregar o catálogo.");
  const dados = await resposta.json() as DadosRoupa[];
  return dados.map(criarRoupa);
}

export function lerCatalogo(): Promise<Roupa[]> {
  return buscarCatalogo("/api/roupas");
}

export function lerNovidades(): Promise<Roupa[]> {
  return buscarCatalogo("/api/novidades");
}

export function lerTodasNovidades(): Promise<Roupa[]> {
  return buscarCatalogo("/api/novidades/todas");
}

export function lerDestaques(): Promise<Roupa[]> {
  return buscarCatalogo("/api/destaques");
}

export function lerCatalogoAdmin(): Promise<Roupa[]> {
  return buscarCatalogo("/api/admin/roupas");
}

export async function salvarRoupa(roupa: Roupa): Promise<Roupa[]> {
  const resposta = await fetch("/api/admin/roupas", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(roupa.toJSON()) });
  if (!resposta.ok) throw new Error("Não foi possível salvar o catálogo.");
  const dados = await resposta.json() as DadosRoupa[];
  return dados.map(criarRoupa);
}

export async function excluirRoupa(id: string): Promise<Roupa[]> {
  const resposta = await fetch("/api/admin/roupas", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
  if (!resposta.ok) throw new Error("Não foi possível excluir a peça.");
  const dados = await resposta.json() as DadosRoupa[];
  return dados.map(criarRoupa);
}

export async function excluirRoupasVendidas(): Promise<{ excluidas: number; roupas: Roupa[] }> {
  const resposta = await fetch("/api/admin/roupas/vendidas", { method: "DELETE" });
  if (!resposta.ok) throw new Error("Não foi possível excluir as peças vendidas.");
  const { excluidas } = await resposta.json() as { excluidas: number };
  return { excluidas, roupas: await lerCatalogoAdmin() };
}

export function lerCarrinho(): ItemCarrinho[] {
  if (typeof window === "undefined") return [];
  try {
    prepararArmazenamento();
    const salvo = window.localStorage.getItem(CARRINHO_KEY);
    const dados = salvo ? JSON.parse(salvo) as ItemCarrinho[] : [];
    return Array.isArray(dados) ? dados : [];
  } catch {
    return [];
  }
}

export function salvarCarrinho(itens: ItemCarrinho[]): void {
  prepararArmazenamento();
  window.localStorage.setItem(CARRINHO_KEY, JSON.stringify(itens));
}
