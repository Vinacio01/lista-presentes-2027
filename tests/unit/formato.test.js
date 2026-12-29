import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatarPreco } from '../../src/lib/formato.js';

test('preço em reais com vírgula', () => {
  assert.equal(formatarPreco(19), 'R$ 19,00');
  assert.equal(formatarPreco('39.9'), 'R$ 39,90');
});
