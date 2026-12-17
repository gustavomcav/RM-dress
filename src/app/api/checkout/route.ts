import { finalizar } from "@/lib/catalogo-servidor";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const dados: unknown = await request.json().catch(() => null);
  const ids = (dados as { ids?: unknown } | null)?.ids;
  if (!Array.isArray(ids) || ids.some((id) => typeof id !== "string")) return Response.json({ erro: "Peças inválidas." }, { status: 400 });
  return await finalizar(ids) ? Response.json({ ok: true }) : Response.json({ erro: "Uma das peças já foi vendida." }, { status: 409 });
}
