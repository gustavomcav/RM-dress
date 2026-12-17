import { excluirRoupasVendidas } from "@/lib/catalogo-servidor";

export const runtime = "nodejs";

export async function DELETE() {
  const excluidas = await excluirRoupasVendidas();
  return Response.json({ excluidas });
}
