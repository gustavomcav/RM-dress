# RM Dress

Loja Next.js com catálogo no Neon Postgres.

## Desenvolvimento local

1. Copie `.env.example` para `.env.local` e configure `DATABASE_URL` e `ADMIN_PASSWORD`.
2. Aplique `db/schema.sql` ao banco Neon.
3. Execute `npm install` e `npm run dev`.

O catálogo é guardado exclusivamente no Neon. A sacola de compras continua no navegador de cada visitante. A área `/admin` usa autenticação HTTP básica com usuário `admin` e a senha de `ADMIN_PASSWORD`.
