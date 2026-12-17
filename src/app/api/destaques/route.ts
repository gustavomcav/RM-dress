import { NextResponse } from "next/server";
import { listarDestaques } from "@/lib/catalogo-servidor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await listarDestaques(6));
}
