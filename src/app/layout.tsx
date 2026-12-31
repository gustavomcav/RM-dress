import type { Metadata } from "next";
import { CheckoutPendenteProvider } from "@/components/checkout-pendente-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "RM Dress | Solar & Atemporal",
  description: "Moda praia e resortwear de luxo. Descubra a nova coleção RM Dress.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body><CheckoutPendenteProvider>{children}</CheckoutPendenteProvider></body>
    </html>
  );
}
