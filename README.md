# Lista de presentes

Lista de presentes com reserva. Sem senha, sem cadastro: quem abre o link
digita o primeiro nome e reserva. O item reservado some da lista dos outros
na hora.

Next.js + Supabase (PostgreSQL) + Vercel.

## As três decisões que importam

### 1. O nome não fica na linha do item

Duas tabelas, de propósito:

- `itens` — o que aparece na lista. Guarda `reservado_em` (livre ou não) e
  `reservado_token` (o segredo de quem reservou). **Nenhum nome.**
- `reservas` — quem pegou o quê. Anônimo escreve, ninguém lê pelo site.

Como é surpresa pro dono da lista, não basta esconder o nome na tela: ele
poderia abrir o console e ler a API. O nome mora numa tabela sem permissão
de leitura pro papel `anon`. Nem o site, nem o dono pelo navegador. Só pelo
painel do Supabase, com a conta dele.

### 2. A reserva é um UPDATE condicional

```sql
update itens set reservado_em = now(), reservado_token = p_token
 where id = p_id and reservado_em is null;
```

Esse `and reservado_em is null` é o projeto inteiro.

Se você fizer `select` pra conferir se está livre e depois `update`, cabe
outra pessoa entre as duas chamadas — as duas saem achando que reservaram.
Numa instrução só, o Postgres trava a linha e decide. Quem chega depois
recebe zero linhas afetadas, e a função devolve `false`.

### 3. A regra vive no banco

A reserva passa por uma função `security definer`. O papel `anon` não tem
`update` na tabela — só pode executar `reservar()` e `desreservar()`.
Mesmo chamando a API direto, não dá pra sobrescrever reserva alheia nem
apagar a de outro: `desreservar` exige o token de quem reservou.

Front a gente não confia. Qualquer um pode abrir o DevTools.

## Estrutura

```
src/app/          páginas
src/components/   interface
src/hooks/        lista + tempo real
src/services/     chamadas ao Supabase
src/lib/          cliente, localStorage, formatação
supabase/         schema.sql: tabelas, permissões, funções
scripts/          seed.mjs insere os 6 itens
tests/            unit, db e e2e
```

## Testes

```bash
npm test                              # funções isoladas
DATABASE_URL=postgres://... npm run test:db   # schema.sql num Postgres VAZIO
npm run build && npm run test:e2e     # navegador, com Supabase simulado
```

O GitHub Actions roda os três a cada push (`.github/workflows/ci.yml`).

## Rodar

```bash
bash setup.sh
```

O script instala, cria o `.env.local` e imprime os passos do Supabase.

## Identidade sem senha

Na primeira visita, `crypto.randomUUID()` guardado no `localStorage`, mais o
primeiro nome. Esse token é o que permite desfazer a própria reserva.

Limite honesto: trocou de aparelho ou limpou o navegador, perdeu o token e
não consegue mais desreservar sozinho. Pra lista entre amigos, tudo bem —
você desfaz pelo painel. Pra algo sério, aí sim precisa de login.

E sem senha, qualquer um com o link pode reservar. Isso não é segurança,
é combinado entre amigos.

## Variáveis

| Variável | Onde |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | local e Vercel |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | local e Vercel |
| `SUPABASE_SERVICE_ROLE_KEY` | **só local** |

A `anon` é pública por natureza — quem protege é a RLS. A `service_role`
ignora a RLS inteira: no front, qualquer visitante leria os nomes e
apagaria reservas.

## Fotos

O seed deixa `foto` vazio. Sobe as imagens no Supabase Storage num bucket
público e preenche a coluna com a URL.

## Teste que vale fazer

Abre em duas abas anônimas e tenta reservar o mesmo item ao mesmo tempo.
Uma reserva, a outra recebe "alguém chegou antes". Se as duas passarem,
o UPDATE condicional não está sendo usado.
