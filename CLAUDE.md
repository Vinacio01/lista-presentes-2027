# Lista de presentes

Next.js (App Router) + Supabase (PostgreSQL). Visão geral em `README.md`,
decisões em `docs/adr/`. Projeto pequeno, para uns 20 acessos simultâneos: prefira o simples.

## Camadas

- `src/app` — páginas: só montam as peças.
- `src/components` — interface.
- `src/hooks` — estado e tempo real.
- `src/services` — única camada que chama o Supabase.
- `src/lib` — cliente, `localStorage`, formatação.

## Regras que não podem quebrar

- Nenhum nome na tabela `itens`; o papel `anon` não lê `reservas` nem `reservado_token`.
- Reserva é um `UPDATE` condicional dentro da função do banco, nunca `select` e depois `update`.
- O cliente Supabase é criado sob demanda, nunca no topo do módulo.
- `SUPABASE_SERVICE_ROLE_KEY` é só local: nunca no Git, no front ou na Vercel.

## Antes de enviar

`npm test`, `npm run build` e `npm run test:e2e`. Se mexer no `schema.sql`,
também `npm run test:db` com `DATABASE_URL` apontando para um Postgres vazio.
