import { cotar } from "@/lib/catalogo-servidor";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const dados: unknown = await request.json().catch(() => null);
  const ids = (dados as { ids?: unknown } | null)?.ids;
  if (!Array.isArray(ids) || ids.some((id) => typeof id !== "string")) return Response.json({ erro: "Peças inválidas." }, { status: 400 });
  const cotacao = await cotar(ids);
  return cotacao ? Response.json(cotacao) : Response.json({ erro: "Peça vendida ou não encontrada." }, { status: 409 });
}
