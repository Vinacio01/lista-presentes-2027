import test from 'node:test';
import assert from 'node:assert/strict';
import { ESCORREGA, SOBE, desenharCarrinho, desenharMorro, trilha, vaiEscorregar } from '../../src/lib/desenho.js';

test('a bola só passa do topo quando não escorrega', () => {
  assert.equal(trilha(SOBE, 1), 1);
  assert.equal(trilha(ESCORREGA, 1), 0);
  assert.ok(Math.max(...ESCORREGA.map(([, q]) => q)) < .52);
});

test('o primeiro toque sempre vai, e nunca escorrega duas vezes seguidas', () => {
  assert.equal(vaiEscorregar(1, false, 0), false);
  assert.equal(vaiEscorregar(2, false, 0), true);
  assert.equal(vaiEscorregar(3, true, 0), false);
  assert.equal(vaiEscorregar(2, false, .9), false);
});

test('os desenhos não geram número quebrado', () => {
  for (const d of [1, -1]) for (const f of [0, .3, .52, .8, 1]) {
    const morro = desenharMorro({ p: f, d, salto: 1, forca: 1, queda: f, t: f });
    assert.doesNotMatch(morro + desenharCarrinho(f, f), /NaN|undefined|Infinity/);
  }
});
