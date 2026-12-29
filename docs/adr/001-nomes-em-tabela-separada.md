# 001: os nomes ficam numa tabela que o site não lê

**Contexto.** A lista é surpresa. Esconder o nome só na tela não basta: o dono
poderia abrir o DevTools e ler a API.

**Decisão.** Duas tabelas. `itens` guarda se está livre e o token de quem
reservou, sem nome. `reservas` guarda quem pegou o quê. O papel `anon`, que o
site usa, não lê `reservas` nem a coluna `reservado_token`.

**Consequência.** Os nomes só aparecem no painel do Supabase ou com a
`service_role`. Por isso quem cria a conta é um amigo de confiança, não o dono
da lista. O dono ainda vê quais itens foram reservados, só não vê por quem.
