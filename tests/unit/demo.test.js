import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ITENS } from '../../scripts/itens.mjs';
import { criarDemo } from '../../src/lib/demo.js';
import { assinarItens, desreservarItem, listarItens, reservarItem } from '../../src/services/itens.js';

function guardaFalsa() {
  const m = new Map();
  return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
}

test('a demonstração reserva, recusa outro token, avisa e desfaz', async () => {
  const sb = criarDemo(guardaFalsa(), '/base');
  let avisos = 0;
  const cancelar = assinarItens(() => { avisos++; }, sb);
  const livres = async () => (await listarItens(sb)).filter(i => !i.reservado_em).length;

  assert.equal(await livres(), ITENS.length - 1); // um ja comeca reservado
  assert.equal((await listarItens(sb))[0].foto, '/base/fotos/1.webp');
  assert.equal(await reservarItem('1', 'Ana', 'a', sb), true);
  assert.equal(await reservarItem('1', 'Ana', 'a', sb), true);
  assert.equal(await reservarItem('1', 'Bia', 'b', sb), false);
  assert.equal(await desreservarItem('1', 'b', sb), false);
  assert.equal(await livres(), ITENS.length - 2);
  assert.equal(await desreservarItem('1', 'a', sb), true);
  assert.equal(await livres(), ITENS.length - 1);
  assert.equal(avisos, 2);
  cancelar();
});
