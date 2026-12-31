import { checkoutEstaAtivo } from "@/lib/catalogo-servidor";
import { definirCookieCheckout, lerSessaoCheckout } from "@/lib/sessao-checkout";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const sessao = lerSessaoCheckout(request);
  const ativo = sessao ? await checkoutEstaAtivo(sessao.id) : false;
  const response = Response.json(ativo && sessao ? { ativo: true, link: sessao.link } : { ativo: false },
    { headers: { "Cache-Control": "no-store" } });
  if (sessao && !ativo) definirCookieCheckout(response, request, null);
  return response;
}
