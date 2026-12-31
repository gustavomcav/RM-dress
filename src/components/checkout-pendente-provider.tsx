"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

type Estado = { tipo: "verificando" | "livre" | "pendente" | "erro"; link?: string };
type Contexto = { bloqueado: boolean; verificar: () => Promise<boolean>; };

const CheckoutContext = createContext<Contexto | null>(null);

export function useCheckoutPendente(): Contexto {
  const contexto = useContext(CheckoutContext);
  if (!contexto) throw new Error("CheckoutPendenteProvider ausente.");
  return contexto;
}

export function CheckoutPendenteProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>({ tipo: "verificando" });
  const [cancelando, setCancelando] = useState(false);
  const [erro, setErro] = useState("");

  const verificar = useCallback(async () => {
    try {
      const resposta = await fetch("/api/checkout/ativo", { cache: "no-store" });
      if (!resposta.ok) throw new Error("Falha na consulta");
      const dados = await resposta.json() as { ativo: boolean; link?: string };
      if (dados.ativo && dados.link) {
        setEstado({ tipo: "pendente", link: dados.link });
        return true;
      }
      setEstado({ tipo: "livre" });
      return false;
    } catch {
      setEstado({ tipo: "erro" });
      throw new Error("Não foi possível verificar sua compra pendente.");
    }
  }, []);

  useEffect(() => {
    void verificar().catch(() => {});
    const atualizar = () => { if (document.visibilityState === "visible") void verificar().catch(() => {}); };
    window.addEventListener("focus", atualizar);
    document.addEventListener("visibilitychange", atualizar);
    const intervalo = window.setInterval(atualizar, 30_000);
    return () => {
      window.removeEventListener("focus", atualizar);
      document.removeEventListener("visibilitychange", atualizar);
      window.clearInterval(intervalo);
    };
  }, [verificar]);

  async function cancelar() {
    setCancelando(true);
    setErro("");
    try {
      const resposta = await fetch("/api/checkout/cancelar", { method: "POST" });
      if (!resposta.ok) {
        const dados = await resposta.json().catch(() => null) as { erro?: string } | null;
        throw new Error(dados?.erro || "Não foi possível cancelar a compra.");
      }
      setEstado({ tipo: "livre" });
      window.location.reload();
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : "Não foi possível cancelar a compra.");
    } finally {
      setCancelando(false);
    }
  }

  return <CheckoutContext.Provider value={{ bloqueado: estado.tipo !== "livre", verificar }}>
    {estado.tipo === "pendente" && <div className="checkout-pendente" role="status">
      <span>Você tem uma compra pendente.</span>
      <div className="checkout-pendente-acoes">
        <a href={estado.link}>Finalizar compra</a>
        <button type="button" onClick={() => void cancelar()} disabled={cancelando}>
          {cancelando ? "Cancelando..." : "Cancelar compra"}
        </button>
      </div>
      {erro && <span role="alert">{erro}</span>}
    </div>}
    {estado.tipo === "erro" && <div className="checkout-pendente" role="alert">
      Não foi possível verificar sua compra pendente. <button type="button" onClick={() => void verificar().catch(() => {})}>Tentar novamente</button>
    </div>}
    {children}
  </CheckoutContext.Provider>;
}
