import { apresentar, excluirRoupa, lerTodas, salvarRoupa, validarRoupas } from "@/lib/catalogo-servidor";
import type { DadosRoupa } from "@/models/roupa";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json((await lerTodas()).map(apresentar));
}

export async function PUT(request: Request) {
  const dados: unknown = await request.json().catch(() => null);
  if (!validarRoupas([dados])) return Response.json({ erro: "Peça inválida." }, { status: 400 });
  return Response.json((await salvarRoupa(dados as DadosRoupa)).map(apresentar));
}

export async function DELETE(request: Request) {
  const dados: unknown = await request.json().catch(() => null);
  const id = (dados as { id?: unknown } | null)?.id;
  if (typeof id !== "string" || !id) return Response.json({ erro: "Peça inválida." }, { status: 400 });
  return Response.json((await excluirRoupa(id)).map(apresentar));
}
