import { apresentar, lerTodas } from "@/lib/catalogo-servidor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json((await lerTodas()).filter((roupa) => !roupa.vendido && !roupa.reservado).map(apresentar));
}
