import { aplicarEventoCheckout, checkoutEstaAtivo } from "@/lib/catalogo-servidor";
import { definirCookieCheckout, lerSessaoCheckout } from "@/lib/sessao-checkout";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const origem = request.headers.get("origin");
  if (origem && origem !== new URL(request.url).origin) {
    return Response.json({ erro: "Origem inválida." }, { status: 403 });
  }
  const sessao = lerSessaoCheckout(request);
  if (!sessao) return Response.json({ erro: "Checkout não encontrado neste navegador." }, { status: 404 });
  if (!await checkoutEstaAtivo(sessao.id)) {
    const response = Response.json({ ok: true });
    definirCookieCheckout(response, request, null);
    return response;
  }
  const chave = process.env.ASAAS_API_KEY;
  const apiUrl = process.env.ASAAS_API_URL;
  if (!chave || !apiUrl) return Response.json({ erro: "Asaas não configurado." }, { status: 503 });
  try {
    const resposta = await fetch(`${apiUrl}/checkouts/${encodeURIComponent(sessao.id)}/cancel`, {
      method: "POST",
      headers: { access_token: chave, "Content-Type": "application/json", Accept: "application/json", "User-Agent": "RM-Dress/1.0" },
      body: "{}",
      signal: AbortSignal.timeout(15_000),
    });
    if (!resposta.ok) {
      console.error("Falha ao cancelar checkout Asaas", { checkoutId: sessao.id, status: resposta.status });
      return Response.json({ erro: "A Asaas não confirmou o cancelamento. Tente novamente." }, { status: 502 });
    }
    await aplicarEventoCheckout(`cancelamento-local:${sessao.id}`, sessao.id, "CHECKOUT_CANCELED");
    const response = Response.json({ ok: true });
    definirCookieCheckout(response, request, null);
    return response;
  } catch (erro) {
    console.error("Falha ao cancelar checkout", erro);
    return Response.json({ erro: "Não foi possível cancelar agora. Tente novamente." }, { status: 502 });
  }
}
