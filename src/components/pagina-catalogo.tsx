"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, ShoppingBag, X } from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useLoja } from "@/hooks/use-loja";
import { lerTodasNovidades } from "@/lib/loja";
import { formatarPreco, nomeComMarca, tamanhos, type Roupa, type TipoRoupa } from "@/models/roupa";

type Modo = "novidades" | "roupas";
type Filtros = {
  nome: string;
  categoria: string;
  tipo: string;
  tamanho: string;
  cor: string;
  marca: string;
  estampa: string;
  precoMin: string;
  precoMax: string;
  dataInicio: string;
  dataFim: string;
  parcelas: string;
};
type Parametros = Record<string, string | string[] | undefined>;
const parametrosVazios: Parametros = {};

const filtrosVazios: Filtros = {
  nome: "", categoria: "", tipo: "", tamanho: "", cor: "", marca: "", estampa: "",
  precoMin: "", precoMax: "", dataInicio: "", dataFim: "", parcelas: "",
};
const camposFiltro = Object.keys(filtrosVazios) as (keyof Filtros)[];

function filtrosDaUrl(parametros: Parametros): Filtros {
  const filtros = { ...filtrosVazios };
  for (const campo of camposFiltro) {
    const valor = parametros[campo];
    filtros[campo] = typeof valor === "string" ? valor : "";
  }
  return filtros;
}

function paginaDaUrl(parametros: Parametros): number {
  const numero = Number(parametros.pagina);
  return Number.isSafeInteger(numero) && numero > 0 ? numero : 1;
}

function urlDaPagina(filtros: Filtros, pagina = 1): string {
  const busca = new URLSearchParams();
  for (const campo of camposFiltro) {
    const valor = filtros[campo].trim();
    if (valor) busca.set(campo, valor);
  }
  if (pagina > 1) busca.set("pagina", String(pagina));
  return `/roupas${busca.size ? `?${busca.toString()}` : ""}`;
}

const tipos: { valor: TipoRoupa; nome: string }[] = [
  { valor: "top", nome: "Top" },
  { valor: "calcinha", nome: "Calcinha" },
  { valor: "maio", nome: "Maiô" },
  { valor: "saida", nome: "Saída de praia" },
];

function corresponde(roupa: Roupa, filtros: Filtros): boolean {
  const nome = (valor: string) => valor.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
  const minimo = filtros.precoMin ? Number(filtros.precoMin.replace(",", ".")) * 100 : null;
  const maximo = filtros.precoMax ? Number(filtros.precoMax.replace(",", ".")) * 100 : null;
  return (!filtros.nome || nome(roupa.nome).includes(nome(filtros.nome.trim()))) &&
    (!filtros.categoria || (filtros.categoria === "biquinis" && roupa.categoria === "Biquínis")) &&
    (!filtros.tipo || roupa.tipo === filtros.tipo) &&
    (!filtros.tamanho || roupa.tamanho === filtros.tamanho) &&
    (!filtros.cor || roupa.cor === filtros.cor) &&
    (!filtros.marca || roupa.marca === filtros.marca) &&
    (!filtros.estampa || roupa.estampa === (filtros.estampa === "sim")) &&
    (minimo === null || roupa.precoCentavos >= minimo) &&
    (maximo === null || roupa.precoCentavos <= maximo) &&
    (!filtros.dataInicio || roupa.dataLancamento >= filtros.dataInicio) &&
    (!filtros.dataFim || roupa.dataLancamento <= filtros.dataFim) &&
    (!filtros.parcelas || roupa.quantidadeParcelas === Number(filtros.parcelas));
}

export function PaginaCatalogo({ modo, parametros = parametrosVazios }: { modo: Modo; parametros?: Parametros }) {
  const router = useRouter();
  const loja = useLoja();
  const [rascunho, setRascunho] = useState<Filtros>(() => filtrosDaUrl(parametros));
  const aplicados = useMemo(() => filtrosDaUrl(parametros), [parametros]);
  const [detalhe, setDetalhe] = useState<Roupa | null>(null);
  const [sacolaAberta, setSacolaAberta] = useState(false);
  const [novidades, setNovidades] = useState<Roupa[]>([]);
  const [carregandoNovidades, setCarregandoNovidades] = useState(modo === "novidades");
  const limite = modo === "novidades" ? 12 : 28;

  useEffect(() => { setRascunho(filtrosDaUrl(parametros)); }, [parametros]);
  useEffect(() => {
    if (modo !== "novidades") return;
    let ativo = true;
    void lerTodasNovidades().then((roupas) => { if (ativo) setNovidades(roupas); })
      .catch(() => { if (ativo) setNovidades([]); })
      .finally(() => { if (ativo) setCarregandoNovidades(false); });
    return () => { ativo = false; };
  }, [modo, loja.roupas]);

  const cores = useMemo(() => [...new Set(loja.roupas.map((roupa) => roupa.cor))].sort((a, b) => a.localeCompare(b, "pt-BR")), [loja.roupas]);
  const marcas = useMemo(() => [...new Set(loja.roupas.map((roupa) => roupa.marca))].sort((a, b) => a.localeCompare(b, "pt-BR")), [loja.roupas]);
  const filtradas = useMemo(() => modo === "novidades" ? novidades : [...loja.roupas]
    .filter((roupa) => corresponde(roupa, aplicados))
    .sort((a, b) => b.dataLancamento.localeCompare(a.dataLancamento) || b.id.localeCompare(a.id)), [loja.roupas, novidades, modo, aplicados]);
  const totalPaginas = Math.max(1, Math.ceil(filtradas.length / limite));
  const paginaAtual = modo === "roupas" ? Math.min(paginaDaUrl(parametros), totalPaginas) : 1;
  const roupas = filtradas.slice((paginaAtual - 1) * limite, paginaAtual * limite);

  useEffect(() => {
    if (modo === "roupas" && !loja.carregando && paginaDaUrl(parametros) > totalPaginas) {
      router.replace(urlDaPagina(aplicados, totalPaginas), { scroll: false });
    }
  }, [modo, loja.carregando, parametros, totalPaginas, aplicados, router]);

  function alterar(chave: keyof Filtros, valor: string) {
    setRascunho((atual) => ({ ...atual, [chave]: valor }));
  }

  function aplicar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(urlDaPagina(rascunho), { scroll: false });
  }

  function limpar() {
    setRascunho({ ...filtrosVazios });
    router.push("/roupas", { scroll: false });
  }

  async function adicionarDetalhe() {
    if (!detalhe) return;
    if (await loja.adicionar([detalhe.id])) {
      setDetalhe(null);
      setSacolaAberta(true);
    }
  }

  async function comprarRoupa(roupa: Roupa) {
    if (await loja.adicionar([roupa.id])) setSacolaAberta(true);
    else setDetalhe(roupa);
  }

  return <main className="catalog-page">
    <header className="catalog-header container">
      <Link className="catalog-back" href="/"><ArrowLeft size={16} strokeWidth={1.25} /> Voltar à loja</Link>
      <Link className="logo" href="/" aria-label="RM Dress, início"><span>RM</span> <em>Dress</em></Link>
      <button className="catalog-bag" type="button" onClick={() => { loja.setCompraConcluida(false); setSacolaAberta(true); }} aria-label={`Abrir sacola com ${loja.carrinho.length} itens`}><ShoppingBag size={18} strokeWidth={1.25} /><span className="bag-count">{loja.carrinho.length}</span></button>
    </header>

    <section className="catalog-intro container">
      <p className="eyebrow">RM Dress · Coleção</p>
      <h1>{modo === "novidades" ? "Todas as novidades" : "Todas as peças"}</h1>
      {modo === "novidades" && <p>Explore a seleção da coleção.</p>}
      <div className="catalog-tabs" aria-label="Páginas do catálogo"><Link href="/novidades" aria-current={modo === "novidades" ? "page" : undefined}>Novidades</Link><Link href="/roupas" aria-current={modo === "roupas" ? "page" : undefined}>Todas as peças</Link></div>
    </section>

    {modo === "roupas" && <form className="catalog-filters container" onSubmit={aplicar}>
      <div className="catalog-filter-heading"><h2>Filtrar peças</h2><button type="button" onClick={limpar}>Limpar filtros</button></div>
      <div className="catalog-filter-grid">
        <label className="catalog-filter-name">Nome<input type="search" value={rascunho.nome} onChange={(event) => alterar("nome", event.target.value)} placeholder="Nome da peça" /></label>
        <label>Categoria<select value={rascunho.categoria} onChange={(event) => alterar("categoria", event.target.value)}><option value="">Todas</option><option value="biquinis">Biquínis</option></select></label>
        <label>Tipo<select value={rascunho.tipo} onChange={(event) => alterar("tipo", event.target.value)}><option value="">Todos</option>{tipos.map((tipo) => <option key={tipo.valor} value={tipo.valor}>{tipo.nome}</option>)}</select></label>
        <label>Tamanho<select value={rascunho.tamanho} onChange={(event) => alterar("tamanho", event.target.value)}><option value="">Todos</option>{tamanhos.map((tamanho) => <option key={tamanho} value={tamanho}>{tamanho}</option>)}</select></label>
        <label>Cor<select value={rascunho.cor} onChange={(event) => alterar("cor", event.target.value)}><option value="">Todas</option>{cores.map((cor) => <option key={cor} value={cor}>{cor}</option>)}</select></label>
        <label>Marca<select value={rascunho.marca} onChange={(event) => alterar("marca", event.target.value)}><option value="">Todas</option>{marcas.map((marca) => <option key={marca} value={marca}>{marca}</option>)}</select></label>
        <label>Estampa<select value={rascunho.estampa} onChange={(event) => alterar("estampa", event.target.value)}><option value="">Todas</option><option value="sim">Estampadas</option><option value="nao">Lisas</option></select></label>
        <label>Parcelas<select value={rascunho.parcelas} onChange={(event) => alterar("parcelas", event.target.value)}><option value="">Todas</option>{Array.from({ length: 12 }, (_, index) => index + 1).map((quantidade) => <option key={quantidade} value={quantidade}>{quantidade}x</option>)}</select></label>
        <label>Preço mínimo (R$)<input type="number" min="0" step="0.01" inputMode="decimal" value={rascunho.precoMin} onChange={(event) => alterar("precoMin", event.target.value)} placeholder="0,00" /></label>
        <label>Preço máximo (R$)<input type="number" min="0" step="0.01" inputMode="decimal" value={rascunho.precoMax} onChange={(event) => alterar("precoMax", event.target.value)} placeholder="Sem limite" /></label>
        <label>Lançadas a partir de<input type="date" value={rascunho.dataInicio} onChange={(event) => alterar("dataInicio", event.target.value)} /></label>
        <label>Lançadas até<input type="date" value={rascunho.dataFim} onChange={(event) => alterar("dataFim", event.target.value)} /></label>
      </div>
      <button className="button button-black catalog-filter-submit" type="submit">Aplicar filtros <ArrowRight size={15} strokeWidth={1.25} /></button>
    </form>}

    <section className="catalog-results container" id="lista-roupas" aria-label={modo === "novidades" ? "Novidades" : "Peças"}>
      <div className="catalog-results-heading"><h2>{modo === "novidades" ? "Peças selecionadas" : "Peças da coleção"}</h2><span>{modo === "roupas" ? `${filtradas.length} ${filtradas.length === 1 ? "peça" : "peças"} · Página ${paginaAtual} de ${totalPaginas}` : `${roupas.length} ${roupas.length === 1 ? "peça" : "peças"}`}</span></div>
      {(modo === "novidades" ? carregandoNovidades : loja.carregando) ? <p className="catalog-message">Carregando peças...</p> : loja.erro && !loja.roupas.length ? <p className="catalog-message" role="alert">{loja.erro}</p> : roupas.length === 0 ? <p className="catalog-message">{modo === "roupas" ? "Nenhuma peça corresponde aos filtros escolhidos." : "Novas peças chegam em breve."}</p> : <div className="catalog-product-grid">{roupas.map((roupa) => <article className="product-card" key={roupa.id}>
        <button className="product-image product-photo-button" type="button" onClick={() => { setDetalhe(roupa); loja.setErro(""); }} aria-label={`Ver detalhes de ${nomeComMarca(roupa)}`}><Image src={roupa.foto} alt={nomeComMarca(roupa)} fill sizes="(max-width: 760px) 50vw, 25vw" unoptimized={roupa.foto.startsWith("data:")} /></button>
        <div className="product-details"><h3>{nomeComMarca(roupa)}</h3><p className="product-meta">{roupa.cor} · {roupa.rotuloTipo} · {roupa.tamanho}</p><p className="price">{formatarPreco(roupa.precoCentavos)}</p><p className="installment">{roupa.parcelamentoTexto}</p><button className="product-action" type="button" onClick={() => void comprarRoupa(roupa)} disabled={loja.bloqueado}>Comprar</button></div>
      </article>)}</div>}
      {modo === "roupas" && !loja.carregando && filtradas.length > 0 && <nav className="catalog-pagination" aria-label="Paginação das peças">
        {paginaAtual > 1 ? <Link href={urlDaPagina(aplicados, paginaAtual - 1)} scroll={false} onClick={() => document.getElementById("lista-roupas")?.scrollIntoView({ behavior: "smooth" })}>Anterior</Link> : <span className="pagination-disabled">Anterior</span>}
        {Array.from({ length: totalPaginas }, (_, indice) => indice + 1).map((pagina) => <Link key={pagina} href={urlDaPagina(aplicados, pagina)} aria-label={`Página ${pagina}`} aria-current={pagina === paginaAtual ? "page" : undefined} scroll={false} onClick={() => document.getElementById("lista-roupas")?.scrollIntoView({ behavior: "smooth" })}>{pagina}</Link>)}
        {paginaAtual < totalPaginas ? <Link href={urlDaPagina(aplicados, paginaAtual + 1)} scroll={false} onClick={() => document.getElementById("lista-roupas")?.scrollIntoView({ behavior: "smooth" })}>Próxima</Link> : <span className="pagination-disabled">Próxima</span>}
      </nav>}
    </section>

    <footer className="catalog-footer"><div className="container"><Link className="logo" href="/"><span>RM</span> <em>Dress</em></Link><span>© 2026 RM Dress. Todos os direitos reservados.</span></div></footer>

    {detalhe && <div className="modal-backdrop" onClick={() => setDetalhe(null)}><section className="product-modal" role="dialog" aria-modal="true" aria-label={`Detalhes de ${nomeComMarca(detalhe)}`} onClick={(event) => event.stopPropagation()}><button className="modal-close" type="button" onClick={() => setDetalhe(null)} aria-label="Fechar detalhes"><X size={21} strokeWidth={1.25} /></button><div className="modal-photo"><Image src={detalhe.foto} alt={nomeComMarca(detalhe)} fill sizes="(max-width: 640px) 100vw, 50vw" unoptimized={detalhe.foto.startsWith("data:")} /></div><div className="modal-content"><p className="eyebrow">{detalhe.rotuloTipo} · {detalhe.marca}</p><h2>{nomeComMarca(detalhe)}</h2><p className="modal-price">{formatarPreco(detalhe.precoCentavos)}</p><p className="installment">{detalhe.parcelamentoTexto}</p><dl><div><dt>Cor</dt><dd>{detalhe.cor}</dd></div><div><dt>Estampa</dt><dd>{detalhe.estampa ? "Sim" : "Não"}</dd></div></dl><p className="size-label">Tamanho: <strong>{detalhe.tamanho}</strong></p><button type="button" className="button button-black modal-add" onClick={() => void adicionarDetalhe()} disabled={loja.bloqueado}>Adicionar à sacola <ShoppingBag size={17} strokeWidth={1.25} /></button>{loja.erro && <p className="feedback" role="alert">{loja.erro}</p>}</div></section></div>}

    {sacolaAberta && <div className="drawer-backdrop" onClick={() => setSacolaAberta(false)}><aside className="bag-drawer" role="dialog" aria-modal="true" aria-label="Sacola" onClick={(event) => event.stopPropagation()}><div className="drawer-header"><h2>Sua sacola</h2><button type="button" aria-label="Fechar sacola" onClick={() => setSacolaAberta(false)}><X size={21} strokeWidth={1.25} /></button></div>{loja.compraConcluida ? <div className="purchase-success"><Check size={34} strokeWidth={1.25} /><h3>Checkout iniciado</h3><p>As peças foram reservadas. O pagamento ainda não foi confirmado.</p></div> : loja.carrinho.length === 0 ? <p className="drawer-empty">Sua sacola está vazia. Descubra seu conjunto favorito.</p> : <><div className="cart-lines">{loja.carrinho.map((item) => { const nomeExibido = item.produtos.map(({ id }) => { const roupa = loja.roupas.find((peca) => peca.id === id); return roupa ? nomeComMarca(roupa) : ""; }).filter(Boolean).join(" + ") || item.nome; return <div className="cart-line" key={item.id}><div className="cart-line-photo"><Image src={item.foto} alt={nomeExibido} fill sizes="100px" unoptimized={item.foto.startsWith("data:")} /></div><div><h3>{nomeExibido}</h3><p>{item.produtos.map((produto) => produto.tamanho).join(" + ")}</p><strong>{formatarPreco(item.precoCentavos)}</strong><small>{item.parcelamentoTexto}</small><button type="button" onClick={() => loja.remover(item.id)}>Remover</button></div></div>; })}</div><div className="cart-checkout"><div><span>Total</span><strong>{loja.cotacaoSacola ? formatarPreco(loja.cotacaoSacola.precoCentavos) : "Calculando..."}</strong></div>{loja.cotacaoSacola && <p className="cart-installment">{loja.cotacaoSacola.parcelamentoTexto}</p>}<button className="button button-black" type="button" disabled={!loja.cotacaoSacola || loja.comprando || loja.bloqueado} onClick={() => void loja.comprar()}>{loja.comprando ? "Abrindo pagamento..." : "Ir para pagamento"} <ArrowRight size={16} strokeWidth={1.25} /></button>{loja.erro && <p className="feedback" role="alert">{loja.erro}</p>}<small>Pagamento via Pix ou cartão de crédito no ambiente de testes da Asaas.</small></div></>}<button className="drawer-continue" type="button" onClick={() => setSacolaAberta(false)}>Continuar explorando</button></aside></div>}
  </main>;
}
