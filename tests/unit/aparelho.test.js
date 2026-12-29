import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  meuToken, meuNome, salvarNome, minhasReservas, lembrarReserva, esquecerReserva
} from '../../src/lib/aparelho.js';

beforeEach(() => {
  const dados = new Map();
  globalThis.window = {};
  globalThis.localStorage = {
    getItem: k => dados.get(k) ?? null,
    setItem: (k, v) => dados.set(k, String(v))
  };
});

test('o token é criado uma vez e reaproveitado', () => {
  const t = meuToken();
  assert.match(t, /^[0-9a-f-]{36}$/);
  assert.equal(meuToken(), t);
});

test('o nome é salvo sem espaços nas pontas', () => {
  salvarNome('  Ana ');
  assert.equal(meuNome(), 'Ana');
});

test('lembra reservas sem duplicar e esquece só a pedida', () => {
  lembrarReserva('a');
  lembrarReserva('a');
  lembrarReserva('b');
  esquecerReserva('a');
  assert.deepEqual(minhasReservas(), ['b']);
});

test('localStorage corrompido não derruba a página', () => {
  localStorage.setItem('presentes:meus', '{quebrado');
  assert.deepEqual(minhasReservas(), []);
});
