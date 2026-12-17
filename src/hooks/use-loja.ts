"use client";

import { useEffect, useState } from "react";
import { type Roupa } from "@/models/roupa";
import { lerCarrinho, lerCatalogo, salvarCarrinho, type ItemCarrinho } from "@/lib/loja";

export interface Cotacao {
  precoCentavos: number;
  parcelamentoTexto: string;
}

export async function cotar(ids: string[]): Promise<Cotacao | null> {
  if (!ids.length) return null;
  const resposta = await fetch("/api/cotacao", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids }) });
  return resposta.ok ? await resposta.json() as Cotacao : null;
}

export function useLoja() {
  const [roupas, setRoupas] = useState<Roupa[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [carrinho, setCarrinho] = useState<ItemCarrinho[]>([]);
  const [cotacaoSacola, setCotacaoSacola] = useState<Cotacao | null>(null);
  const [erro, setErro] = useState("");
  const [compraConcluida, setCompraConcluida] = useState(false);

  useEffect(() => {
    let ativo = true;
    void lerCatalogo().then(async (catalogo) => {
      if (!ativo) return;
      setRoupas(catalogo);
      const atuais = lerCarrinho();
      const disponiveis = atuais.filter((item) => item.produtos.every(({ id }) => catalogo.some((roupa) => roupa.id === id)));
      const atualizados = await Promise.all(disponiveis.map(async (item) => {
        const cotacao = await cotar(item.produtos.map(({ id }) => id));
        return cotacao ? { ...item, ...cotacao } : null;
      }));
      if (!ativo) return;
      const validos = atualizados.filter((item): item is ItemCarrinho => item !== null);
      setCarrinho(validos);
      salvarCarrinho(validos);
    }).catch(() => { if (ativo) setErro("Não foi possível carregar o catálogo."); })
      .finally(() => { if (ativo) setCarregando(false); });
    return () => { ativo = false; };
  }, []);

  useEffect(() => {
    let ativo = true;
    const ids = carrinho.flatMap((item) => item.produtos.map(({ id }) => id));
    setCotacaoSacola(null);
    if (!ids.length) return;
    void cotar(ids).then((cotacao) => { if (ativo) setCotacaoSacola(cotacao); }).catch(() => { if (ativo) setCotacaoSacola(null); });
    return () => { ativo = false; };
  }, [carrinho]);

  async function adicionar(ids: string[]): Promise<boolean> {
    try {
      const catalogo = await lerCatalogo();
      const sacola = lerCarrinho();
      const pecas = ids.map((id) => catalogo.find((roupa) => roupa.id === id));
      setRoupas(catalogo);
      setCarrinho(sacola);
      if (!ids.length || pecas.some((roupa) => !roupa)) {
        setErro("Uma das peças selecionadas já foi vendida.");
        return false;
      }
      if (new Set(ids).size !== ids.length || ids.some((id) => sacola.some((item) => item.produtos.some((produto) => produto.id === id)))) {
        setErro("Uma das peças selecionadas já está na sacola.");
        return false;
      }
      const cotacao = await cotar(ids);
      if (!cotacao) {
        setErro("Uma das peças selecionadas já foi vendida.");
        return false;
      }
      const validas = pecas as Roupa[];
      const atualizados: ItemCarrinho[] = [...sacola, {
        id: ids.join("+"),
        nome: validas.length === 1 ? validas[0].nome : "Conjunto personalizado",
        foto: validas[0].foto,
        ...cotacao,
        produtos: validas.map((roupa) => ({ id: roupa.id, tamanho: roupa.tamanho })),
      }];
      salvarCarrinho(atualizados);
      setCarrinho(atualizados);
      setErro("");
      setCompraConcluida(false);
      return true;
    } catch {
      setErro("Não foi possível atualizar a sacola.");
      return false;
    }
  }

  function remover(id: string) {
    const atualizados = lerCarrinho().filter((item) => item.id !== id);
    salvarCarrinho(atualizados);
    setCarrinho(atualizados);
    setErro("");
  }

  async function comprar(): Promise<boolean> {
    const ids = lerCarrinho().flatMap((item) => item.produtos.map((produto) => produto.id));
    if (!ids.length) return false;
    try {
      const resposta = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids }) });
      if (!resposta.ok) {
        setErro("Uma das peças já foi vendida. Atualize a sacola antes de continuar.");
        return false;
      }
      salvarCarrinho([]);
      setCarrinho([]);
      setCotacaoSacola(null);
      setRoupas(await lerCatalogo());
      setErro("");
      setCompraConcluida(true);
      return true;
    } catch {
      setErro("Não foi possível concluir a compra simulada.");
      return false;
    }
  }

  return { roupas, carregando, carrinho, cotacaoSacola, erro, setErro, compraConcluida, setCompraConcluida, adicionar, remover, comprar };
}
