# 002: a reserva é um UPDATE condicional, dentro do banco

**Contexto.** Duas pessoas podem tocar no mesmo item ao mesmo tempo. Com
`select` pra ver se está livre e depois `update`, cabe outra pessoa no meio, e
as duas saem achando que reservaram.

**Decisão.** Uma instrução só, na função `reservar()`:

```sql
update itens set reservado_em = now(), reservado_token = p_token
 where id = p_id and reservado_em is null;
```

O Postgres trava a linha e decide. Quem chega depois altera zero linhas e
recebe `false`. O `anon` não tem `update` na tabela: só executa `reservar()` e
`desreservar()`, então chamar a API direto não fura a regra.

**Repetição.** Se o `UPDATE` não altera nada, a função confere se o token que
está no item é o de quem chamou. Se for, devolve `true` sem gravar de novo:
clique duplo ou internet que cai no meio não viram "Alguém chegou antes".

**Consequência.** Não precisa de fila nem de servidor próprio.
`tests/db/schema.test.js` confere com 20 reservas simultâneas do mesmo item.
