<p align="center"><img src="docs/assets/banner.png" alt="Lista de presentes: os amigos combinam quem dá o quê, e o dono da lista não fica sabendo" width="100%"></p>

<p align="center"><img alt="Next.js" src="https://img.shields.io/badge/site-Next.js-3767A8?style=flat-square&labelColor=2B3A1C&logo=nextdotjs&logoColor=white"> <img alt="Supabase" src="https://img.shields.io/badge/banco-Supabase-2F8A5B?style=flat-square&labelColor=2B3A1C&logo=supabase&logoColor=white"> <img alt="Supabase Realtime" src="https://img.shields.io/badge/ao_vivo-Realtime-C9A227?style=flat-square&labelColor=2B3A1C"> <img alt="Vercel" src="https://img.shields.io/badge/hospedagem-Vercel-5A4BD1?style=flat-square&labelColor=2B3A1C&logo=vercel&logoColor=white"> <a href="https://github.com/Vinacio01/lista-presentes-2027/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/Vinacio01/lista-presentes-2027/ci.yml?branch=main&style=flat-square&labelColor=2B3A1C&label=testes"></a></p>

**Uma lista de presentes em que os amigos combinam sem estragar a surpresa**: abre o link, digita o primeiro nome e reserva. O item aparece como reservado pra todo mundo na hora, sem dizer quem pegou. Sem senha, sem cadastro.

<p align="center"><a href="https://vinacio01.github.io/lista-presentes-2027/"><b>Testar a demonstração</b></a><br><sub>Lista de mentira: fica só no teu navegador, sem banco e com um Pix de exemplo.</sub></p>

<p align="center"><img src="docs/assets/diagrama.png" alt="Os amigos chamam reservar() no Supabase e só o primeiro passa. A tabela itens guarda se está livre, sem nome, e avisa as outras telas ao vivo. A tabela reservas guarda quem pegou o quê, e o site não lê." width="720"></p>

<p align="center"><sub>Visão simplificada. Cada parte, com a decisão por trás: <a href="#arquitetura">Arquitetura</a>.</sub></p>

## Rode o teu

Precisa de uma conta no Supabase (o plano gratuito basta) e do Node 22 ou maior.

```sh
git clone https://github.com/Vinacio01/lista-presentes-2027 && cd lista-presentes-2027
bash setup.sh
```

O script instala, cria o `.env.local` e mostra os passos do Supabase. Depois:

```sh
npm run seed   # coloca os itens na lista
npm run dev    # abre em http://localhost:3000
```

> **Quem cria o Supabase é um amigo de confiança, não o dono da lista.** Quem tem a conta ou a `service_role` consegue ler os nomes. O amigo roda o `supabase/schema.sql` e o seed, e passa pro dono só a URL e a chave `anon`.

Pra publicar, importa o repositório na Vercel e cadastra só as variáveis `NEXT_PUBLIC_*`:

| Variável | Onde |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | local e Vercel |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | local e Vercel |
| `NEXT_PUBLIC_PIX_CHAVE` | local e Vercel; sem ela, o card do Pix não aparece |
| `SUPABASE_SERVICE_ROLE_KEY` | **só local**, no computador do amigo |

## Como usar

| Ação | O que acontece |
|---|---|
| **Ir à loja** (o homem com o carrinho) | abre o anúncio, não reserva nada |
| **Vou dar esse** | pede o primeiro nome (só na primeira vez) e a confirmação |
| **Reservar pra mim** | trava o item; se alguém foi mais rápido, aparece "Alguém chegou antes" |
| **Fazer Pix** | abre a chave Pix, com botão de copiar |
| **Chavinha no topo** | troca entre claro e escuro; às vezes a bola escorrega e precisa de outro toque |
| **Desfazer** | libera o item; só aparece no aparelho de quem reservou |

- Trocar os itens: edita a lista em [`scripts/itens.mjs`](scripts/itens.mjs) e roda `npm run seed` de novo. Não duplica nem mexe nas reservas.
- Trocar as fotos: salva em [`public/fotos/`](public/fotos) com o número do item (`1.webp`, `2.webp`...; também vale `.jpg` e `.png`).

## Arquitetura

![Diagrama completo: o código passa pelos testes no GitHub Actions e vai do main pra Vercel. No navegador, só services/itens.js fala com o Supabase, por reservar(), desreservar() e a leitura da lista. A tabela itens não tem nomes e avisa as telas pelo Realtime. A tabela reservas só aparece no painel do Supabase.](docs/assets/diagrama-completo.png)

| Assunto | Como | Decisão |
|---|---|---|
| Surpresa | Duas tabelas: `itens`, sem nome, e `reservas`, que o site **não consegue ler** | [ADR 001](docs/adr/001-nomes-em-tabela-separada.md) |
| Dois ao mesmo tempo | `reservar()` é um **`UPDATE` condicional** no banco: só o primeiro passa, e repetir a própria reserva não duplica | [ADR 002](docs/adr/002-reserva-num-update-condicional.md) |
| Identidade | Um token por aparelho, no `localStorage`; só ele desfaz a reserva | [ADR 003](docs/adr/003-identidade-sem-senha.md) |
| Ao vivo | O Supabase Realtime avisa que `itens` mudou e a tela recarrega a lista | [`useItens.js`](src/hooks/useItens.js) |
| Hospedagem | Página estática na Vercel; o navegador fala direto com o Supabase, sem servidor próprio | [`supabase.js`](src/lib/supabase.js) |

**Limites deste desenho.** Foi pensado pra uma lista entre amigos, com uns 20 acessos ao mesmo tempo. O dono vê o que já foi reservado, só não vê por quem. Quem tem o link pode reservar, e até reservar tudo. Quem troca de aparelho não desfaz sozinho. Se a internet cair bem na hora de reservar, tentar de novo confirma a reserva; mas quem fechar o card antes disso não vê o **Desfazer**.

### Repositório

```
src/
  app/              a página e o visual
  components/       linha da lista, card de reserva, card do Pix
  hooks/            lista de itens e atualização ao vivo
  services/         único lugar que chama o Supabase
  lib/              cliente do Supabase, localStorage, desenhos e preço
supabase/schema.sql tabelas, permissões e as funções reservar/desreservar
scripts/            seed dos itens e imagens do README
public/fotos/       uma foto por item
tests/              unit, db e e2e
docs/               decisões (ADRs) e imagens do README
```

As imagens deste README saem de [`docs/assets/`](docs/assets) com `npm run docs`.

### Testes

```sh
npm test                                      # funções isoladas
DATABASE_URL=postgres://... npm run test:db   # schema.sql num Postgres VAZIO
npm run build && npm run test:e2e             # navegador, com Supabase simulado
```

O GitHub Actions roda os três a cada push.

## Links

- [Decisões (ADRs)](docs/adr/) · [Regras pro Claude Code](CLAUDE.md)
- Organização do README inspirada no [lofi-lobby](https://github.com/YudiG12/lofi-lobby), do Yudi Ganeko
