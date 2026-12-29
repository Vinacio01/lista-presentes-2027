# 003: sem login, um token por aparelho

**Contexto.** É uma lista entre amigos. Cadastro e senha só atrapalhariam.

**Decisão.** Na primeira reserva a pessoa digita o nome, e o navegador guarda
um token aleatório no `localStorage`. Só esse token desfaz a reserva.

**Consequência.** Quem troca de aparelho ou limpa o navegador não consegue
desfazer sozinho: pede pro amigo que cuida do Supabase. E qualquer pessoa com
o link pode reservar, então o link do site não fica neste repositório.
