#!/usr/bin/env bash
# Prepara o projeto. Rode: bash setup.sh
set -euo pipefail

echo "==> Conferindo Node"
command -v node >/dev/null || { echo "Node nao encontrado. Instala o Node 22+ e roda de novo."; exit 1; }
node -e 'process.exit(parseInt(process.versions.node) >= 22 ? 0 : 1)' \
  || { echo "Node 22 ou maior e necessario. Teu: $(node -v)"; exit 1; }
echo "    Node $(node -v)"

echo "==> Instalando dependencias"
npm install

if [ ! -f .env.local ]; then
  cp .env.local.example .env.local
  echo "==> Criei .env.local a partir do exemplo"
  CRIOU=1
else
  echo "==> .env.local ja existe, nao toquei"
  CRIOU=0
fi

cat <<'FIM'

-------------------------------------------------------------
Falta so a parte que eu nao consigo fazer por ti:

ATENCAO: quem faz os passos 1 a 4 consegue ver os nomes de quem reservou.
Pra manter a surpresa, pede pra um amigo de confianca. Ele te passa so a
URL e a chave anon.

1. Cria o projeto em supabase.com (plano free serve)

2. SQL Editor > New query > cola TODO o supabase/schema.sql > Run
   Isso cria as tabelas, as permissoes e as funcoes reservar/desreservar.

3. Project Settings > API: copia as tres chaves pro .env.local
     NEXT_PUBLIC_SUPABASE_URL
     NEXT_PUBLIC_SUPABASE_ANON_KEY
     SUPABASE_SERVICE_ROLE_KEY   <- so local, nunca no Vercel

4. npm run seed      (insere os 6 itens; pode rodar de novo)
5. npm run dev       (abre em http://localhost:3000)

Pra publicar:
   vercel
   No painel do Vercel, cadastra SO as duas variaveis NEXT_PUBLIC_*.
   A service_role fica de fora. Ela ignora a RLS: no front, qualquer
   visitante conseguiria ler os nomes e apagar reservas.

Teste que vale a pena fazer:
   Abre o site em duas abas anonimas diferentes e tenta reservar o
   mesmo item ao mesmo tempo. Uma reserva, a outra recebe
   "alguem chegou antes". Se as duas passarem, o UPDATE condicional
   nao esta sendo usado.
-------------------------------------------------------------
FIM
