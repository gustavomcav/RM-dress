import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

const nomeCookie = "rm-dress-checkout";

type SessaoCheckout = { id: string; link: string };

function assinatura(valor: string): string {
  const segredo = process.env.ASAAS_WEBHOOK_TOKEN;
  if (!segredo) throw new Error("Segredo da sessão de checkout não configurado.");
  return createHmac("sha256", segredo).update(`sessao-checkout:${valor}`).digest("hex");
}

export function lerSessaoCheckout(request: Request): SessaoCheckout | null {
  const cookie = request.headers.get("cookie")?.split(";").map((parte) => parte.trim())
    .find((parte) => parte.startsWith(`${nomeCookie}=`))?.slice(nomeCookie.length + 1);
  if (!cookie || cookie.length > 2048) return null;
  const [valor, mac, extra] = cookie.split(".");
  if (!valor || !mac || extra || !/^[a-f0-9]{64}$/.test(mac)) return null;
  const recebido = Buffer.from(mac, "hex");
  const esperado = Buffer.from(assinatura(valor), "hex");
  if (!timingSafeEqual(recebido, esperado)) return null;
  try {
    const sessao = JSON.parse(Buffer.from(valor, "base64url").toString("utf8")) as SessaoCheckout;
    const url = new URL(sessao.link);
    if (typeof sessao.id !== "string" || !sessao.id || url.protocol !== "https:" ||
      !/(^|\.)asaas\.com$/.test(url.hostname)) return null;
    return sessao;
  } catch {
    return null;
  }
}

export function definirCookieCheckout(response: Response, request: Request, sessao: SessaoCheckout | null): void {
  const seguro = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  const valor = sessao ? Buffer.from(JSON.stringify(sessao)).toString("base64url") : "";
  const assinaturaValor = sessao ? `.${assinatura(valor)}` : "";
  response.headers.set("Set-Cookie", `${nomeCookie}=${valor}${assinaturaValor}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${sessao ? 7200 : 0}${seguro}`);
}
