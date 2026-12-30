import { createHash, timingSafeEqual } from "node:crypto";
import { aplicarEventoCheckout } from "@/lib/catalogo-servidor";

export const runtime = "nodejs";

type EventoCheckout = "CHECKOUT_PAID" | "CHECKOUT_CANCELED" | "CHECKOUT_EXPIRED";

function tokenValido(recebido: string | null, esperado: string): boolean {
  if (!recebido) return false;
  const a = createHash("sha256").update(recebido).digest();
  const b = createHash("sha256").update(esperado).digest();
  return timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  const token = process.env.ASAAS_WEBHOOK_TOKEN;
  if (!token) return Response.json({ erro: "Webhook não configurado." }, { status: 503 });
  if (!tokenValido(request.headers.get("asaas-access-token"), token)) {
    return Response.json({ erro: "Token inválido." }, { status: 401 });
  }

  const dados: unknown = await request.json().catch(() => null);
  if (!dados || typeof dados !== "object") return Response.json({ erro: "Evento inválido." }, { status: 400 });
  const { id, event, checkout } = dados as { id?: unknown; event?: unknown; checkout?: { id?: unknown } };
  if (event !== "CHECKOUT_PAID" && event !== "CHECKOUT_CANCELED" && event !== "CHECKOUT_EXPIRED") {
    return Response.json({ ok: true, ignorado: true });
  }
  if (typeof id !== "string" || !id || typeof checkout?.id !== "string" || !checkout.id) {
    return Response.json({ erro: "Identificadores inválidos." }, { status: 400 });
  }

  try {
    const resultado = await aplicarEventoCheckout(id, checkout.id, event as EventoCheckout);
    if (resultado.novo && resultado.roupasAtualizadas === 0) {
      console.warn("Evento Asaas sem reserva ativa correspondente", { event, checkoutId: checkout.id });
    }
    return Response.json({ ok: true });
  } catch (erro) {
    console.error("Falha ao processar Webhook Asaas", erro);
    return Response.json({ erro: "Falha ao processar evento." }, { status: 500 });
  }
}
