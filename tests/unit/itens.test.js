import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listarItens, reservarItem, desreservarItem } from '../../src/services/itens.js';

const comRpc = resposta => {
  const chamadas = [];
  return { chamadas, rpc: async (...a) => { chamadas.push(a); return resposta; } };
};

test('a lista nunca pede a coluna do token', async () => {
  let colunas;
  const sb = { from: () => ({ select: c => { colunas = c; return { order: async () => ({ data: null, error: null }) }; } }) };
  assert.deepEqual(await listarItens(sb), []);
  assert.doesNotMatch(colunas, /token/);
});

test('reservar usa a função do banco e devolve false se chegaram antes', async () => {
  const sb = comRpc({ data: false, error: null });
  assert.equal(await reservarItem('i', 'Ana', 't', sb), false);
  assert.deepEqual(sb.chamadas[0], ['reservar', { p_id: 'i', p_nome: 'Ana', p_token: 't' }]);
});

test('erro do banco vira exceção', async () => {
  const sb = comRpc({ data: null, error: new Error('caiu') });
  await assert.rejects(desreservarItem('i', 't', sb), /caiu/);
});
