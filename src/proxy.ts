import { createHash, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

function iguais(a: string, b: string): boolean {
  return timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
}

export function proxy(request: NextRequest) {
  const senha = process.env.ADMIN_PASSWORD;
  if (!senha) return new Response("Administração indisponível.", { status: 503 });

  const autorizacao = request.headers.get("authorization") ?? "";
  let usuario = "";
  let recebida = "";
  if (autorizacao.startsWith("Basic ")) {
    try {
      [usuario, recebida] = Buffer.from(autorizacao.slice(6), "base64").toString("utf8").split(":", 2);
    } catch {
      // Solicita as credenciais novamente.
    }
  }
  if (iguais(usuario, "admin") && iguais(recebida, senha)) return;

  return new Response("Acesso restrito.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="RM Dress Admin", charset="UTF-8"' },
  });
}

export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] };
