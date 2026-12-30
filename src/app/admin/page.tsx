"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { criarRoupa, formatarPreco, nomeComMarca, tamanhos, type Roupa, type Tamanho, type TipoRoupa } from "@/models/roupa";
import { catalogoInicial, excluirRoupa, excluirRoupasVendidas, lerCarrinho, lerCatalogoAdmin, salvarCarrinho, salvarRoupa } from "@/lib/loja";

async function prepararImagem(arquivo: File): Promise<string> {
  const imagem = await createImageBitmap(arquivo);
  const escala = Math.min(1, 900 / Math.max(imagem.width, imagem.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(imagem.width * escala));
  canvas.height = Math.max(1, Math.round(imagem.height * escala));
  canvas.getContext("2d")?.drawImage(imagem, 0, 0, canvas.width, canvas.height);
  imagem.close();
  const resultado = canvas.toDataURL("image/jpeg", 0.72);
  if (resultado.length > 1_200_000) throw new Error("A imagem ficou grande demais para o armazenamento local.");
  return resultado;
}

function hojeLocal(): string {
  const hoje = new Date();
  return `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(hoje.getDate()).padStart(2, "0")}`;
}

function situacaoRoupa(roupa: Roupa): string {
  if (roupa.vendido) return "Vendida";
  if (roupa.reservado) return "Reservada";
  return "À venda";
}

async function atualizarSacola(roupas: Roupa[]) {
  const atuais = lerCarrinho();
  const sincronizados = await Promise.all(atuais.map(async (item) => {
    const produtos = item.produtos.map(({ id }) => roupas.find((roupa) => roupa.id === id));
    if (produtos.some((roupa) => !roupa || roupa.vendido || roupa.reservado)) return null;
    const validos = produtos as Roupa[];
    const resposta = await fetch("/api/cotacao", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids: validos.map((roupa) => roupa.id) }) });
    if (!resposta.ok) return null;
    const cotacao = await resposta.json() as { precoCentavos: number; parcelamentoTexto: string };
    return {
      ...item,
      nome: validos.length === 1 ? validos[0].nome : "Conjunto personalizado",
      foto: validos[0].foto,
      ...cotacao,
      produtos: validos.map((roupa) => ({ id: roupa.id, tamanho: roupa.tamanho })),
    };
  }));
  salvarCarrinho(sincronizados.filter((item): item is NonNullable<typeof item> => item !== null));
}

export default function Admin() {
  const formRef = useRef<HTMLFormElement>(null);
  const fotoInputRef = useRef<HTMLInputElement>(null);
  const [roupas, setRoupas] = useState<Roupa[]>(() => catalogoInicial.map(criarRoupa));
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [excluindoId, setExcluindoId] = useState<string | null>(null);
  const [confirmandoVendidas, setConfirmandoVendidas] = useState(false);
  const [apagandoVendidas, setApagandoVendidas] = useState(false);
  const [tipo, setTipo] = useState<TipoRoupa>("top");
  const [nome, setNome] = useState("");
  const [preco, setPreco] = useState("");
  const [cor, setCor] = useState("");
  const [vendido, setVendido] = useState(false);
  const [reservado, setReservado] = useState(false);
  const [estampa, setEstampa] = useState(false);
  const [tamanho, setTamanho] = useState<Tamanho>("P");
  const [marca, setMarca] = useState("RM Dress");
  const [foto, setFoto] = useState("");
  const [dataLancamento, setDataLancamento] = useState(hojeLocal);
  const [parcelas, setParcelas] = useState("3");
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const quantidadeVendidas = roupas.filter((roupa) => roupa.vendido).length;

  useEffect(() => { void lerCatalogoAdmin().then(setRoupas).catch(() => setErro("Não foi possível carregar o catálogo.")); }, []);

  function limparFormulario() {
    setEditandoId(null);
    setTipo("top"); setNome(""); setPreco(""); setCor(""); setVendido(false); setReservado(false);
    setEstampa(false); setTamanho("P"); setMarca("RM Dress");
    setFoto("");
    if (fotoInputRef.current) fotoInputRef.current.value = "";
    setDataLancamento(hojeLocal()); setParcelas("3");
  }

  function editar(roupa: Roupa) {
    setEditandoId(roupa.id);
    setExcluindoId(null);
    setTipo(roupa.tipo);
    setNome(roupa.nome);
    setPreco((roupa.precoCentavos / 100).toFixed(2));
    setCor(roupa.cor);
    setVendido(roupa.vendido);
    setReservado(roupa.reservado);
    setEstampa(roupa.estampa);
    setTamanho(roupa.tamanho);
    setMarca(roupa.marca);
    setFoto(roupa.foto);
    if (fotoInputRef.current) fotoInputRef.current.value = "";
    setDataLancamento(roupa.dataLancamento);
    setParcelas(String(roupa.quantidadeParcelas));
    setErro(""); setMensagem("");
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function carregarFoto(arquivo: File | undefined) {
    if (!arquivo) return;
    try { setFoto(await prepararImagem(arquivo)); setErro(""); }
    catch (e) { setErro(e instanceof Error ? e.message : "Não foi possível ler a foto."); }
  }

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!foto) {
      setErro("Envie uma foto da peça.");
      return;
    }
    const precoCentavos = Math.round(Number(preco.replace(",", ".")) * 100);
    const quantidadeParcelas = Number(parcelas);
    if (!nome.trim() || !cor.trim() || !marca.trim() || !Number.isFinite(precoCentavos) || precoCentavos <= 0 || !Number.isInteger(quantidadeParcelas) || quantidadeParcelas < 1 || !tamanhos.includes(tamanho)) {
      setErro("Preencha nome, preço, cor, tamanho e os demais campos corretamente.");
      return;
    }
    const roupa = criarRoupa({ id: editandoId ?? crypto.randomUUID(), tipo, nome: nome.trim(), precoCentavos, cor: cor.trim(), vendido, reservado, estampa, tamanho, marca: marca.trim(), foto, dataLancamento, quantidadeParcelas });
    try {
      const salvas = await salvarRoupa(roupa);
      await atualizarSacola(salvas);
      setRoupas(salvas);
      setMensagem(`${nomeComMarca(roupa)} ${editandoId ? "atualizada" : "cadastrada"} com sucesso.`);
      setErro("");
      limparFormulario();
    } catch {
      setErro("Não foi possível salvar a peça no servidor. Tente uma foto menor.");
    }
  }

  async function excluir(id: string) {
    try {
      const salvas = await excluirRoupa(id);
      await atualizarSacola(salvas);
      setRoupas(salvas);
      setExcluindoId(null);
      if (editandoId === id) limparFormulario();
      setMensagem("Peça excluída do catálogo.");
      setErro("");
    } catch {
      setErro("Não foi possível salvar a exclusão no servidor.");
    }
  }

  async function excluirVendidas() {
    setApagandoVendidas(true);
    try {
      const { excluidas, roupas: restantes } = await excluirRoupasVendidas();
      await atualizarSacola(restantes);
      setRoupas(restantes);
      if (editandoId && !restantes.some((roupa) => roupa.id === editandoId)) limparFormulario();
      setExcluindoId(null);
      setConfirmandoVendidas(false);
      setMensagem(`${excluidas} ${excluidas === 1 ? "peça vendida excluída" : "peças vendidas excluídas"} do banco.`);
      setErro("");
    } catch {
      setErro("Não foi possível excluir as peças vendidas.");
    } finally {
      setApagandoVendidas(false);
    }
  }

  return <main className="admin-page">
    <header className="admin-header"><div className="container"><Link className="logo" href="/"><span>RM</span> <em>Dress</em></Link><Link className="admin-back" href="/"><ArrowLeft size={16} strokeWidth={1.25} /> Voltar à loja</Link></div></header>
    <div className="container admin-main"><div className="admin-intro"><p className="eyebrow">Painel local</p><h1>Gerenciar peças</h1><p>Cadastre, edite e exclua peças do catálogo salvo no Neon.</p></div>
      <div className="admin-layout">
        <form className="admin-form" onSubmit={salvar} ref={formRef}>
          <div className="admin-form-heading"><h2>{editandoId ? "Editar peça" : "Nova peça"}</h2>{editandoId && <button type="button" onClick={() => { limparFormulario(); setErro(""); }}><X size={15} /> Cancelar edição</button>}</div>
          <div className="admin-form-grid">
            <label>Tipo de peça<select value={tipo} onChange={(event) => setTipo(event.target.value as TipoRoupa)}><option value="top">Top</option><option value="calcinha">Calcinha</option><option value="maio">Maiô</option><option value="saida">Saída de praia</option></select></label>
            <label>Nome<input required value={nome} onChange={(event) => setNome(event.target.value)} placeholder="Ex.: Top Cortininha Solar" /></label>
            <label>Preço (R$)<input required type="number" min="0.01" step="0.01" value={preco} onChange={(event) => setPreco(event.target.value)} placeholder="249.00" /></label>
            <label>Cor<input required value={cor} onChange={(event) => setCor(event.target.value)} placeholder="Ex.: Dourado" /></label>
            <label>Tamanho da peça<select value={tamanho} onChange={(event) => setTamanho(event.target.value as Tamanho)}>{tamanhos.map((opcao) => <option key={opcao} value={opcao}>{opcao}</option>)}</select></label>
            <label>Marca<input required value={marca} onChange={(event) => setMarca(event.target.value)} /></label>
            <label>Data de lançamento<input required type="date" value={dataLancamento} onChange={(event) => setDataLancamento(event.target.value)} /></label>
            <label>Quantidade de parcelas<input required type="number" min="1" max="12" step="1" value={parcelas} onChange={(event) => setParcelas(event.target.value)} /></label>
            <label className="admin-check"><input type="checkbox" checked={estampa} onChange={(event) => setEstampa(event.target.checked)} /> Peça estampada</label>
            <label className="admin-check"><input type="checkbox" checked={vendido} onChange={(event) => { setVendido(event.target.checked); if (event.target.checked) setReservado(false); }} /> Vendida</label>
            <label className="admin-check"><input type="checkbox" checked={reservado} onChange={(event) => { setReservado(event.target.checked); if (event.target.checked) setVendido(false); }} /> Reservada</label>
          </div>
          <div className="admin-photo-field"><label>Foto da peça<input ref={fotoInputRef} type="file" accept="image/*" required={!foto} onChange={(event) => void carregarFoto(event.target.files?.[0])} /></label><div className="admin-photo-preview">{foto ? <Image src={foto} alt="Prévia da peça" fill sizes="180px" unoptimized={foto.startsWith("data:")} /> : <span>Prévia da foto</span>}</div></div>
          <button className="button button-black admin-submit" type="submit">{editandoId ? "Salvar alterações" : "Cadastrar peça"} {editandoId ? <Check size={16} strokeWidth={1.25} /> : <Plus size={16} strokeWidth={1.25} />}</button>
          {erro && <p className="feedback" role="alert">{erro}</p>}{mensagem && <p className="admin-success" role="status"><Check size={16} /> {mensagem} <Link href="/">Ver na loja</Link></p>}
        </form>
        <aside className="admin-catalog"><h2>Peças cadastradas <span>{roupas.length}</span></h2><div className="admin-bulk-actions"><button type="button" disabled={quantidadeVendidas === 0 || apagandoVendidas} onClick={() => setConfirmandoVendidas(true)}><Trash2 size={14} strokeWidth={1.5} /> Excluir todas as vendidas ({quantidadeVendidas})</button>{confirmandoVendidas && <div className="admin-delete-confirm"><p>Excluir do Neon todas as {quantidadeVendidas} {quantidadeVendidas === 1 ? "peça vendida" : "peças vendidas"}? Essa ação não pode ser desfeita pelo painel.</p><button type="button" disabled={apagandoVendidas} onClick={() => void excluirVendidas()}>{apagandoVendidas ? "Excluindo..." : "Confirmar exclusão"}</button><button type="button" disabled={apagandoVendidas} onClick={() => setConfirmandoVendidas(false)}>Cancelar</button></div>}</div><div className="admin-catalog-list">{roupas.length === 0 && <p className="admin-empty">Catálogo vazio. Cadastre a primeira peça no formulário.</p>}{roupas.map((roupa) => <div className="admin-catalog-item" key={roupa.id}><div className="admin-catalog-image"><Image src={roupa.foto} alt="" fill sizes="70px" unoptimized={roupa.foto.startsWith("data:")} /></div><div className="admin-catalog-info"><strong>{nomeComMarca(roupa)}</strong><span>{roupa.rotuloTipo} · {roupa.cor} · {roupa.tamanho}</span><span>{formatarPreco(roupa.precoCentavos)} · {situacaoRoupa(roupa)}</span><span>{roupa.parcelamentoTexto}</span><div className="admin-item-actions"><button type="button" onClick={() => editar(roupa)}><Pencil size={13} strokeWidth={1.5} /> Editar</button><button type="button" onClick={() => setExcluindoId(roupa.id)}><Trash2 size={13} strokeWidth={1.5} /> Excluir</button></div>{excluindoId === roupa.id && <div className="admin-delete-confirm"><p>Excluir “{nomeComMarca(roupa)}” do catálogo?</p><button type="button" onClick={() => excluir(roupa.id)}>Confirmar exclusão</button><button type="button" onClick={() => setExcluindoId(null)}>Cancelar</button></div>}</div></div>)}</div></aside>
      </div>
    </div>
  </main>;
}
