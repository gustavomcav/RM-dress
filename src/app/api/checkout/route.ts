import { checkoutEstaAtivo, lerTodas, reservarRoupas } from "@/lib/catalogo-servidor";
import { definirCookieCheckout, lerSessaoCheckout } from "@/lib/sessao-checkout";
import type { DadosRoupa } from "@/models/roupa";

export const runtime = "nodejs";

type ItemEnviado = { id: string; nome: string; precoCentavos: number; tamanho: string; marca: string };

function imagemBase64(foto: string): string | null {
  const imagem = /^data:image\/(?:jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(foto);
  return imagem?.[1] ?? null;
}

function itensValidos(valor: unknown): valor is ItemEnviado[] {
  return Array.isArray(valor) && valor.length > 0 && valor.length <= 50 && valor.every((item) =>
    item && typeof item === "object" &&
    typeof item.id === "string" && typeof item.nome === "string" &&
    Number.isSafeInteger(item.precoCentavos) && typeof item.tamanho === "string" &&
    typeof item.marca === "string");
}

async function cancelarCheckout(apiUrl: string, chave: string, id: string): Promise<void> {
  try {
    await fetch(`${apiUrl}/checkouts/${encodeURIComponent(id)}/cancel`, {
      method: "POST", headers: { access_token: chave, "Content-Type": "application/json" }, body: "{}",
    });
  } catch {
    // A reserva não foi feita; o checkout não será entregue ao comprador.
  }
}

export async function POST(request: Request) {
  const sessao = lerSessaoCheckout(request);
  if (sessao && await checkoutEstaAtivo(sessao.id)) {
    return Response.json({ erro: "Você já tem uma compra pendente. Finalize ou cancele antes de iniciar outra." }, { status: 409 });
  }
  if (!process.env.ASAAS_WEBHOOK_TOKEN) {
    return Response.json({ erro: "Sessão de checkout não configurada." }, { status: 503 });
  }
  const dados: unknown = await request.json().catch(() => null);
  const itens = (dados as { itens?: unknown } | null)?.itens;
  if (!itensValidos(itens) || new Set(itens.map((item) => item.id)).size !== itens.length) {
    return Response.json({ erro: "Peças inválidas." }, { status: 400 });
  }
  const catalogo = await lerTodas();
  const porId = new Map(catalogo.map((roupa) => [roupa.id, roupa]));
  const roupas = itens.map((item) => porId.get(item.id));
  if (roupas.some((roupa, indice) => !roupa || roupa.vendido || roupa.reservado ||
    roupa.nome !== itens[indice].nome || roupa.precoCentavos !== itens[indice].precoCentavos ||
    roupa.tamanho !== itens[indice].tamanho || roupa.marca !== itens[indice].marca)) {
    return Response.json({ erro: "Uma peça mudou ou não está mais disponível. Atualize a sacola." }, { status: 409 });
  }
  const selecionadas = roupas as DadosRoupa[];
  const imagens = selecionadas.map((roupa) => imagemBase64(roupa.foto));
  if (imagens.some((imagem) => !imagem)) {
    return Response.json({ erro: "A imagem de uma peça não está em Base64 válido." }, { status: 422 });
  }
  const chave = process.env.ASAAS_API_KEY;
  const apiUrl = process.env.ASAAS_API_URL;
  if (!chave || !apiUrl) return Response.json({ erro: "Asaas não configurado." }, { status: 503 });
  const maxParcelas = Math.min(...selecionadas.map((roupa) => roupa.quantidadeParcelas));
  const origem = process.env.ASAAS_SITE_URL || new URL(request.url).origin;
  const retorno = (estado: string) => `${origem}/?checkout=${estado}`;
  let resposta: Response;
  try {
    resposta = await fetch(`${apiUrl}/checkouts`, {
      method: "POST",
      headers: { access_token: chave, "Content-Type": "application/json", Accept: "application/json", "User-Agent": "RM-Dress/1.0" },
      body: JSON.stringify({
        billingTypes: ["PIX", "CREDIT_CARD"],
        chargeTypes: maxParcelas > 1 ? ["DETACHED", "INSTALLMENT"] : ["DETACHED"],
        ...(maxParcelas > 1 ? { installment: { maxInstallmentCount: maxParcelas } } : {}),
        minutesToExpire: 60,
        externalReference: crypto.randomUUID(),
        callback: { successUrl: retorno("retorno"), cancelUrl: retorno("cancelado"), expiredUrl: retorno("expirado") },
        items: selecionadas.map((roupa, indice) => ({
          externalReference: roupa.id,
          name: roupa.nome.slice(0, 30),
          description: `Marca: ${roupa.marca}; Tamanho: ${roupa.tamanho}`.slice(0, 150),
          quantity: 1, value: roupa.precoCentavos / 100, imageBase64: imagens[indice],
        })),
      }),
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    return Response.json({ erro: "Não foi possível conectar ao Asaas." }, { status: 502 });
  }
  if (!resposta.ok) {
    const falha = await resposta.json().catch(() => null) as { errors?: { code?: string; description?: string }[] } | null;
    const primeiroErro = falha?.errors?.[0];
    console.error("Falha ao criar checkout Asaas", { status: resposta.status, code: primeiroErro?.code, description: primeiroErro?.description });
    return Response.json({ erro: primeiroErro?.description || "O Asaas não conseguiu criar o checkout." }, { status: 502 });
  }
  const checkout: unknown = await resposta.json().catch(() => null);
  const id = (checkout as { id?: unknown } | null)?.id;
  const link = (checkout as { link?: unknown } | null)?.link;
  if (typeof id !== "string" || typeof link !== "string") {
    return Response.json({ erro: "Resposta inválida do Asaas." }, { status: 502 });
  }
  let destino: URL;
  try {
    destino = new URL(link);
    if (destino.protocol !== "https:" || !/(^|\.)asaas\.com$/.test(destino.hostname)) throw new Error();
  } catch {
    await cancelarCheckout(apiUrl, chave, id);
    return Response.json({ erro: "Link inválido do Asaas." }, { status: 502 });
  }
  try {
    if (!await reservarRoupas(id, selecionadas)) {
      await cancelarCheckout(apiUrl, chave, id);
      return Response.json({ erro: "Uma peça acabou de ser reservada por outra pessoa." }, { status: 409 });
    }
  } catch {
    await cancelarCheckout(apiUrl, chave, id);
    return Response.json({ erro: "Não foi possível reservar as peças." }, { status: 500 });
  }
  const sucesso = Response.json({ link: destino.toString() });
  definirCookieCheckout(sucesso, request, { id, link: destino.toString() });
  return sucesso;
}
