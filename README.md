# Lista de presentes

[![CI](https://github.com/Vinacio01/lista-presentes-2027/actions/workflows/ci.yml/badge.svg)](https://github.com/Vinacio01/lista-presentes-2027/actions/workflows/ci.yml)
![site: Next.js](https://img.shields.io/badge/site-Next.js-black)
![banco: Supabase](https://img.shields.io/badge/banco-Supabase-3FCF8E)
![hospedagem: Vercel](https://img.shields.io/badge/hospedagem-Vercel-black)

**Uma lista de presentes em que os amigos combinam sem estragar a surpresa:**
quem abre o link digita o primeiro nome e reserva. O item aparece como
reservado pra todo mundo na hora, sem dizer quem pegou. Sem senha, sem cadastro.

![Os amigos chamam reservar() no Supabase; só o primeiro passa. A tabela itens guarda se está livre, sem nome, e avisa as outras telas ao vivo. A tabela reservas guarda quem pegou o quê e o site não lê.](docs/arquitetura.png)

## Como funciona

1. O amigo escolhe um item e toca em **Vou dar esse**. Se só quer espiar o
   preço, **Só quero ver na loja** não reserva nada.
2. O site chama `reservar()` no banco. Se duas pessoas tocarem juntas, só a
   primeira passa; a outra lê "Alguém chegou antes".
3. As outras telas abertas atualizam sozinhas e mostram **Reservado**.
4. Quem reservou vê **É teu** e pode **Desfazer** no mesmo aparelho.

O dono da lista vê o que já foi reservado, mas não por quem.

## As três decisões que importam

### 1. O nome não fica na linha do item

Duas tabelas, de propósito:

- `itens` — o que aparece na lista. Guarda `reservado_em` (livre ou não) e
  `reservado_token` (o segredo de quem reservou). **Nenhum nome.**
- `reservas` — quem pegou o quê. Anônimo escreve, ninguém lê pelo site.

Como é surpresa pro dono da lista, não basta esconder o nome na tela: ele
poderia abrir o console e ler a API. O nome mora numa tabela sem permissão
de leitura pro papel `anon`. Nem o site, nem o dono pelo navegador. Só pelo
painel do Supabase, e por isso a conta fica com um amigo de confiança.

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

## Quem cria o Supabase

Um amigo de confiança, não o dono da lista: quem tem a conta ou a
`service_role` consegue ler os nomes. O amigo roda o `schema.sql` e o seed, e
passa pro dono só a URL e a chave `anon`.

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
o amigo que cuida do Supabase
desfaz pelo painel. Pra algo sério, aí sim precisa de login.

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

Salva em `public/fotos/` com o número do item: `1.jpg`, `2.jpg`... (ou `.png`,
`.webp`) e roda `npm run seed` de novo. Ele atualiza os itens sem duplicar nem
mexer nas reservas. Sem foto, o item aparece só com o texto.

## Teste que vale fazer

Abre em duas abas anônimas e tenta reservar o mesmo item ao mesmo tempo.
Uma reserva, a outra recebe "alguém chegou antes". Se as duas passarem,
o UPDATE condicional não está sendo usado.
