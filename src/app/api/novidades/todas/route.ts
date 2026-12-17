import { NextResponse } from "next/server";
import { listarNovidades } from "@/lib/catalogo-servidor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await listarNovidades(12));
}
