"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, ChevronLeft, ChevronRight, Menu, Search, ShoppingBag, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { formatarPreco, nomeComMarca, type Roupa } from "@/models/roupa";
import { cotar, useLoja, type Cotacao } from "@/hooks/use-loja";
import { lerDestaques, lerNovidades } from "@/lib/loja";

function Foto({ roupa, sizes }: { roupa: Roupa; sizes: string }) {
  return <Image src={roupa.foto} alt={nomeComMarca(roupa)} fill sizes={sizes} unoptimized={roupa.foto.startsWith("data:")} />;
}

export default function Home() {
  const router = useRouter();
  const loja = useLoja();
  const [novidades, setNovidades] = useState<Roupa[]>([]);
  const [destaques, setDestaques] = useState<Roupa[]>([]);
  const destaquesRef = useRef<HTMLDivElement>(null);
  const [busca, setBusca] = useState("");
  const [buscaAberta, setBuscaAberta] = useState(false);
  const [menuAberto, setMenuAberto] = useState(false);
  const [sacolaAberta, setSacolaAberta] = useState(false);
  const [detalhe, setDetalhe] = useState<Roupa | null>(null);
  const [topId, setTopId] = useState("");
  const [calcinhaId, setCalcinhaId] = useState("");
  const [cotacaoConjunto, setCotacaoConjunto] = useState<Cotacao | null>(null);
  const [segurandoHero, setSegurandoHero] = useState(true);
  const [imagemHeroPronta, setImagemHeroPronta] = useState(false);

  useEffect(() => {
    const tempo = window.setTimeout(() => setSegurandoHero(false), 3000);
    return () => window.clearTimeout(tempo);
  }, []);

  useEffect(() => {
    if (!loja.carregando && imagemHeroPronta) setSegurandoHero(false);
  }, [loja.carregando, imagemHeroPronta]);

  const tops = loja.roupas.filter((roupa) => roupa.tipo === "top");
  const calcinhas = loja.roupas.filter((roupa) => roupa.tipo === "calcinha");
  const top = tops.find((roupa) => roupa.id === topId) ?? tops[0];
  const calcinha = calcinhas.find((roupa) => roupa.id === calcinhaId) ?? calcinhas[0];
  const itens = loja.carrinho.length;
  useEffect(() => {
    let ativo = true;
    void Promise.all([lerNovidades(), lerDestaques()]).then(([novas, selecionadas]) => {
      if (ativo) { setNovidades(novas); setDestaques(selecionadas); }
    }).catch(() => { if (ativo) { setNovidades([]); setDestaques([]); } });
    return () => { ativo = false; };
  }, [loja.roupas]);

  function moverCarrossel(elemento: HTMLDivElement | null, direcao: number) {
    if (!elemento) return;
    const card = elemento.firstElementChild as HTMLElement | null;
    const espacamento = parseFloat(getComputedStyle(elemento).columnGap) || 0;
    elemento.scrollBy({ left: direcao * ((card?.offsetWidth ?? elemento.clientWidth) + espacamento), behavior: "smooth" });
  }
  useEffect(() => {
    let ativo = true;
    setCotacaoConjunto(null);
    if (!top || !calcinha) return;
    void cotar([top.id, calcinha.id]).then((valor) => { if (ativo) setCotacaoConjunto(valor); }).catch(() => { if (ativo) setCotacaoConjunto(null); });
    return () => { ativo = false; };
  }, [top?.id, calcinha?.id]);

  function buscarRoupas(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nome = busca.trim();
    setBuscaAberta(false);
    router.push(nome ? `/roupas?nome=${encodeURIComponent(nome)}` : "/roupas");
  }

  function abrirRoupa(roupa: Roupa) {
    setDetalhe(roupa);
    loja.setErro("");
  }

  async function adicionarRoupa() {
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

  async function adicionarConjunto() {
    if (!top || !calcinha) return;
    if (await loja.adicionar([top.id, calcinha.id])) setSacolaAberta(true);
  }

  return <main className={segurandoHero ? "home-loading" : "home-ready"} aria-busy={segurandoHero}>
    <div className="home-splash" role="status" aria-live="polite" aria-hidden={!segurandoHero}>
      <span className="home-splash-logo">RM <em>Dress</em></span>
      <span className="home-splash-text">Preparando sua experiência</span>
    </div>
    <header className="site-header"><nav className="header-pill" aria-label="Navegação principal">
      <div className="header-links"><a href="#novidades">Novidades</a><a href="/roupas?categoria=biquinis">Biquínis</a><a href="/roupas?tipo=maio">Maiôs</a><a href="/roupas?tipo=saida">Saídas</a></div>
      <button className="icon-button mobile-menu" type="button" onClick={() => setMenuAberto(!menuAberto)} aria-label={menuAberto ? "Fechar menu" : "Abrir menu"} aria-expanded={menuAberto}>{menuAberto ? <X size={20} strokeWidth={1.25} /> : <Menu size={20} strokeWidth={1.25} />}</button>
      <a className="logo" href="#inicio" aria-label="RM Dress, início"><span>RM</span> <em>Dress</em></a>
      <div className="header-actions"><button className="search-button" type="button" onClick={() => setBuscaAberta(!buscaAberta)} aria-expanded={buscaAberta}><Search size={16} strokeWidth={1.25} /><span>Buscar</span></button><button className="icon-button bag-button" type="button" onClick={() => { loja.setCompraConcluida(false); setSacolaAberta(true); }} aria-label={`Abrir sacola com ${itens} itens`}><ShoppingBag size={18} strokeWidth={1.25} /><span className="bag-count">{itens}</span></button></div>
    </nav>
      {menuAberto && <nav className="mobile-nav" aria-label="Menu móvel"><a href="#novidades" onClick={() => setMenuAberto(false)}>Novidades</a><a href="/roupas?categoria=biquinis">Biquínis</a><a href="/roupas?tipo=maio">Maiôs</a><a href="/roupas?tipo=saida">Saídas</a></nav>}
      {buscaAberta && <form className="search-panel" onSubmit={buscarRoupas}><label htmlFor="search-input">Pesquisar peças pelo nome</label><div><input id="search-input" type="search" placeholder="Nome da peça..." autoFocus value={busca} onChange={(event) => setBusca(event.target.value)} /><button type="submit" aria-label="Ver resultados"><ArrowRight size={18} strokeWidth={1.25} /></button></div></form>}
    </header>

    <section className="hero" id="inicio" aria-labelledby="hero-title"><Image className="hero-image" src="/assets/hero-praia.jpg" alt="Mulher caminhando na praia ao pôr do sol" fill preload fetchPriority="high" sizes="100vw" onLoad={() => setImagemHeroPronta(true)} onError={() => setImagemHeroPronta(true)} /><div className="hero-overlay" /><div className="hero-content container"><p className="eyebrow">New Collection 2027</p><h1 id="hero-title">Solar &amp; Atemporal</h1><p className="hero-description">Peças desenhadas para iluminar a silhueta com tecidos especiais e acabamentos que acompanham cada instante do verão.</p><div className="hero-buttons"><a className="button button-gold" href="#novidades">Ver coleção <ArrowRight size={15} strokeWidth={1.25} /></a><a className="button button-outline" href="#monte-seu-conjunto">Monte seu conjunto <ArrowRight size={15} strokeWidth={1.25} /></a></div></div><span className="hero-side-note">RM DRESS · SUMMER 2027</span></section>

    <section className="novidades section-space" id="novidades" aria-labelledby="novidades-title"><div className="container"><div className="section-heading"><h2 className="section-title" id="novidades-title">Novidades</h2><a className="section-link" href="/novidades">Ver todas <ArrowRight size={16} strokeWidth={1.25} /></a></div><div className="category-grid">{novidades.map((roupa) => <button className="category-card category-button" type="button" key={roupa.id} onClick={() => abrirRoupa(roupa)}><div className="category-image"><Foto roupa={roupa} sizes="(max-width: 640px) 100vw, 33vw" /></div><div className="category-caption"><h3>{nomeComMarca(roupa)}</h3><div className="category-price"><span>{roupa.rotuloTipo} · Tam. {roupa.tamanho} · {formatarPreco(roupa.precoCentavos)}</span><small>{roupa.parcelamentoTexto}</small></div></div></button>)}</div>{novidades.length === 0 && <p className="catalog-empty">Novas peças chegam em breve.</p>}</div></section>

    <section className="destaques section-space" id="destaques" aria-labelledby="destaques-title"><div className="container"><div className="section-heading featured-heading"><h2 className="section-title" id="destaques-title">Destaques</h2><a className="section-link" href="/roupas">Ver todas as peças <ArrowRight size={16} strokeWidth={1.25} /></a></div><div className="featured-carousel"><button className="carousel-arrow carousel-prev" type="button" onClick={() => moverCarrossel(destaquesRef.current, -1)} aria-label="Destaque anterior"><ChevronLeft size={29} strokeWidth={1.6} /></button><div className="carousel-track" ref={destaquesRef}>{destaques.map((roupa) => <article className="product-card" key={roupa.id}><button className="product-image product-photo-button" type="button" onClick={() => abrirRoupa(roupa)} aria-label={`Ver detalhes de ${nomeComMarca(roupa)}`}><Foto roupa={roupa} sizes="(max-width: 560px) 50vw, 25vw" /></button><div className="product-details"><h3>{nomeComMarca(roupa)}</h3><p className="product-meta">{roupa.cor} · {roupa.rotuloTipo} · {roupa.tamanho}</p><p className="price">{formatarPreco(roupa.precoCentavos)}</p><p className="installment">{roupa.parcelamentoTexto}</p><button type="button" className="product-action" onClick={() => void comprarRoupa(roupa)} disabled={loja.bloqueado}>Comprar</button></div></article>)}</div><button className="carousel-arrow carousel-next" type="button" onClick={() => moverCarrossel(destaquesRef.current, 1)} aria-label="Próximo destaque"><ChevronRight size={29} strokeWidth={1.6} /></button></div>{destaques.length === 0 && <p className="catalog-empty">Nossa coleção está chegando. Volte em breve para descobrir as peças.</p>}</div></section>

    <section className="builder section-space" id="monte-seu-conjunto" aria-labelledby="builder-title">
      <div className="container">
        <div className="builder-heading"><h2 className="section-title" id="builder-title">Monte seu Conjunto</h2><p>Escolha um top e uma calcinha no tamanho disponível para cada peça.</p></div>
        <div className="builder-grid">
          {([
            { titulo: "Selecione o seu Top", item: top, lista: tops, mudarProduto: setTopId },
            { titulo: "Selecione sua Calcinha", item: calcinha, lista: calcinhas, mudarProduto: setCalcinhaId },
          ]).map((coluna) => <div className="builder-item" key={coluna.titulo}>
            <h3>{coluna.titulo}</h3>
            {coluna.item ? <>
              <div className="builder-image"><Foto roupa={coluna.item} sizes="(max-width: 640px) 260px, 230px" /></div>
              <label className="builder-select-label">Modelo<select value={coluna.item.id} onChange={(event) => coluna.mudarProduto(event.target.value)}>{coluna.lista.map((roupa) => <option key={roupa.id} value={roupa.id}>{nomeComMarca(roupa)} · {roupa.tamanho}</option>)}</select></label>
              <div className="builder-item-title"><span>{nomeComMarca(coluna.item)}</span><strong>{formatarPreco(coluna.item.precoCentavos)}</strong><small>{coluna.item.parcelamentoTexto}</small></div>
              <p className="size-label">Tamanho</p>
              <div className="size-options" aria-label={`Tamanho: ${coluna.item.tamanho}`}><span className="size">{coluna.item.tamanho}</span></div>
            </> : <p>Em breve, novas opções para combinar.</p>}
          </div>)}
        </div>
        {top && calcinha && <div className="builder-summary"><div><span>Seu conjunto: Top {top.tamanho} + Calcinha {calcinha.tamanho}</span><strong>{cotacaoConjunto ? formatarPreco(cotacaoConjunto.precoCentavos) : "Calculando..."}</strong>{cotacaoConjunto && <small>{cotacaoConjunto.parcelamentoTexto}</small>}</div><button className="button button-black" type="button" disabled={!cotacaoConjunto || loja.bloqueado} onClick={() => void adicionarConjunto()}>Adicionar conjunto à sacola <ShoppingBag size={17} strokeWidth={1.25} /></button></div>}
        {loja.erro && <p className="feedback" role="alert">{loja.erro}</p>}
      </div>
    </section>

    <footer className="footer" id="rodape"><div className="container"><div className="footer-grid"><div className="footer-brand"><a className="logo" href="#inicio"><span>RM</span> <em>Dress</em></a></div><div className="footer-col"><h3>Institucional</h3><a href="#inicio">Sobre a RM Dress</a><a href="#novidades">Novidades</a><a href="#monte-seu-conjunto">Monte seu conjunto</a></div><div className="footer-col footer-newsletter"><h3>Catálogo</h3><p>Conheça todas as peças disponíveis e monte seu conjunto com o seu tamanho.</p><a className="footer-shop-link" href="/roupas">Explorar peças <ArrowRight size={15} strokeWidth={1.25} /></a></div></div><div className="footer-bottom"><span>© 2026 RM Dress. Todos os direitos reservados.</span><span>Desenvolvido por <a href="https://github.com/gustavomcav" target="_blank" rel="noreferrer">gustavomcav</a></span></div></div></footer>

    {detalhe && <div className="modal-backdrop" onClick={() => setDetalhe(null)}><section className="product-modal" role="dialog" aria-modal="true" aria-label={`Detalhes de ${nomeComMarca(detalhe)}`} onClick={(event) => event.stopPropagation()}><button className="modal-close" type="button" onClick={() => setDetalhe(null)} aria-label="Fechar detalhes"><X size={21} strokeWidth={1.25} /></button><div className="modal-photo"><Foto roupa={detalhe} sizes="(max-width: 640px) 100vw, 50vw" /></div><div className="modal-content"><p className="eyebrow">{detalhe.rotuloTipo} · {detalhe.marca}</p><h2>{nomeComMarca(detalhe)}</h2><p className="modal-price">{formatarPreco(detalhe.precoCentavos)}</p><p className="installment">{detalhe.parcelamentoTexto}</p><dl><div><dt>Cor</dt><dd>{detalhe.cor}</dd></div><div><dt>Estampa</dt><dd>{detalhe.estampa ? "Sim" : "Não"}</dd></div></dl><p className="size-label">Tamanho: <strong>{detalhe.tamanho}</strong></p><button type="button" className="button button-black modal-add" onClick={adicionarRoupa} disabled={loja.bloqueado}>Adicionar à sacola <ShoppingBag size={17} strokeWidth={1.25} /></button>{loja.erro && <p className="feedback" role="alert">{loja.erro}</p>}</div></section></div>}

    {sacolaAberta && <div className="drawer-backdrop" onClick={() => setSacolaAberta(false)}><aside className="bag-drawer" role="dialog" aria-modal="true" aria-label="Sacola" onClick={(event) => event.stopPropagation()}><div className="drawer-header"><h2>Sua sacola</h2><button type="button" aria-label="Fechar sacola" onClick={() => setSacolaAberta(false)}><X size={21} strokeWidth={1.25} /></button></div>{loja.compraConcluida ? <div className="purchase-success"><Check size={34} strokeWidth={1.25} /><h3>Checkout iniciado</h3><p>As peças foram reservadas. O pagamento ainda não foi confirmado.</p></div> : loja.carrinho.length === 0 ? <p className="drawer-empty">Sua sacola está vazia. Descubra seu conjunto favorito.</p> : <><div className="cart-lines">{loja.carrinho.map((item) => { const nomeExibido = item.produtos.map(({ id }) => { const roupa = loja.roupas.find((peca) => peca.id === id); return roupa ? nomeComMarca(roupa) : ""; }).filter(Boolean).join(" + ") || item.nome; return <div className="cart-line" key={item.id}><div className="cart-line-photo"><Image src={item.foto} alt={nomeExibido} fill sizes="100px" unoptimized={item.foto.startsWith("data:")} /></div><div><h3>{nomeExibido}</h3><p>{item.produtos.map((produto) => produto.tamanho).join(" + ")}</p><strong>{formatarPreco(item.precoCentavos)}</strong><small>{item.parcelamentoTexto}</small><button type="button" onClick={() => loja.remover(item.id)}>Remover</button></div></div>; })}</div><div className="cart-checkout"><div><span>Total</span><strong>{loja.cotacaoSacola ? formatarPreco(loja.cotacaoSacola.precoCentavos) : "Calculando..."}</strong></div>{loja.cotacaoSacola && <p className="cart-installment">{loja.cotacaoSacola.parcelamentoTexto}</p>}<button className="button button-black" type="button" disabled={!loja.cotacaoSacola || loja.comprando || loja.bloqueado} onClick={() => void loja.comprar()}>{loja.comprando ? "Abrindo pagamento..." : "Ir para pagamento"} <ArrowRight size={16} strokeWidth={1.25} /></button>{loja.erro && <p className="feedback" role="alert">{loja.erro}</p>}<small>Pagamento via Pix ou cartão de crédito no ambiente de testes da Asaas.</small></div></>}<button className="drawer-continue" type="button" onClick={() => setSacolaAberta(false)}>Continuar explorando</button></aside></div>}
  </main>;
}
