# RM Dress

Loja Next.js com catálogo no Neon Postgres.

## Desenvolvimento local

1. Copie `.env.example` para `.env.local` e configure `DATABASE_URL`, `ADMIN_PASSWORD` e `ASAAS_API_KEY` do Sandbox.
2. Aplique `db/schema.sql` ao banco Neon.
3. Execute `npm install` e `npm run dev`.

O catálogo é guardado exclusivamente no Neon. A sacola de compras continua no navegador de cada visitante. A área `/admin` usa autenticação HTTP básica com usuário `admin` e a senha de `ADMIN_PASSWORD`.

O checkout usa Pix e cartão de crédito no Sandbox Asaas. Configure `ASAAS_SITE_URL` com a origem da loja usada nas URLs de retorno (em desenvolvimento, `http://127.0.0.1:3000`). A loja valida as peças no Neon, cria o checkout, reserva todas as peças atomicamente e redireciona o comprador.

Configure o Webhook do Asaas com a URL pública `https://SEU-DOMINIO/api/asaas/webhook`, os eventos `CHECKOUT_PAID`, `CHECKOUT_CANCELED` e `CHECKOUT_EXPIRED`, e o mesmo token de autenticação definido em `ASAAS_WEBHOOK_TOKEN`. O pagamento confirmado marca todas as peças do checkout como vendidas. Cancelamento ou expiração libera todas as peças. Eventos repetidos são ignorados. As URLs de retorno do navegador não confirmam pagamento.

Ao criar um checkout, a loja grava um cookie assinado no navegador. Enquanto a reserva estiver ativa no Neon, a loja mostra uma faixa com o link para retomar o pagamento e a opção de cancelar; novas compras ficam bloqueadas nesse navegador. O cancelamento solicita o encerramento à Asaas e libera as peças. A faixa não identifica checkouts antigos criados antes desse cookie, nem compras feitas em outro navegador.
