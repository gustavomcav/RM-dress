"use client";

import { useEffect, useRef, useState } from "react";
import { type Roupa } from "@/models/roupa";
import { lerCarrinho, lerCatalogo, salvarCarrinho, type ItemCarrinho } from "@/lib/loja";
import { useCheckoutPendente } from "@/components/checkout-pendente-provider";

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
  const checkoutPendente = useCheckoutPendente();
  const [roupas, setRoupas] = useState<Roupa[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [carrinho, setCarrinho] = useState<ItemCarrinho[]>([]);
  const [cotacaoSacola, setCotacaoSacola] = useState<Cotacao | null>(null);
  const [erro, setErro] = useState("");
  const [compraConcluida, setCompraConcluida] = useState(false);
  const [comprando, setComprando] = useState(false);
  const compraEmAndamento = useRef(false);

  useEffect(() => {
    let ativo = true;
    void lerCatalogo().then(async (catalogo) => {
      if (!ativo) return;
      setRoupas(catalogo);
      const atuais = lerCarrinho();
      const disponiveis = atuais.filter((item) => item.produtos.every(({ id }) => catalogo.some((roupa) => roupa.id === id)));
      const atualizados = await Promise.all(disponiveis.map(async (item) => {
        const cotacao = await cotar(item.produtos.map(({ id }) => id));
        if (!cotacao) return null;
        const pecas = item.produtos.map(({ id }) => catalogo.find((roupa) => roupa.id === id)!);
        return {
          ...item,
          nome: pecas.length === 1 ? pecas[0].nome : "Conjunto personalizado",
          foto: pecas[0].foto,
          produtos: pecas.map((roupa) => ({ id: roupa.id, tamanho: roupa.tamanho })),
          ...cotacao,
        };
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
      if (await checkoutPendente.verificar()) {
        setErro("Finalize ou cancele sua compra pendente antes de adicionar peças.");
        return false;
      }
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
    if (compraEmAndamento.current) return false;
    try {
      if (await checkoutPendente.verificar()) {
        setErro("Finalize ou cancele sua compra pendente antes de iniciar outra.");
        return false;
      }
    } catch {
      setErro("Não foi possível verificar sua compra pendente. Tente novamente.");
      return false;
    }
    const itens = lerCarrinho().flatMap((item) => item.produtos.map((produto) => {
      const roupa = roupas.find((peca) => peca.id === produto.id);
      return roupa ? { id: roupa.id, nome: roupa.nome, precoCentavos: roupa.precoCentavos, tamanho: produto.tamanho, marca: roupa.marca } : null;
    }));
    if (!itens.length || itens.some((item) => !item)) {
      setErro("Uma peça não está mais disponível. Atualize a sacola.");
      return false;
    }
    compraEmAndamento.current = true;
    setComprando(true);
    try {
      const resposta = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ itens }) });
      if (!resposta.ok) {
        const dados = await resposta.json().catch(() => null) as { erro?: string } | null;
        setErro(dados?.erro || "Não foi possível criar o checkout. Tente novamente.");
        return false;
      }
      const dados = await resposta.json() as { link?: string };
      if (!dados.link) throw new Error("Link ausente");
      setErro("");
      window.location.assign(dados.link);
      return true;
    } catch {
      setErro("Não foi possível abrir o checkout. Tente novamente.");
      return false;
    } finally {
      compraEmAndamento.current = false;
      setComprando(false);
    }
  }

  return { roupas, carregando, carrinho, cotacaoSacola, erro, setErro, compraConcluida, setCompraConcluida, comprando, bloqueado: checkoutPendente.bloqueado, adicionar, remover, comprar };
}
